import { BrowserProvider, Contract, FallbackProvider, Interface, JsonRpcProvider, formatEther } from 'ethers'
import abi from '../abi.json'
import { CHAIN_ID, CHAIN_ID_HEX, CHAIN_PARAMS, CONTRACT_ADDRESS, RPC_URLS } from '../config'

export const iface = new Interface(abi)
// Üç RPC'li yedekli okuma: biri hata verirse/yavaşlarsa sıradaki devreye girer.
export const readProvider = new FallbackProvider(
  RPC_URLS.map((u, i) => ({
    provider: new JsonRpcProvider(u, CHAIN_ID, { staticNetwork: true }),
    priority: i + 1,
    stallTimeout: 1500,
    weight: 1,
  })),
  CHAIN_ID,
  { quorum: 1 },
)
export const readContract = new Contract(CONTRACT_ADDRESS, abi, readProvider)

export const hasWallet = () => typeof window !== 'undefined' && !!window.ethereum

export async function getSigner() {
  const bp = new BrowserProvider(window.ethereum)
  return bp.getSigner()
}

export async function writeContract() {
  const signer = await getSigner()
  return new Contract(CONTRACT_ADDRESS, abi, signer)
}

export async function ensureChain() {
  try {
    await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAIN_ID_HEX }] })
  } catch (e) {
    if (e.code === 4902 || e?.data?.originalError?.code === 4902 || /Unrecognized chain/i.test(e.message || '')) {
      await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [CHAIN_PARAMS] })
    } else throw e
  }
}

export async function chainNow() {
  const b = await readProvider.getBlock('latest')
  return Number(b.timestamp)
}

export const fmt = (wei, max = 6) => {
  const s = formatEther(wei ?? 0n)
  const [i, d = ''] = s.split('.')
  const dd = d.slice(0, max).replace(/0+$/, '')
  return dd ? `${i}.${dd}` : i
}

export const shortAddr = (a) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : '')

export function niceError(e) {
  const m = e?.shortMessage || e?.reason || e?.info?.error?.message || e?.message || String(e)
  if (e?.code === 'ACTION_REJECTED' || e?.code === 4001) return 'İşlem cüzdanda reddedildi.'
  if (e?.code === -32002 || /already pending|-32002/i.test(m)) return 'Cüzdanda bekleyen bir istek var, MetaMask’ı açıp onayla ya da reddet.'
  if (/429|rate limit|too many requests/i.test(m)) return 'Ağ şu an yoğun, birkaç saniye sonra tekrar dene.'
  if (/insufficient funds/i.test(m)) return 'Bakiye yetersiz (gas + depozito). Test MON almak için yandaki bağlantıyı kullan.'
  if (/Deposit < 1s/i.test(m)) return 'Depozito en az 1 saniyelik kullanım kadar olmalı.'
  if (/already active/i.test(m)) return 'Bu serviste zaten aktif bir oturum var.'
  if (/No active session/i.test(m)) return 'Bu serviste aktif oturum yok (zaten durdurulmuş olabilir).'
  if (/Nothing to withdraw/i.test(m)) return 'Çekilecek bakiye yok.'
  if (/Bad name/i.test(m)) return 'Servis adı 1-40 bayt olmalı.'
  if (/Rate 0/i.test(m)) return 'Saniyelik ücret 0 olamaz.'
  if (/Refund failed/i.test(m)) return 'İade gönderilemedi.'
  if (/Invalid service/i.test(m)) return 'Geçersiz servis.'
  if (/network changed|underlying network/i.test(m)) return 'Ağ değişti, tekrar dene.'
  return m.length > 160 ? m.slice(0, 160) + '…' : m
}

// MetaMask'ın (kalabalık etkinlikte) rate-limitli RPC'sine gas tahmini yaptırmamak için
// gas limitini ve ücreti kendi okuma bağlantımızdan veriyoruz.
export async function txOpts(gasLimit, extra = {}) {
  const opts = { gasLimit, ...extra }
  try {
    const fd = await readProvider.getFeeData()
    if (fd.maxFeePerGas) {
      opts.maxFeePerGas = (fd.maxFeePerGas * 12n) / 10n
      opts.maxPriorityFeePerGas = fd.maxPriorityFeePerGas ?? 0n
    } else if (fd.gasPrice) {
      opts.gasPrice = (fd.gasPrice * 12n) / 10n
    }
  } catch { /* cüzdan kendi hesaplasın */ }
  return opts
}
