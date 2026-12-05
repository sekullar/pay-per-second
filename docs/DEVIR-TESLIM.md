# Devir Teslim — PayPerSecond (diğer Claude için)

Önce bunu oku, sonra `docs/DURUM-RAPORU.md` dosyasını oku.

## Proje
Monad Blitz Antalya hackathon dApp'i: saniye başı ödeme. Kullanıcı depozito kilitler, kullandığı saniye kadar öder, durdurunca kalan MON aynı işlemde iade edilir. Canlı Monad Testnet kontratı ve gerçek işlemler zorunlu (UI mock olmaz).

- Kontrat (CANLI, değiştirilemez): `0x727c882af25e57e1d0a679148b3306468e120e30`, chainId 10143
- Kaynak: `contracts/PayPerSecond.sol`, ABI: `build/PayPerSecond.abi.json`
- Uygulama: `app/` (Vite + React 19 + Tailwind v4 + ethers v6). Çalıştır: `cd app && npm install && npm run dev`
- RPC (okuma): `https://monad-testnet.drpc.org`. Resmi RPC etkinlikte rate limit'li.

## Durum
Uçtan uca çalışıyor: 2 gerçek oturum başlatıldı ve durduruldu, iadeler doğru. Animasyonlar eklendi. Yayınlanmadı (Vercel bekliyor).

## Kurallar
- Kontrata ve `app/src/lib/chain.js`, `config.js`, `abi.json` dosyalarına izinsiz dokunma.
- Aynı dosyayı iki kişi aynı anda düzenlemesin: görev almadan önce bu dosyaya "ALDIM: <görev>" satırı ekle.
- Hiçbir şeyi yayınlama, para harcayan işlem gönderme: bunlar kullanıcının onayıyla ve onun MetaMask'ıyla olur.
- Private key isteme, kullanma.

## Görev önerileri (kullanıcı hangisini verirse)
1. Test: `docs/DURUM-RAPORU.md` bölüm 3'teki "test edilmeyenler" (kod okuyarak ve statik çağrılarla; zincire yazan test yok).
2. "Bölünme ve iade" animasyonu (durdurmada harcanan dilim ayrılır, iade bakiyeye akar) — sadece CSS/JSX.
3. Durdur'a basınca sayacı dondurup "Zincirde onaylanıyor…" göstermek.
4. Sağlayıcı panelini her zaman görünür yapmak.
5. Demo senaryosu metni (2-3 dk) ve jüri soruları için kısa cevap kartı (dürüst anlatım: demo servis sağlayıcısı sembolik adres).
6. 375px mobil görünüm kontrolü.

## ALDIM / YAPILDI kayıtları
(buraya ekle)
