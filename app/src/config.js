export const CONTRACT_ADDRESS = '0x727c882af25e57e1d0a679148b3306468e120e30'
export const CHAIN_ID = 10143
export const CHAIN_ID_HEX = '0x279f'
export const RPC_URL = 'https://monad-testnet.drpc.org'
// Okuma için sırayla denenen RPC'ler (biri rate limit'e takılırsa diğerine geçilir)
export const RPC_URLS = [RPC_URL, 'https://rpc.ankr.com/monad_testnet', 'https://testnet-rpc.monad.xyz']
export const FAUCET_URL = 'https://blitz.devnads.com/events/monad-blitz-antalya#faucet'
export const EXPLORER_URL = 'https://testnet.monadexplorer.com'
export const CHAIN_PARAMS = {
  chainId: CHAIN_ID_HEX,
  chainName: 'Monad Testnet',
  nativeCurrency: { name: 'Monad', symbol: 'MON', decimals: 18 },
  rpcUrls: RPC_URLS,
  blockExplorerUrls: [EXPLORER_URL],
}
// Aylık klasik abonelik fiyatları (MON cinsinden temsili) — tasarruf kıyası için
// Karşılaştırma için ÖRNEK aylık plan fiyatları (MON). Gerçek bir fiyat değildir, arayüzde "örnek varsayım" diye etiketlenir.
export const MONTHLY_PLAN = { 0: 4.5, 1: 9, 2: 1.8, 3: 0.9, 4: 2.7, 5: 3.6, 6: 10.8, 7: 7.2, 8: 1.35, 9: 1.08 }
