import { memo, useEffect, useId, useRef, useState } from 'react'
import { Play, Send, Music2, Lock, LockOpen } from 'lucide-react'
import { usePauseOffscreen } from '../lib/motion'

export const VideoMock = memo(function VideoMock() {
  const ref = usePauseOffscreen()
  return (
    <div ref={ref} className="relative aspect-video overflow-hidden rounded-lg bg-well">
      <div className="video-spin absolute inset-0 bg-[conic-gradient(from_0deg_at_50%_50%,#14171c,#3a1116,#121c33,#14171c)] opacity-85" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-ink/30" />
      <div className="absolute left-4 top-3.5 flex items-center gap-2 text-xs text-paper/85 sm:left-5 sm:top-4">
        <span className="h-1.5 w-1.5 rounded-full bg-crimson live-dot" />
        <span>S1 · E4 — &quot;Blok Zinciri&quot;</span>
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-ink/60 backdrop-blur-sm transition-transform duration-300 hover:scale-105 sm:h-16 sm:w-16">
          <Play className="ml-0.5 h-6 w-6 fill-paper text-paper sm:h-7 sm:w-7" />
        </div>
      </div>
      <div className="absolute inset-x-4 bottom-4 sm:inset-x-5">
        <div className="h-1 overflow-hidden rounded-full bg-paper/20">
          <div className="h-full w-2/5 bg-crimson" />
        </div>
      </div>
    </div>
  )
})

