# PayPerSecond · Abonelik Katili

Kullandığın saniye kadar öde. Monad Testnet üzerinde çalışan, saniye başı ödeme ve anlık iade yapan bir akıllı kontrat ve web arayüzü. Monad Blitz Antalya için yapıldı.

- **Canlı uygulama:** https://app-rho-three-96.vercel.app
- **Kontrat (Monad Testnet, chainId 10143):** `0x727c882af25e57e1d0a679148b3306468e120e30`
- **Demo videosu:** `video/PayPerSecond-demo.mp4`

## Nasıl çalışır
1. Bir servis için `startSession` ile küçük bir depozito kilitlenir.
2. Sayaç zincir saatine göre saniye başı ücretlendirir.
3. `stopSession` çağrılınca kullanılan süre sağlayıcıya ödenir, kalan depozito aynı işlemde cüzdana döner.
4. Sağlayıcı kazancını `withdrawProviderFunds` ile çeker.

## Dürüstlük notları
- Test ağıdır, gerçek para kullanılmaz.
- Aylık plan fiyatları kıyas için **örnek varsayımdır**, gerçek fiyat değildir.
- Servis önizlemeleri örnek içeriktir. 4 hazır servisin sağlayıcısı sembolik bir adrestir, diğerleri deneme adresimizden eklendi.

## Çalıştırma
```
cd app
npm install
npm run dev
```
Tarayıcıda MetaMask ve Monad Testnet gerekir. Test MON için: https://blitz.devnads.com/events/monad-blitz-antalya#faucet

## Klasörler
- `contracts/` Solidity kontratı, `compile.js` derleme betiği
- `app/` Vite + React 19 + ethers v6 arayüzü
- `docs/` durum ve devir teslim notları
