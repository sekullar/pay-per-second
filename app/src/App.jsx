import { useCallback, useEffect, useRef, useState } from 'react'
import { parseEther } from 'ethers'
import { ArrowUpRight, CheckCircle2, CircleDollarSign, Loader2, LockOpen, Square, Timer, Wallet } from 'lucide-react'
import { CHAIN_ID, CONTRACT_ADDRESS, EXPLORER_URL, FAUCET_URL, MONTHLY_PLAN } from './config'
import { chainNow, ensureChain, fmt, hasWallet, iface, niceError, readContract, readProvider, shortAddr, txOpts, writeContract } from './lib/chain'
import { LockedPreview, MockFor } from './components/Mock'
import Intro from './components/Intro'
import ServiceIcon from './components/ServiceIcon'
import { AmbientBackground, AnimPauseBox, CopyHashButton, CountUpText, HeroSecondWord, RefundUpwardFlare, RollingNumber, ShimmerServiceGrid, ShimmerStats, SplitRefundBar } from './components/Motion'
import { getMeterTheme, padDecimals, usePauseOffscreen } from './lib/motion'

const FILTER_TABS = [
  ['All', 'Tümü'],
  ['Video', 'Video'],
  ['AI', 'Yapay zeka'],
  ['Music', 'Müzik'],
  ['News', 'Haber'],
]
const VERIFIED_TXS = [
  '0xfbf0168bf9c2f7f7cc2a355f04f0ee3c01b9c339a821d8c016def7821c0ad629',
  '0xf01a275944ce60eec6ac8e27e74a7731cff76e9a23a02e6bb261b60d8e79c5a9',
]

// Gönderilen işlemi kendi RPC'mizden bekler; revert veya zaman aşımını hata sayar.
async function confirmTx(hash) {
  // ethers'in varsayılan 4 sn'lik blok yoklaması yerine 500 ms'de bir fişi sor (Monad blokları çok hızlı).
  let rc = null
  const t0 = Date.now()
  while (!rc && Date.now() - t0 < 90000) {
    try { rc = await readProvider.getTransactionReceipt(hash) } catch { /* geçici RPC hatası, tekrar dene */ }
    if (!rc) await new Promise((r) => setTimeout(r, 500))
  }
  if (!rc) throw new Error('İşlem henüz onaylanmadı. Sayfayı yenileyip Explorer’dan kontrol et.')
  if (rc.status !== 1) throw new Error('İşlem zincirde başarısız oldu (revert). Explorer’dan kontrol et: ' + hash)
  return rc
}