export const ChatMock = memo(function ChatMock() {
  const [msgs, setMsgs] = useState([{ r: 'ai', t: 'Merhaba! Saniye başı ödeme yapıyorsun, o yüzden hızlı sor 😄' }])
  const [v, setV] = useState('')
  const list = useRef(null)
  // Sadece mesaj kutusunun içini kaydır; scrollIntoView pencereyi de kaydırıp
  // panel açılırken yapılan "yukarı kaydır" hareketini bozuyordu.
  useEffect(() => {
    const el = list.current
    if (el && msgs.length > 1) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [msgs])
  const send = () => {
    if (!v.trim()) return
    const q = v.trim(); setV('')
    setMsgs((m) => [...m, { r: 'me', t: q }])
    setTimeout(() => setMsgs((m) => [...m, { r: 'ai', t: `"${q}" için kısa cevap: Monad'da 1 saniyelik kullanım bile zincir üstünde faturalanabilir; bu yüzden sadece kullandığın kadar ödersin.` }]), 700)
  }
  return (
    <div className="flex h-72 flex-col rounded-lg bg-ink/70">
      <div ref={list} className="flex-1 space-y-2.5 overflow-y-auto p-4 text-sm">
        {msgs.map((m, i) => (
          <div key={i} className={`enter-up ${m.r === 'me' ? 'text-right' : ''}`}>
            <span className={`inline-block max-w-[85%] rounded-lg px-3 py-2 ${m.r === 'me' ? 'bg-accent font-medium text-black' : 'bg-white/[0.05] text-paper'}`}>{m.t}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-2 bg-white/[0.02] p-2">
        <input value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Bir şey sor…" className="flex-1 rounded-lg border-0 bg-white/[0.05] px-3 py-2 text-sm text-paper outline-none transition-colors placeholder:text-mute focus:ring-1 focus:ring-line focus-visible:ring-accent/60" />
        <button onClick={send} className="btn-press btn-accent grid w-10 place-items-center rounded-lg bg-accent text-black"><Send className="h-4 w-4" /></button>
      </div>
    </div>
  )
})

export const MusicMock = memo(function MusicMock() {
  const ref = usePauseOffscreen()
  return (
    <div ref={ref} className="rounded-lg bg-ink/70 p-5">
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 sm:h-20 sm:w-20">
          <Music2 className="h-8 w-8 text-black sm:h-9 sm:w-9" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-lg font-semibold tracking-[-0.03em] text-paper">Gece Sürüşü (Lossless)</div>
          <div className="text-sm text-mute">24-bit / 96 kHz · HiFi</div>
        </div>
      </div>
      <div className="mt-5 flex h-14 items-end gap-1">
        {Array.from({ length: 32 }).map((_, i) => (
          <span
            key={i}
            className="eq-bar w-full rounded-t-[2px] bg-gradient-to-t from-accent/55 to-accent"
            style={{
              height: '100%',
              '--eq-dur': `${0.6 + (i % 7) * 0.13}s`,
              '--eq-delay': `${i * 0.04}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
})

export const NewsMock = memo(function NewsMock() {
  return (
    <div className="rounded-lg bg-ink/70 p-5 text-sm leading-relaxed text-paper/85">
      <div className="mb-1.5 text-xs font-medium text-mute">Premium analiz</div>
      <h4 className="mb-2.5 text-lg font-semibold tracking-[-0.03em] text-paper">Mikro ödemeler abonelik ekonomisini nasıl değiştiriyor?</h4>
      <p>Ay sonunda kullanmadığın servis için fatura ödemek geçmişte kaldı. Saniye altı kesinleşen zincirlerde, kullanım anında faturalanan modeller artık teknik olarak mümkün; kullanıcı yalnızca okuduğu kadar öder, kalan depozito anında cüzdanına döner.</p>
      <p className="mt-2.5 text-mute">Geleneksel kart ağlarında birkaç kuruşluk işlem komisyona yenik düşerken, düşük gas maliyetli ağlar bu aralığı ilk kez ekonomik kılıyor…</p>
    </div>
  )
})

const SPOTIFY_BARS = [28, 46, 74, 54, 88, 62, 96, 78, 44, 68, 92, 58, 84, 48, 72, 95, 64, 40, 86, 70, 50, 76, 44, 30]

const DISNEY_STARS = [
  [26, 24, 1.4, 0.85], [64, 42, 1.1, 0.65], [108, 18, 1.8, 0.9], [148, 36, 1.2, 0.6],
  [192, 22, 1.6, 0.85], [238, 30, 1.3, 0.7], [284, 20, 1.7, 0.9], [44, 78, 1.2, 0.65],
  [88, 64, 1.6, 0.8], [134, 72, 1.1, 0.55], [176, 54, 2.0, 0.95], [224, 62, 1.3, 0.7],
  [268, 56, 1.5, 0.8], [300, 76, 1.1, 0.6], [34, 118, 1.4, 0.7], [78, 108, 1.2, 0.55],
  [120, 96, 1.5, 0.75], [204, 102, 1.4, 0.7], [254, 98, 1.8, 0.85], [292, 124, 1.3, 0.65],
  [162, 28, 1.1, 0.6], [216, 44, 1.2, 0.65],
]

function resolveScene(name = '', category = '') {
  if (/netflix/i.test(name)) return 'netflix'
  if (/youtube/i.test(name)) return 'youtube'
  if (/disney/i.test(name)) return 'disney'
  if (/claude/i.test(name)) return 'claude'
  if (/chatgpt|gpt|openai/i.test(name)) return 'chatgpt'
  if (/midjourney/i.test(name)) return 'midjourney'
  if (/spotify/i.test(name)) return 'spotify'
  if (/podcast/i.test(name)) return 'podcast'
  if (/bloomberg/i.test(name)) return 'bloomberg'
  if (/economist/i.test(name)) return 'economist'
  if (category === 'Video') return 'netflix'
  if (category === 'AI') return 'chatgpt'
  if (category === 'Music') return 'spotify'
  if (category === 'News') return 'bloomberg'
  return 'netflix'
}

export const PreviewScene = memo(function PreviewScene({ name = '', category = '' }) {
  const uid = useId()
  const kind = resolveScene(name, category)

  if (kind === 'netflix') {
    return (
      <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-[#5c0b16] via-[#1f1022] to-[#0f1428] p-2.5">
        <div className="pointer-events-none absolute -left-8 -top-8 h-28 w-28 rounded-full bg-red-600/30 blur-2xl" />
        <div className="relative flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-7 rounded-sm bg-red-500" />
            <span className="h-1.5 w-10 rounded-sm bg-paper/30" />
          </div>
          <div className="h-3 w-3/5 rounded-sm bg-paper/80" />
        </div>
        <div className="relative space-y-1.5">
          <div className="grid grid-cols-3 gap-1.5">
            {[
              'from-red-800/80 via-rose-950/90 to-stone-950',
              'from-indigo-800/75 via-slate-900/90 to-stone-950',
              'from-amber-800/75 via-stone-900/90 to-stone-950',
            ].map((grad, i) => (
              <div key={i} className={`flex h-8 flex-col justify-end rounded bg-gradient-to-br ${grad} p-1.5`}>
                <div className="h-1 w-4/5 rounded-sm bg-paper/60" />
              </div>
            ))}
          </div>
          <div className="h-1 w-full overflow-hidden rounded-sm bg-paper/20">
            <div className="h-full w-3/5 bg-red-500" />
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'youtube') {
    const thumbs = [
      { grad: 'from-rose-600/85 via-red-900/85 to-stone-950', bar: 'w-4/5', prog: true },
      { grad: 'from-sky-600/80 via-indigo-900/85 to-stone-950', bar: 'w-3/4', prog: false },
      { grad: 'from-emerald-600/80 via-teal-900/85 to-stone-950', bar: 'w-5/6', prog: false },
      { grad: 'from-amber-500/80 via-orange-900/85 to-stone-950', bar: 'w-2/3', prog: false },
    ]
    return (
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-1.5 bg-[#101214] p-2">
        {thumbs.map((t, i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className={`relative flex-1 overflow-hidden rounded bg-gradient-to-br ${t.grad}`}>
              {t.prog && (
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-paper/25">
                  <div className="h-full w-2/3 bg-red-500" />
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 px-0.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-paper/35" />
              <span className={`h-1 ${t.bar} rounded-sm bg-paper/55`} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (kind === 'disney') {
    return (
      <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#09163b] via-[#1a184b] to-[#301757]">
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <radialGradient id={`${uid}-disney`} cx="50%" cy="62%" r="52%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.38" />
              <stop offset="55%" stopColor="#818cf8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="140" fill={`url(#${uid}-disney)`} />
          <path d="M24 106 Q160 32 296 106" fill="none" stroke="rgba(165,180,252,0.5)" strokeWidth="2" />
          <path d="M52 114 Q160 54 268 114" fill="none" stroke="rgba(96,165,250,0.28)" strokeWidth="1.2" />
          {DISNEY_STARS.map(([cx, cy, r, op], i) => (
            <circle key={i} cx={cx} cy={cy * 0.78} r={r} fill="#e0e7ff" fillOpacity={op} />
          ))}
          <rect x="26" y="102" width="116" height="8" rx="3" fill="rgba(232,234,230,0.72)" />
          <rect x="26" y="116" width="76" height="5" rx="2" fill="rgba(199,210,254,0.45)" />
        </svg>
      </div>
    )
  }

  if (kind === 'chatgpt' || kind === 'claude') {
    const isClaude = kind === 'claude'
    return (
      <div className={`absolute inset-0 flex flex-col justify-between p-2.5 ${
        isClaude
          ? 'bg-gradient-to-br from-[#261812] via-[#171313] to-[#111214]'
          : 'bg-gradient-to-br from-[#0d221d] via-[#111716] to-[#101214]'
      }`}>
        <div className="flex items-start gap-2">
          <span className={`mt-0.5 h-4 w-4 shrink-0 rounded-full ${isClaude ? 'bg-orange-400/75' : 'bg-emerald-400/75'}`} />
          <div className="w-3/4 space-y-1.5 rounded-lg rounded-tl-sm bg-paper/10 px-2.5 py-1.5">
            <div className="h-1.5 w-5/6 rounded-sm bg-paper/75" />
            <div className="h-1.5 w-3/5 rounded-sm bg-paper/45" />
          </div>
        </div>
        <div className="flex justify-end">
          <div className={`w-3/5 rounded-lg rounded-tr-sm px-2.5 py-1.5 ${
            isClaude ? 'bg-orange-400/20' : 'bg-emerald-400/20'
          }`}>
            <div className="h-1.5 w-4/5 rounded-sm bg-paper/85" />
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className={`mt-0.5 h-4 w-4 shrink-0 rounded-full ${isClaude ? 'bg-amber-300/75' : 'bg-teal-300/75'}`} />
          <div className="w-4/5 space-y-1 rounded-lg rounded-tl-sm bg-paper/[0.08] px-2.5 py-1.5">
            <div className="h-1.5 w-full rounded-sm bg-paper/70" />
            <div className={`h-1.5 w-2/5 rounded-sm ${isClaude ? 'bg-orange-300/70' : 'bg-emerald-300/70'}`} />
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'midjourney') {
    const tiles = [
      'from-fuchsia-500/80 via-purple-700/75 to-indigo-950',
      'from-cyan-400/80 via-teal-600/75 to-emerald-950',
      'from-amber-400/80 via-rose-600/75 to-purple-950',
      'from-blue-500/80 via-violet-700/75 to-fuchsia-950',
    ]
    return (
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-1.5 bg-[#101214] p-2">
        {tiles.map((grad, i) => (
          <div key={i} className={`relative overflow-hidden rounded bg-gradient-to-br ${grad}`}>
            <div
              className="absolute h-8 w-8 rounded-full bg-paper/25 blur-md"
              style={{
                top: i % 2 === 0 ? '14%' : '42%',
                left: i < 2 ? '52%' : '18%',
              }}
            />
          </div>
        ))}
      </div>
    )
  }

  if (kind === 'spotify') {
    return (
      <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-br from-[#0b271c] via-[#101816] to-[#101214] p-2.5">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600">
            <span className="h-4 w-4 rounded-full border-2 border-ink/45 bg-ink/20" />
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-2 w-3/4 rounded-sm bg-paper/85" />
            <div className="h-1.5 w-1/2 rounded-sm bg-emerald-200/55" />
          </div>
        </div>
        <div className="flex h-10 items-end gap-[3px]">
          {SPOTIFY_BARS.map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-t-[2px] bg-gradient-to-t from-emerald-600/85 via-emerald-400/85 to-teal-300/90"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (kind === 'podcast') {
    return (
      <div className="absolute inset-0 flex items-center justify-between gap-3 bg-gradient-to-br from-[#271242] via-[#171026] to-[#101214] p-3">
        <div className="flex items-center gap-2.5">
          <div className="grid h-12 w-12 place-items-center rounded-lg bg-gradient-to-br from-purple-400 via-fuchsia-500 to-indigo-600">
            <div className="flex flex-col items-center gap-1">
              <span className="h-4 w-2.5 rounded-full bg-paper/90" />
              <span className="h-1 w-4 rounded-sm bg-paper/70" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-20 rounded-sm bg-paper/80" />
            <div className="h-1.5 w-14 rounded-sm bg-purple-200/50" />
          </div>
        </div>
        <svg viewBox="0 0 140 120" className="h-24 w-28 shrink-0">
          <circle cx="70" cy="60" r="14" fill="rgba(192,132,252,0.3)" stroke="#d8b4fe" strokeWidth="2" />
          <circle cx="70" cy="60" r="28" fill="none" stroke="rgba(216,180,254,0.5)" strokeWidth="2" strokeDasharray="10 6" />
          <circle cx="70" cy="60" r="42" fill="none" stroke="rgba(192,132,252,0.35)" strokeWidth="1.8" strokeDasharray="16 8" />
          <circle cx="70" cy="60" r="5" fill="#f5d0fe" />
        </svg>
      </div>
    )
  }

  if (kind === 'bloomberg') {
    return (
      <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-b from-[#1f170b] via-[#151310] to-[#101214] p-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-10 rounded-[2px] bg-amber-400/80" />
            <span className="h-1.5 w-7 rounded-[2px] bg-emerald-400/65" />
          </div>
          <span className="h-1.5 w-12 rounded-[2px] bg-amber-300/50" />
        </div>
        <svg viewBox="0 0 320 110" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id={`${uid}-bbg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffb020" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffb020" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[22, 52, 82].map((y) => (
            <line key={y} x1="0" y1={y} x2="320" y2={y} stroke="rgba(255,176,32,0.14)" strokeWidth="1" />
          ))}
          <polygon
            points="6,90 42,78 76,84 112,60 146,66 182,46 218,52 254,30 288,36 314,16 314,110 6,110"
            fill={`url(#${uid}-bbg)`}
          />
          <polyline
            points="6,90 42,78 76,84 112,60 146,66 182,46 218,52 254,30 288,36 314,16"
            fill="none"
            stroke="#ffb020"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="314" cy="16" r="3.5" fill="#E8EAE6" />
        </svg>
      </div>
    )
  }

  // Economist
  return (
    <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-[#1e1516] via-[#151314] to-[#101214]">
      <div className="flex items-center justify-between bg-red-700/90 px-3 py-1.5">
        <div className="h-2 w-24 rounded-[2px] bg-paper/95" />
        <div className="h-1.5 w-10 rounded-[2px] bg-paper/75" />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-2 p-3">
        <div className="space-y-1.5">
          <div className="h-2.5 w-4/5 rounded-[2px] bg-paper/85" />
          <div className="h-0.5 w-10 bg-red-500/80" />
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-[2px] bg-paper/50" />
          <div className="h-1.5 w-10/12 rounded-[2px] bg-paper/38" />
        </div>
      </div>
    </div>
  )
})

export const LockedPreview = memo(function LockedPreview({ name = '', category, unlocking = false, unlocked = false }) {
  if (unlocked) {
    return (
      <div className="relative aspect-[5/2] overflow-hidden rounded-lg bg-well">
        <div className="absolute inset-0 scale-[1.01]">
          <PreviewScene name={name} category={category} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/15 to-ink/35" />
        <LockOpen aria-label="Açık" className="unlock-pop absolute right-2.5 top-2.5 h-3.5 w-3.5 text-accent" />
      </div>
    )
  }

  return (
    <div className={`relative aspect-[5/2] overflow-hidden rounded-lg bg-well ${unlocking ? 'shimmer-card' : ''}`}>
      <div className="absolute inset-0 scale-[1.03] blur-[2.5px] transition-[filter] duration-300 group-hover:blur-[1px]">
        <PreviewScene name={name} category={category} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/25 to-ink/55" />
      <Lock
        aria-label={unlocking ? 'Kilit açılıyor' : 'Kilitli'}
        className={`absolute right-2.5 top-2.5 h-3.5 w-3.5 transition-colors duration-200 ${
          unlocking ? 'text-accent' : 'text-paper/75 group-hover:text-paper'
        }`}
      />
    </div>
  )
})

export const MockFor = memo(function MockFor({ category }) {
  if (category === 'Video') return <VideoMock />
  if (category === 'AI') return <ChatMock />
  if (category === 'Music') return <MusicMock />
  return <NewsMock />
})
