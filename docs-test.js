const { ethers } = require('ethers')
const abi = require('./build/PayPerSecond.abi.json')
const ADDR = '0x727c882af25e57e1d0a679148b3306468e120e30'
const ME = '0x449ffe695d2fd786a58f251b2ae35f90f5184852'
const OTHER = '0x1111111111111111111111111111111111111111'
const p = new ethers.JsonRpcProvider('https://monad-testnet.drpc.org', undefined, { staticNetwork: true })
const c = new ethers.Contract(ADDR, abi, p)
const results = []
const rec = (name, ok, detail) => { results.push({ name, ok, detail }); console.log((ok ? 'PASS' : 'FAIL') + ' | ' + name + ' | ' + detail) }
const reverts = async (name, fn, expect) => {
  try { await fn(); rec(name, false, 'revert beklenirdi, olmadi') }
  catch (e) { const m = (e.reason || e.shortMessage || e.message || ''); rec(name, expect ? m.includes(expect) : true, 'revert: ' + m.slice(0, 80)) }
}
;(async () => {
  const code = await p.getCode(ADDR); rec('Kontrat kodu zincirde', code.length > 2, `${(code.length - 2) / 2} bayt`)
  const n = await c.getServicesCount(); rec('getServicesCount = 4', n === 4n, String(n))
  const all = await c.getAllServices(); rec('getAllServices 4 kayıt, hepsi aktif', all.length === 4 && all.every(s => s.active), all.map(s => s.name).join(', '))
  rec('Ücretler beklenen sırada', all[0].ratePerSecond === ethers.parseEther('0.00005') && all[3].ratePerSecond === ethers.parseEther('0.00001'), all.map(s => ethers.formatEther(s.ratePerSecond)).join(' / '))
  const st = await c.getProtocolStats(); rec('Protokol istatistikleri okunuyor', st.length === 4, st.map(String).join(','))
  const us = await c.getUserSessions(ME); rec('getUserSessions 4 satır, aktif oturum yok', us.length === 4 && us.every(u => !u.active), us.map(u => u.active).join(','))
  await reverts('startSession depozito=0 reddedilir', () => c.startSession.staticCall(0, { from: ME, value: 0n }), 'Deposit < 1s')
  await reverts('startSession depozito < 1sn ücret reddedilir', () => c.startSession.staticCall(0, { from: ME, value: 1n }), 'Deposit < 1s')
  await reverts('startSession geçersiz servis reddedilir', () => c.startSession.staticCall(99, { from: ME, value: ethers.parseEther('0.05') }), 'Invalid service')
  try { await c.startSession.staticCall(0, { from: ME, value: ethers.parseEther('0.05') }); rec('startSession geçerli girdi kabul edilir (statik)', true, 'ok') } catch (e) { rec('startSession geçerli girdi kabul edilir (statik)', false, (e.reason || e.message).slice(0, 80)) }
  await reverts('stopSession aktif oturum yokken reddedilir', () => c.stopSession.staticCall(0, { from: ME }), 'No active session')
  await reverts('withdrawProviderFunds bakiye yokken reddedilir', () => c.withdrawProviderFunds.staticCall({ from: OTHER }), 'Nothing to withdraw')
  await reverts('addService rate=0 reddedilir', () => c.addService.staticCall('X', 'Video', 0, { from: ME }), 'Rate 0')
  await reverts('addService boş isim reddedilir', () => c.addService.staticCall('', 'Video', 1n, { from: ME }), 'Bad name')
  await reverts('addService 41 karakter isim reddedilir', () => c.addService.staticCall('a'.repeat(41), 'Video', 1n, { from: ME }), 'Bad name')
  try { await c.addService.staticCall('Yeni', 'Video', 1n, { from: ME }); rec('addService geçerli girdi kabul edilir (statik)', true, 'ok') } catch (e) { rec('addService geçerli girdi kabul edilir (statik)', false, (e.reason || e.message).slice(0, 80)) }
  const bal = await c.providerBalances(ME); rec('providerBalances okunuyor', bal === 0n, String(bal))
  const [a, e1, cost, rem] = await c.getCurrentUsage(ME, 0); rec('getCurrentUsage oturumsuzken sıfır', a === false && cost === 0n, `${a},${e1},${cost},${rem}`)
  // Önceki gerçek işlem: fiş doğrulaması
  const rc = await p.getTransactionReceipt('0xfbf0168bf9c2f7f7cc2a355f04f0ee3c01b9c339a821d8c016def7821c0ad629')
  const iface = new ethers.Interface(abi); const ev = rc.logs.map(l => { try { return iface.parseLog(l) } catch { return null } }).find(x => x && x.name === 'SessionStopped')
  rec('Gerçek stop işlemi: event doğru', ev && ev.args.cost === ev.args.elapsedSeconds * ethers.parseEther('0.00005'), ev ? `süre=${ev.args.elapsedSeconds}sn ödenen=${ethers.formatEther(ev.args.cost)} iade=${ethers.formatEther(ev.args.refund)}` : 'event yok')
  rec('Gerçek stop işlemi: ödenen+iade = depozito (0.05)', ev && ev.args.cost + ev.args.refund === ethers.parseEther('0.05'), ev ? ethers.formatEther(ev.args.cost + ev.args.refund) : '-')
  const total = results.length, pass = results.filter(r => r.ok).length
  console.log(`\nÖZET: ${pass}/${total} geçti`)
  require('fs').writeFileSync('docs/kontrat-test-sonuclari.json', JSON.stringify({ tarih: new Date().toISOString(), kontrat: ADDR, ozet: `${pass}/${total}`, sonuclar: results }, null, 2))
})().catch(e => { console.error('HATA', e.message); process.exit(1) })