export default function App() {
  const [account, setAccount] = useState(null)
  const [chainId, setChainId] = useState(null)
  const [balance, setBalance] = useState(0n)
  const [services, setServices] = useState([])
  const [sessions, setSessions] = useState({})
  const [stats, setStats] = useState(null)
  const [earnings, setEarnings] = useState(0n)
  const [deposit] = useState('0.05') // sabit depozito: her başlatmada 0.05 MON kilitlenir
  const [focus, setFocus] = useState(null)
  const [summary, setSummary] = useState(null)
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState('')
  const offset = useRef(0)
  const loaded = useRef(false)
  const [balanceLoaded, setBalanceLoaded] = useState(false)
  const accRef = useRef(null)
  const busyRef = useRef(null)
  const [activeCat, setActiveCat] = useState('All')
  const [filterTick, setFilterTick] = useState(0)

  const wrongChain = account && chainId !== null && chainId !== CHAIN_ID

  const refresh = useCallback(async (acc = account) => {
    try {
      const [list, st, ct] = await Promise.all([readContract.getAllServices(), readContract.getProtocolStats(), chainNow()])
      offset.current = ct - Date.now() / 1000
      setServices(list.map((s) => ({ id: Number(s.id), name: s.name, category: s.category, provider: s.provider, rate: s.ratePerSecond, active: s.active })))
      setStats({ services: Number(st[0]), sessions: Number(st[1]), seconds: Number(st[2]), volume: st[3] })
      if (acc) {
        const [us, bal, earn] = await Promise.all([
          readContract.getUserSessions(acc),
          readProvider.getBalance(acc),
          readContract.providerBalances(acc),
        ])
        const map = {}
        us.forEach((u) => { if (u.active) map[Number(u.serviceId)] = { startTime: Number(u.startTime), deposit: u.deposit } })
        // Durdurma işlemi onay beklerken arka plan yenilemesi canlı paneli kaldırmasın.
        const stopping = typeof busyRef.current === 'string' && busyRef.current.startsWith('stop-')
        if (!stopping) setSessions(map)
        setBalance(bal)
        setBalanceLoaded(true)
        setEarnings(earn)
        const first = Object.keys(map)[0]
        if (!stopping) setFocus((f) => (f !== null && map[f] ? f : first !== undefined ? Number(first) : null))
      }
      loaded.current = true
      setError((cur) => (typeof cur === 'string' && cur.startsWith('Ağa ulaşılamıyor') ? '' : cur))
    } catch (e) {
      // Arka plandaki geçici RPC hatası ekranı kırmızıya boyamasın; sadece ilk yüklemede göster.
      if (!loaded.current) setError('Ağa ulaşılamıyor, birkaç saniye içinde tekrar denenecek…')
      console.warn('refresh', e)
    }
  }, [account])

  useEffect(() => {
    // refresh async: tüm setState çağrıları await sonrasında, senkron değil.
    // eslint-disable-next-line react/set-state-in-effect
    refresh(null)
    if (!hasWallet()) return
    window.ethereum.request({ method: 'eth_accounts' }).then((a) => a[0] && setAccount(a[0])).catch(() => {})
    window.ethereum.request({ method: 'eth_chainId' }).then((c) => setChainId(parseInt(c, 16))).catch(() => {})
    const onAcc = (a) => {
      const n = a[0] || null
      // MetaMask aynı hesabı tekrar bildirirse hiçbir şeyi sıfırlama
      if (n && accRef.current && n.toLowerCase() === accRef.current.toLowerCase()) return
      setAccount(n); setSessions({}); setFocus(null); setEarnings(0n); setBalance(0n); setBalanceLoaded(false); setSummary(null)
    }
    const onChain = (c) => setChainId(parseInt(c, 16))
    window.ethereum.on?.('accountsChanged', onAcc)
    window.ethereum.on?.('chainChanged', onChain)
    return () => {
      window.ethereum.removeListener?.('accountsChanged', onAcc)
      window.ethereum.removeListener?.('chainChanged', onChain)
    }
    // eslint-disable-next-line
  }, [])

  useEffect(() => { accRef.current = account }, [account])
  useEffect(() => { busyRef.current = busy }, [busy])
  useEffect(() => { if (account) refresh(account) }, [account]) // eslint-disable-line
  useEffect(() => {
    const t = setInterval(() => { if (!document.hidden) refresh() }, 20000)
    const onVis = () => { if (!document.hidden) refresh() }
    document.addEventListener('visibilitychange', onVis)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVis) }
  }, [refresh])

  const connect = async () => {
    setError('')
    if (!hasWallet()) {
      const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent)
      return setError(mobile
        ? { text: 'Cüzdan bulunamadı. Siteyi MetaMask uygulamasının içindeki tarayıcıda aç.', href: `https://metamask.app.link/dapp/${location.host}${location.pathname}`, label: 'MetaMask’ta aç' }
        : { text: 'Cüzdan bulunamadı. Bağlanmak için MetaMask gibi bir tarayıcı cüzdanı gerekir.', href: 'https://metamask.io/download/', label: 'MetaMask indir' })
    }
    try {
      const a = await window.ethereum.request({ method: 'eth_requestAccounts' })
      setAccount(a[0])
      setError('') // bekleyen istek uyarısı onaydan sonra ekranda kalmasın
      await ensureChain()
    } catch (e) { setError(niceError(e)) }
  }

  const start = async (svc) => {
    setError(''); setSummary(null)
    let wei
    try { wei = parseEther((deposit || '0').replace(',', '.')) } catch { return setError('Geçersiz depozito tutarı.') }
    if (wei < svc.rate) return setError('Depozito en az 1 saniyelik kullanım kadar olmalı.')
    // Bakiye bilindiyse (cüzdan bağlı ve yenileme geldiyse) depozito + gas payı yetiyor mu?
    const opts = await txOpts(250000n, { value: wei })
    const feeCap = opts.maxFeePerGas ?? opts.gasPrice ?? 15000000000n * 10n
    if (account && balanceLoaded && balance < wei + opts.gasLimit * feeCap) {
      return setError({ text: 'Bakiye yetersiz: depozito ve işlem ücreti (gas) için test MON gerekiyor.', href: FAUCET_URL, label: 'Test MON al' })
    }
    try {
      setBusy(`start-${svc.id}`)
      await ensureChain()
      const c = await writeContract()
      const tx = await c.startSession(svc.id, opts)
      await confirmTx(tx.hash)
      // RPC'nin yeni oturumu görmesini bekle (geride kalan node'a düşebilir)
      const acc = await c.runner.getAddress()
      for (let i = 0; i < 8; i++) {
        try { const us = await readContract.getUserSessions(acc); if (us.some((u) => Number(u.serviceId) === svc.id && u.active)) break } catch { /* tekrar dene */ }
        await new Promise((r) => setTimeout(r, 900))
      }
      await refresh()
      setFocus(svc.id)
    } catch (e) { setError(niceError(e)); refresh() } finally { setBusy(null) }
  }

  const stop = async (svc) => {
    setError('')
    try {
      setBusy(`stop-${svc.id}`)
      await ensureChain()
      const c = await writeContract()
      const tx = await c.stopSession(svc.id, await txOpts(250000n))
      const rc = await confirmTx(tx.hash)
      let ev = null
      for (const l of rc.logs) {
        try { const p = iface.parseLog(l); if (p?.name === 'SessionStopped') ev = p.args } catch { /* başka event */ }
      }
      if (!ev) throw new Error('Durdurma olayı bulunamadı; işlem Explorerda kontrol edilmeli: ' + tx.hash)
      const monthly = MONTHLY_PLAN[svc.id] !== undefined ? parseEther(String(MONTHLY_PLAN[svc.id])) : svc.rate * 2592000n
      setSummary({
        svc, seconds: ev ? Number(ev.elapsedSeconds) : 0, cost: ev ? ev.cost : 0n, refund: ev ? ev.refund : 0n,
        hash: tx.hash, monthly, block: rc.blockNumber,
      })
      setFocus(null)
      await refresh()
    } catch (e) { setError(niceError(e)); refresh() } finally { setBusy(null) }
  }

  const withdraw = async () => {
    setError('')
    try { setBusy('withdraw'); await ensureChain(); const c = await writeContract(); const t = await c.withdrawProviderFunds(await txOpts(150000n)); await confirmTx(t.hash); await refresh() }
    catch (e) { setError(niceError(e)); refresh() } finally { setBusy(null) }
  }

  const focusSvc = focus !== null ? services.find((s) => s.id === focus) ?? null : null
  const focusSession = focus !== null ? sessions[focus] : null

  // Oturum paneli / fiş sayfanın üstünde açılıyor; aşağıdaki karttan başlatan kullanıcı görsün diye yukarı kaydır.
  const panelKey = summary ? 'receipt' : focusSvc && focusSession ? `live-${focusSvc.id}` : null
  useEffect(() => {
    if (!panelKey) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const touch = window.matchMedia?.('(pointer: coarse)').matches
    let fix
    // Kısa gecikme: hero kaybolup panel yerleştikten sonra kaydır (layout kayması smooth'u yarıda kesmesin).
    // Mobilde ve uzun mesafede Chrome smooth scroll'u hiç ilerletmeyebiliyor; o durumlarda anında kaydır.
    const t = setTimeout(() => {
      const smooth = !reduce && !touch && window.scrollY < window.innerHeight * 1.5
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
      // Yine de bir şey kaydırmayı yarıda kestiyse anında tepeye sabitle.
      fix = setTimeout(() => { if (window.scrollY > 4) window.scrollTo({ top: 0, behavior: 'auto' }) }, 700)
    }, 80)
    return () => { clearTimeout(t); clearTimeout(fix) }
  }, [panelKey])
  const filteredServices = activeCat === 'All' ? services : services.filter((s) => s.category === activeCat)

  return (
    <div className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <Intro />
      <AmbientBackground />

      <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5 py-3.5 sm:gap-3 sm:py-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-black sm:h-9 sm:w-9">
            <Timer className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2.4} />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="text-[15px] font-semibold tracking-[-0.03em] text-paper sm:text-[17px]">PayPerSecond</div>
            <div className="text-[10.5px] text-mute sm:text-[11px]">Abonelik Katili · Monad Testnet</div>
          </div>
        </div>

        <div className={`flex flex-wrap items-center gap-2 text-xs sm:w-auto sm:justify-end sm:gap-4 sm:text-sm ${account ? 'w-full justify-between' : 'shrink-0 justify-end'}`}>
          <span className={`hidden items-center gap-1.5 sm:flex ${wrongChain ? 'text-[#f0938c]' : 'text-mute'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${wrongChain ? 'bg-crimson' : account ? 'bg-accent live-dot' : 'bg-mute/50'}`} />
            <span className="text-xs">{wrongChain ? 'Yanlış ağ' : account ? 'Monad Testnet' : 'Bağlı değil'}</span>
          </span>
          {account && (
            <span className="relative inline-flex items-baseline gap-1 rounded-md px-1 py-0.5 text-paper">
              {summary && summary.refund > 0n && (
                <span
                  key={summary.hash}
                  aria-hidden="true"
                  className="balance-refund-flash pointer-events-none absolute -inset-1 rounded-lg"
                />
              )}
              <span className="mono relative font-medium">{fmt(balance, 4)}</span>
              <span className="relative text-[11px] text-mute">MON</span>
            </span>
          )}
          {account && !wrongChain && balanceLoaded && balance === 0n && (
            <a href={FAUCET_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md px-1.5 text-xs font-medium text-accent underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink">Test MON al</a>
          )}
          {account ? (
            wrongChain
              ? <button type="button" onClick={() => ensureChain().catch((e) => setError(niceError(e)))} className="btn-press inline-flex min-h-11 items-center rounded-lg bg-crimson px-3.5 py-2 font-medium text-white hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-ink sm:px-4">Ağı değiştir</button>
              : <span className="mono inline-flex min-h-9 items-center rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-xs text-paper/90 sm:px-3 sm:text-[13px]">{shortAddr(account)}</span>
          ) : (
            <button type="button" onClick={connect} className="btn-press btn-accent flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 py-2 font-semibold text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink sm:gap-2 sm:px-4 sm:py-2.5">
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4" />Cüzdan Bağla
            </button>
          )}
        </div>
      </header>

      {error && (
        <div role="alert" className="enter-up mt-3 flex items-center justify-between gap-2 rounded-xl bg-crimson/14 py-2.5 pl-4 pr-2 text-sm text-[#f4b0aa]">
          <span className="min-w-0 py-1 leading-snug">
            {typeof error === 'string' ? error : error.text}
            {typeof error !== 'string' && error.href && (
              <> <a href={error.href} target="_blank" rel="noreferrer" className="rounded font-semibold text-paper underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink">{error.label}</a></>
            )}
            {typeof error === 'string' && /Test MON/.test(error) && (
              <> <a href={FAUCET_URL} target="_blank" rel="noreferrer" className="rounded font-semibold text-paper underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink">Test MON al</a></>
            )}
          </span>
          <button type="button" onClick={() => setError('')} aria-label="Kapat" className="btn-press grid h-11 w-11 shrink-0 place-items-center rounded-lg text-[#f4b0aa] hover:bg-white/[0.06] hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4b0aa]">✕</button>
        </div>
      )}

      {!focusSvc && !summary && (
        <section className="pt-5 pb-7 sm:pt-7 sm:pb-8">
          <div className="grid gap-7 lg:grid-cols-[1.16fr_0.84fr] lg:items-center lg:gap-12">
            <div className="min-w-0">
              <h1 className="enter-up text-balance text-[34px] font-semibold leading-[1.06] tracking-[-0.03em] text-paper sm:text-[48px]">
                <span className="block">Kullandığın <HeroSecondWord /></span>
                <span className="block">kadar öde.</span>
                <span className="block text-mute">Gerisi cebinde kalsın.</span>
              </h1>
              <p className="enter-up mt-4 max-w-lg text-sm leading-relaxed text-mute sm:text-[15px]" style={{ animationDelay: '70ms' }}>
                Aylık aboneliğe gerek yok. Küçük bir depozito kilitle, izlerken akan sayaçla öde, durdurduğun anda kalan MON aynı saniyede cüzdanına dönsün.
              </p>
              {stats ? (
                <p className="enter-up mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-mute sm:text-[13px]" style={{ animationDelay: '130ms' }}>
                  <span className="whitespace-nowrap"><span className="mono text-paper">{stats.sessions.toLocaleString('tr-TR')}</span> oturum</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap"><span className="mono text-paper">{stats.seconds.toLocaleString('tr-TR')}</span> sn faturalandı</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap"><span className="mono text-paper">{fmt(stats.volume, 5)}</span> MON hacim</span>
                </p>
              ) : (
                <ShimmerStats />
              )}
            </div>
            <ComparisonCard svc={services[0]} />
          </div>
        </section>
      )}

      {focusSvc && focusSession && (
        <div className="mt-4">
          <LiveSessionPanel
            key={focusSvc.id}
            svc={focusSvc}
            session={focusSession}
            offsetRef={offset}
            busy={busy}
            onStop={stop}
          />
        </div>
      )}

      {summary && (
        <div className="mt-4">
          <Receipt key={summary.hash} s={summary} onClose={() => setSummary(null)} />
        </div>
      )}

      <section className="mt-2">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 sm:gap-x-6">
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-paper sm:text-2xl">Servisler</h2>
            <div
              role="tablist"
              aria-label="Servis kategorileri"
              className="flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 sm:gap-x-5"
            >
              {FILTER_TABS.map(([key, label]) => {
                const selected = activeCat === key
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      if (activeCat !== key) {
                        setActiveCat(key)
                        setFilterTick((t) => t + 1)
                      }
                    }}
                    className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-md px-1.5 py-2.5 text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink sm:px-1 sm:text-sm ${
                      selected
                        ? 'font-medium text-white'
                        : 'text-mute hover:text-paper'
                    }`}
                  >
                    {selected && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />}
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <p className="text-xs leading-snug text-mute lg:max-w-[260px] lg:shrink-0 lg:text-right">
            Başlatınca <span className="mono text-paper">{deposit}</span> MON depozito kilitlenir; kullanmadığın kısım durdurunca iade edilir.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((svc, idx) => {
            const act = !!sessions[svc.id]
            const isStarting = busy === `start-${svc.id}`
            const isDemo = !!svc.provider && svc.provider.toLowerCase().endsWith('dead')
            const isMe = !!account && !!svc.provider && svc.provider.toLowerCase() === account.toLowerCase()
            const providerTitle = isDemo
              ? 'Demo sağlayıcı · sembolik adres'
              : isMe
                ? 'Sağlayıcı: Sen'
                : svc.provider
                  ? `Sağlayıcı: ${shortAddr(svc.provider)}`
                  : undefined

            return (
              <AnimPauseBox
                key={`${activeCat}-${svc.id}`}
                style={{ animationDelay: `${Math.min(idx * 45, 450)}ms` }}
                className={`group service-card ${filterTick > 0 ? 'filter-enter' : 'enter-up'} flex flex-col rounded-xl bg-white/[0.03] p-4 hover:bg-white/[0.05] ${
                  act ? 'ring-1 ring-accent/50' : ''
                }`}
              >
                {/* 1 & 2: İkon + Ad (+ varsa · Sen) */}
                <div className="mb-3 flex items-center gap-3" title={providerTitle}>
                  <ServiceIcon name={svc.name} category={svc.category} />
                  <div className="min-w-0 flex-1">
                    <h3 className="flex flex-wrap items-center gap-x-1.5 text-[16px] font-semibold leading-snug tracking-[-0.03em] text-paper">
                      <span className="truncate">{svc.name}</span>
                      {isMe && (
                        <>
                          <span aria-hidden="true" className="font-normal text-mute">·</span>
                          <span className="text-xs font-medium tracking-normal text-accent">Sen</span>
                        </>
                      )}
                      {act && (
                        <span aria-label="Canlı oturum" className="ml-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent live-dot" />
                      )}
                    </h3>
                  </div>
                </div>

                {/* 3: Fiyat (saatlik mono accent, /sn tooltip'te) */}
                <div
                  title={`${fmt(svc.rate, 8)} MON/sn`}
                  className="mb-3 flex items-baseline gap-1.5"
                >
                  <span className="mono text-[15px] font-medium text-accent">
                    {fmt(svc.rate * 3600n, 4)}
                  </span>
                  <span className="text-xs text-mute">MON/saat</span>
                </div>

                {/* 4: Önizleme */}
                <LockedPreview name={svc.name} category={svc.category} unlocked={act} unlocking={isStarting} />

                {/* 5: Buton */}
                <div className="mt-3">
                  {act ? (
                    <button
                      type="button"
                      onClick={() => setFocus(svc.id)}
                      className="btn-press flex min-h-11 w-full items-center justify-center rounded-lg bg-white/[0.08] px-4 py-2.5 text-sm font-medium text-accent hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                    >
                      Oturuma git
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => (account ? start(svc) : connect())}
                      aria-label={`${svc.name} başlat`}
                      disabled={!!busy}
                      className={`btn-press flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
                        isStarting || busy
                          ? 'cursor-not-allowed bg-white/[0.06] text-mute'
                          : 'btn-accent bg-accent text-black'
                      }`}
                    >
                      {isStarting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>{isStarting ? 'Başlatılıyor…' : 'Başlat'}</span>
                    </button>
                  )}
                </div>
              </AnimPauseBox>
            )
          })}

          {services.length > 0 && filteredServices.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center gap-1.5 rounded-xl bg-white/[0.02] px-6 py-12 text-center text-sm text-mute">
              <span>Bu kategoride şimdilik servis yok · <span className="whitespace-nowrap font-medium text-paper">Yakında daha fazlası</span></span>
            </div>
          )}

          {services.length > 0 && filteredServices.length > 0 && (
            <div className="flex min-h-[200px] flex-col items-center justify-center gap-1.5 rounded-xl bg-white/[0.02] p-6 text-center">
              <span className="text-sm font-medium text-paper">Yakında daha fazla servis</span>
              <span className="max-w-[220px] text-xs leading-relaxed text-mute">
                Yeni servisler eklendikçe burada görünecek.
              </span>
            </div>
          )}

          {!services.length && <ShimmerServiceGrid />}
        </div>
      </section>

      {earnings > 0n && (
        <section className="enter-up mt-8 flex flex-col gap-4 rounded-xl bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <div className="text-xs text-mute">Sağlayıcı kazancın</div>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
              <span className="mono break-all text-xl font-medium text-accent sm:text-2xl">{fmt(earnings, 8)}</span>
              <span className="text-sm text-mute">MON</span>
            </div>
          </div>
          <button
            type="button"
            onClick={withdraw}
            disabled={!!busy}
            className={`btn-press btn-accent flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-mute sm:w-auto ${busy === 'withdraw' ? 'shimmer-bar' : ''}`}
          >
            {busy === 'withdraw' ? <Loader2 className="h-4 w-4 animate-spin" /> : <CircleDollarSign className="h-4 w-4" />}Kazancı çek
          </button>
        </section>
      )}

      <footer className="mt-14 flex flex-col gap-y-1 text-xs text-mute lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-2.5 lg:gap-y-1">
        <span className="inline-flex flex-wrap items-center gap-x-1.5">
          <span>Kontrat</span>
          <a
            className="mono -mx-1 inline-flex min-h-11 items-center gap-0.5 rounded px-1 text-paper/85 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            target="_blank"
            rel="noreferrer"
            href={`${EXPLORER_URL}/address/${CONTRACT_ADDRESS}`}
          >
            {shortAddr(CONTRACT_ADDRESS)}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </span>
        <span aria-hidden="true" className="hidden lg:inline">·</span>
        <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-0">
          <span>Doğrulanmış tx:</span>
          {VERIFIED_TXS.map((hash) => (
            <a
              key={hash}
              title={hash}
              className="mono -mx-1 inline-flex min-h-11 items-center gap-0.5 rounded px-1 text-paper/85 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              target="_blank"
              rel="noreferrer"
              href={`${EXPLORER_URL}/tx/${hash}`}
            >
              {shortAddr(hash)}
              <ArrowUpRight className="h-3 w-3" />
            </a>
          ))}
          <span className="text-mute">(Netflix: zincirde test edildi)</span>
        </span>
        <span aria-hidden="true" className="hidden lg:inline">·</span>
        <span className="py-1.5 lg:py-0">Test ağı, gerçek para kullanılmaz</span>
      </footer>
    </div>
  )
}

function ComparisonCard({ svc }) {
  const [hours, setHours] = useState(3)
  const monthlyPlan = MONTHLY_PLAN[0]
  const monthlyWei = parseEther(String(monthlyPlan))
  const rate = svc?.rate ?? null
  const usageWei = rate !== null ? rate * 3600n * BigInt(hours) : null
  const maxWei = usageWei !== null ? (usageWei > monthlyWei ? usageWei : monthlyWei) : monthlyWei
  const usagePct = usageWei !== null && maxWei > 0n
    ? Math.max(4, Math.min(100, Number((usageWei * 10000n) / maxWei) / 100))
    : 0
  const monthlyPct = maxWei > 0n
    ? Math.max(4, Math.min(100, Number((monthlyWei * 10000n) / maxWei) / 100))
    : 100
  const savingPct = usageWei !== null && monthlyWei > usageWei
    ? Math.round(Number(((monthlyWei - usageWei) * 10000n) / monthlyWei) / 100)
    : 0
  const rangePct = ((hours - 1) / 39) * 100

  return (
    <div
      className="enter-up min-w-0 rounded-xl bg-white/[0.03] p-5"
      style={{ animationDelay: '100ms' }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-[15px] font-semibold tracking-[-0.03em] text-paper">Abonelik vs PayPerSecond</h2>
        {usageWei !== null && (
          <div className="flex shrink-0 items-baseline gap-1.5 text-xs">
            {usageWei > monthlyWei ? (
              <span className="text-mute">Bu kullanımda abonelik daha ucuz</span>
            ) : (
              <>
                <span className="text-mute">Tasarruf</span>
                <span className="mono text-sm font-semibold text-accent">%{savingPct}</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mt-3.5">
        <div className="mb-0.5 flex items-center justify-between gap-2 text-xs">
          <label htmlFor="pps-hours-range" className="text-mute">Ayda kaç saat kullanırsın</label>
          <span className="text-paper">
            <span className="mono font-medium text-paper">{hours}</span> saat
          </span>
        </div>
        <input
          id="pps-hours-range"
          type="range"
          min={1}
          max={40}
          step={1}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
          className="pps-range"
          style={{ '--range-pct': `${rangePct}%` }}
        />
      </div>

      {usageWei !== null ? (
        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
              <span className="text-paper/90">{hours} saat Netflix · PayPerSecond</span>
              <span className="shrink-0">
                <span className="mono font-medium text-accent">{fmt(usageWei, 4)}</span>{' '}
                <span className="text-mute">MON</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out"
                style={{ width: `${usagePct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
              <span className="text-mute">Aylık plan (örnek varsayım)</span>
              <span className="shrink-0">
                <span className="mono text-paper/85">{monthlyPlan}</span>{' '}
                <span className="text-mute">MON</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-white/20 transition-[width] duration-300 ease-out"
                style={{ width: `${monthlyPct}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="shimmer-card h-9 rounded-lg" />
          <div className="shimmer-card h-9 rounded-lg" />
        </div>
      )}

      <p className="mt-3.5 text-[11px] leading-snug text-mute">
        Aylık fiyat örnek varsayımdır; saniye ücreti kontrattan okunur.
      </p>
    </div>
  )
}

function LiveSessionPanel({ svc, session, offsetRef, busy, onStop }) {
  const panelRef = usePauseOffscreen()
  const [chainSec, setChainSec] = useState(null)
  const stoppingRef = useRef(false)
  useEffect(() => { stoppingRef.current = busy === `stop-${svc.id}` }, [busy, svc.id])

  useEffect(() => {
    const tick = () => {
      if (stoppingRef.current) return // onay beklerken sayaç dursun
      const next = Math.floor(Date.now() / 1000 + offsetRef.current)
      setChainSec((prev) => (prev === next ? prev : next))
    }
    const raf = requestAnimationFrame(tick)
    const t = setInterval(tick, 250)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(t)
    }
  }, [offsetRef])

  const elapsed = chainSec === null ? 0 : Math.max(0, chainSec - session.startTime)
  let cost = BigInt(elapsed) * svc.rate
  if (cost > session.deposit) cost = session.deposit
  const focusLive = {
    elapsed,
    cost,
    remaining: session.deposit - cost,
    pct: Number((cost * 10000n) / (session.deposit || 1n)) / 100,
    depleted: cost >= session.deposit,
  }
  const meterTheme = getMeterTheme(focusLive.pct, focusLive.depleted)
  const isStopping = busy === `stop-${svc.id}`

  return (
    <section
      ref={panelRef}
      className={`focus-panel-enter relative mb-8 overflow-hidden rounded-xl bg-panel p-4 sm:p-6 ${
        isStopping ? 'ring-1 ring-accent/40' : meterTheme.panelClass
      }`}
    >
      {isStopping && (
        <div aria-hidden="true" className="shimmer-bar absolute inset-x-0 top-0 h-0.5 bg-accent/65" />
      )}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5 text-sm">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.05] text-accent">
            <LockOpen className="unlock-pop h-3.5 w-3.5" />
          </span>
          <span
            className={`h-2 w-2 shrink-0 rounded-full live-dot ${isStopping ? 'bg-accent' : meterTheme.badgeColor}`}
            style={{ backgroundColor: isStopping ? '#B8E05A' : meterTheme.dotColor }}
          />
          <span className="min-w-0 break-words text-paper">
            {isStopping ? 'Zincirde onaylanıyor…' : 'Oturum açık'} · <b className="font-semibold tracking-[-0.03em]">{svc.name}</b>
          </span>
          <span className="hidden text-xs text-mute md:inline-block">
            · <span className="mono text-paper/80">{fmt(svc.rate, 8)}</span> MON/sn
          </span>
        </div>
        <button
          type="button"
          onClick={() => onStop(svc)}
          disabled={!!busy}
          className={`btn-press flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-crimson px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-panel disabled:cursor-not-allowed disabled:bg-crimson/65 disabled:text-paper/90 sm:w-auto ${
            isStopping ? 'shimmer-bar' : ''
          }`}
        >
          {isStopping ? <Loader2 className="h-4 w-4 animate-spin" /> : <Square className="h-3.5 w-3.5 fill-white" />}
          {isStopping ? 'Zincirde onaylanıyor…' : 'Oturumu Durdur & İade Al'}
        </button>
      </div>

      {isStopping && (
        <div className="confirm-badge-pulse mb-4 flex items-center gap-2 rounded-lg bg-accent/10 px-3.5 py-2 text-xs font-medium text-accent sm:text-sm">
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
          <span>Zincirde onaylanıyor… Nihai tutar ve iade cüzdanına aktarılıyor.</span>
        </div>
      )}

      <div className="mb-5 grid grid-cols-[minmax(96px,0.72fr)_1.28fr] gap-2.5 sm:grid-cols-3 sm:gap-3">
        <Meter
          label="Geçen süre"
          rollingValue={String(focusLive.elapsed)}
          suffix="sn"
          confirming={isStopping}
        />
        <Meter
          label="Harcanan"
          rollingValue={padDecimals(fmt(focusLive.cost, 7), 7)}
          suffix="MON"
          accent
          confirming={isStopping}
          className="col-span-2 order-first sm:order-none sm:col-span-1"
        />
        <Meter
          label="Kalan depozito"
          rollingValue={padDecimals(fmt(focusLive.remaining, 7), 7)}
          suffix="MON"
          valueClass={meterTheme.remainingText}
          bgClass={meterTheme.remainingBg}
          confirming={isStopping}
        />
      </div>

      <div className="mb-5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-mute">
          <span>Depozito kullanımı</span>
          <span className={`transition-colors duration-300 ${isStopping ? 'text-accent' : meterTheme.level === 'healthy' ? 'text-accent' : meterTheme.remainingText}`}>
            <span className="mono">%{Math.min(100, focusLive.pct).toFixed(1)}</span> · {isStopping ? 'Zincirde onaylanıyor' : meterTheme.label}
          </span>
        </div>
        <div className="relative py-1">
          <div className="relative h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className={`h-full rounded-full transition-[width,background-color] duration-300 ease-out ${meterTheme.barBg}`}
              style={{ width: `${Math.min(100, focusLive.pct)}%` }}
            />
          </div>
          {focusLive.pct > 0.2 && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left,background-color] duration-300 ease-out ${meterTheme.tipBg}`}
              style={{
                left: `${Math.min(99.5, Math.max(1, focusLive.pct))}%`,
              }}
            />
          )}
        </div>
      </div>

      {focusLive.depleted && (
        <div className="enter-up mb-4 rounded-lg bg-crimson/12 px-3 py-2 text-sm text-[#f4b0aa]">
          Depozito tükendi, oturumu durdurup hesabı kapat.
        </div>
      )}
      <MockFor category={svc.category} />
    </section>
  )
}

