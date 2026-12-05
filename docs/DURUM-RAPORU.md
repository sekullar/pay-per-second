# PayPerSecond (Abonelik Katili) — Durum Raporu

Tarih: 2026-12-05 · Etkinlik: Monad Blitz Antalya · Ağ: Monad Testnet (chainId 10143)

## 1. Proje nedir?
Saniye başı ödeme: kullanıcı küçük bir depozito (MON) kilitler, içeriği kullandığı saniye kadar öder, durdurduğunda kalan para aynı işlemde cüzdanına iade edilir. Aylık abonelik yerine "kullandığın kadar öde".

## 2. Canlı bileşenler
| Bileşen | Durum |
|---|---|
| Kontrat | Canlı: `0x727c882af25e57e1d0a679148b3306468e120e30` |
| Explorer | https://testnet.monadexplorer.com/address/0x727c882af25e57e1d0a679148b3306468e120e30 |
| Arayüz | Yerelde çalışıyor (`http://127.0.0.1:5173`), **henüz yayınlanmadı** |
| Cüzdan | MetaMask, Monad Testnet, ~49.7 MON |

Kontrat: 4 hazır servis (Netflix, ChatGPT Pro, Spotify, Bloomberg), `addService` (herkese açık), `startSession`, `stopSession`, sağlayıcı bakiyesi çekme (pull payment), toplu okuma fonksiyonları, protokol istatistikleri.

## 3. Yapılan testler
**Zincir üstü gerçek testler (MetaMask ile)**
| # | Servis | Süre | Ödenen | İade | Toplam | Sonuç |
|---|---|---|---|---|---|---|
| 1 | Netflix | 39 sn | 0.00195 | 0.04805 | 0.05 | geçti |
| 2 | Netflix (yeni animasyonlu arayüz + düzeltmeler) | 31 sn | 0.00155 | 0.04845 | 0.05 | geçti |

Tx 1: `0xfbf0168bf9c2f7f7cc2a355f04f0ee3c01b9c339a821d8c016def7821c0ad629`
Tx 2: `0xf01a275944ce60eec6ac8e27e74a7731cff76e9a23a02e6bb261b60d8e79c5a9`

**Kontrat statik testleri:** 20/20 geçti (yanlış girdilerin reddi: depozito 0, geçersiz servis, boş/uzun isim, ücret 0, oturumsuz durdurma, bakiyesiz çekim; doğru girdilerin kabulü; gerçek tx'in muhasebesi). Betik: `docs-test.js`, çıktı: `docs/kontrat-test-sonuclari.json`.

**Arayüz kontrolleri:** 375px mobil görünümde yatay taşma yok (geçti; küçük kusur: "Tamamlanan oturum" etiketi kısalıyor). Protokol istatistikleri zincirle tutarlı: 2 oturum, 70 sn (39+31), 0.0035 MON.

**Henüz test edilmeyenler:** diğer 3 servis, "Servis ekle", sağlayıcı geliri çekme, sayfa yenileme ile oturum geri yükleme, yanlış ağda Durdur, depozitonun bitmesi.

**Diğer Claude:** Farklı hesapta olduğu için WhatsApp'tan (Manitaparator sohbeti) görev mesajı gönderildi, yanıt bekleniyor. Devir dosyası: `docs/DEVIR-TESLIM.md`, zip: `pay-per-second-paylasim.zip`.

## 4. Bu turda yapılanlar
- **Animasyon (Gemini 4 Neon High, `agy`):** odometer sayaç, depozito azaldıkça lime→amber→kırmızı çubuk, parlayan uç, kademeli kart girişi, kilit nefes/açılma, fişte count-up ve vurgulu iade, tx hash kopyala, hareketli arka plan, `prefers-reduced-motion`. Zincir mantığı dosyaları (`chain.js`, `config.js`, `abi.json`) değişmedi. Rapor: `docs/agy-animasyon-raporu.md`.
- **Bağımsız inceleme (Opus):** bulgular aşağıda. Düzeltilenler uygulandı.
- **Düzeltmeler:** Durdur/Çek/Servis ekle öncesi ağ kontrolü; olay bulunamazsa hata (0'lı fiş yok); işlem beklemesi MetaMask yerine kendi RPC'mizden (90 sn zaman aşımı); Türkçe hata mesajları; eski hata temizleme.
- **Gemini ile fikir alışverişi:** demo akışı, riskler, pitch, "yeni kontrat değil v2 yol haritası" kararı.

## 5. Bilinen riskler ve sınırlar
| Şiddet | Konu | Önlem / anlatım |
|---|---|---|
| Orta | Hazır servislerin sağlayıcısı `0x…dEaD`; ödenen para çekilemez | Kendi adresimizle servis ekleyip başlat → durdur → çek akışını bir kez göstermek |
| Orta | `addService` herkese açık, servis silinemiyor | Demodan hemen önce listeyi kontrol et |
| Orta | Sağlayıcı oturumu kendisi kapatamıyor | v2: sağlayıcı settle + süre dolunca otomatik kapanma |
| Orta | Başlat sonrası RPC gecikirse üst alan boş kalabilir (en fazla 20 sn) | F5 ile oturum geri yüklenir; provada kontrol et |
| Düşük | Fiş süresi, işlemin madenlendiği ana göre hesaplanır; onay gecikirse süre uzar | "Zincir saati esas" diye anlat; 5-10 sn bekle |
| Düşük | Depozito bitince kontrat maliyeti depozitoda sabitler, ama arayüz erişimi otomatik kesmez (doğrulanmadı) | Demoda depozitoyu bitirmeden durdur |

Gemini'nin jüri cevabı biraz süslüydü; dürüst versiyon: "Demo servislerinin sağlayıcısı sembolik bir adres. Gerçek sağlayıcı kendi adresiyle servis ekler ve kazancını çeker."

## 6. Sıradaki işler
1. **Vercel yayını** (canlı link zorunlu). Seçenek: `vercel deploy --temporary` (hesapsız) veya `vercel login` sonrası kalıcı. **Kullanıcı onayı bekleniyor.**
2. Gemini'nin önerdiği "bölünme ve iade" animasyonu (durdurmada harcanan dilim ayrılır, iade bakiyeye akar).
3. Durdur'a basınca sayacı dondurup "Zincirde onaylanıyor…" göstermek.
4. Sağlayıcı panelini her zaman görünür yapmak.
5. Yukarıdaki test edilmeyen senaryoların provası.
6. Demo provası: 2-3 dk akış (cüzdan bağla → başlat → sayaç → durdur → fiş → Explorer).

## 7. Dosyalar
- Kontrat: `contracts/PayPerSecond.sol`
- Uygulama: `app/` (Vite + React 19 + Tailwind v4 + ethers v6)
- Yedek (animasyon öncesi): scratchpad `src-backup`
- Raporlar: `docs/`