function Meter({ label, rollingValue, suffix, accent, confirming = false, valueClass = '', bgClass = 'bg-white/[0.04]', className = '' }) {
  return (
    <div
      className={`min-w-0 rounded-lg px-3 py-3 transition-colors duration-300 sm:px-4 ${
        accent ? 'bg-white/[0.06]' : bgClass
      } ${confirming ? 'opacity-85' : ''} ${className}`}
    >
      <div className="text-xs text-mute">{label}</div>
      <div className={`mt-1 overflow-hidden whitespace-nowrap font-medium ${accent ? 'text-xl text-accent sm:text-xl lg:text-2xl' : `text-base sm:text-xl lg:text-2xl ${valueClass}`}`}>
        <RollingNumber value={rollingValue} suffix={suffix} />
      </div>
    </div>
  )
}

function Receipt({ s, onClose }) {
  const receiptRef = usePauseOffscreen()
  const saved = s.monthly > s.cost ? s.monthly - s.cost : 0n
  return (
    <div ref={receiptRef} className="relative mb-8">
      <RefundUpwardFlare active={s.refund > 0n} />
      <section className="receipt-enter overflow-hidden rounded-xl bg-panel">
        <div className="flex items-center justify-between gap-2 bg-accent px-4 py-3 text-black sm:px-5">
          <div className="flex min-w-0 items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />
            <span className="truncate text-base font-semibold tracking-[-0.03em]">Fiş · {s.svc.name}</span>
          </div>
          <div className="shrink-0 text-xs font-medium">blok <span className="mono">#{s.block}</span></div>
        </div>
        <SplitRefundBar cost={s.cost} refund={s.refund} />
        <div className="grid gap-2.5 p-4 sm:grid-cols-3 sm:px-5">
          <Cell k="Kullanılan süre">
            <CountUpText target={s.seconds} format={(v) => `${Math.round(v)} sn`} duration={620} />
          </Cell>
          <Cell k="Ödenen">
            <CountUpText target={s.cost} format={(v) => `${fmt(v, 8)} MON`} duration={760} />
          </Cell>
          <Cell k="Cüzdana iade" accent>
            <CountUpText target={s.refund} format={(v) => `${fmt(v, 8)} MON`} duration={900} />
          </Cell>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4 text-sm sm:px-5 sm:pb-5">
          <div className="min-w-0 leading-snug text-mute">
            Aylık plan tutarına göre fark:{' '}
            <b className="mono font-semibold text-accent">
              <CountUpText target={saved} format={(v) => fmt(v, 6)} duration={840} />
            </b>{' '}
            <span className="text-mute">MON</span>{' '}
            <span className="text-xs">(örnek varsayım: aylık <span className="mono">{fmt(s.monthly, 4)}</span> MON, ağ ücreti hariç)</span>
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <a href={`${EXPLORER_URL}/tx/${s.hash}`} target="_blank" rel="noreferrer" className="btn-press flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-white/[0.06] px-3.5 py-2.5 text-paper hover:bg-white/[0.1] hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel sm:flex-initial">
              Explorer&apos;da gör <ArrowUpRight className="h-4 w-4 shrink-0" />
            </a>
            <button type="button" onClick={onClose} className="btn-press flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-lg bg-white/[0.04] px-4 py-2.5 text-paper/85 hover:bg-white/[0.08] hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel sm:flex-initial">Kapat</button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 bg-white/[0.025] px-4 py-1.5 sm:px-5">
          <div className="flex min-w-0 items-baseline gap-1 text-xs text-mute">
            <span className="shrink-0">tx</span>
            <span className="mono min-w-0 truncate">{s.hash}</span>
          </div>
          <CopyHashButton hash={s.hash} />
        </div>
      </section>
    </div>
  )
}

const Cell = ({ k, children, accent }) => (
  <div className={`rounded-lg px-4 py-3.5 ${accent ? 'refund-highlight' : 'bg-white/[0.03]'}`}>
    <div className="flex items-center justify-between gap-2 text-xs text-mute">
      <span>{k}</span>
      {accent && (
        <span className="text-[11px] font-medium text-accent">
          İade edildi
        </span>
      )}
    </div>
    <div className={`mono mt-1.5 text-lg font-medium sm:text-xl ${accent ? 'text-accent' : 'text-paper'}`}>{children}</div>
  </div>
)

