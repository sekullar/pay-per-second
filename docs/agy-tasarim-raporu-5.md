# PayPerSecond — Tasarım Raporu 5

Bu turda kullanıcı geri bildirimi ve v5 tasarım şartnamesi doğrultusunda kehribar/Fraunces denemesi kaldırıldı; **siyah zemin (`#0B0C0E`) + mat lime vurgu (`#B8E05A`) + tek tipografi ailesi (`Onest Variable`)** ile çerçevesiz, parlamasız ve sade bir arayüze geçildi. `src/lib/chain.js`, `src/abi.json`, `src/config.js` ve `src/App.jsx` içindeki tüm zincir/kontrat iş mantığına (`start`, `stop`, `withdraw`, `addService`, `refresh`, `confirmTx`, `txOpts`, `ensureChain`) dokunulmadı.

## 1. Renkler ve Tipografi

- **Palet (`src/index.css`):**
  - Zemin `#0B0C0E`, panel `#131518`, ana metin `#E8EAE6`, ikincil metin `#878C92`, çizgi `#1E2125` (yalnızca input focus durumunda).
  - Mat lime vurgu `#B8E05A` (`--color-accent`), hover `#C7EA74` (`--color-accent-hi`).
  - Lime vurgu yalnızca fiyat rakamı, ana buton zemini, canlı nokta, ilerleme çubuğu, seçili sekme vurgusu ve `"Sen"` etiketinde kullanıldı.
  - Tüm `#e2a03f` / `rgba(226, 160, 63, ...)` kullanımları (`index.css`, `App.jsx`, `lib/motion.js`, `Intro.jsx`, `ServiceIcon.jsx`, `Mock.jsx`) temizlendi.
  - Tüm `text-shadow`, `drop-shadow` ve lime/kehribar `box-shadow` parlamaları kaldırıldı; hover etkileşimleri yalnızca zemin tonu değiştirir.
- **Tipografi (`src/main.jsx`, `src/index.css`):**
  - `@fontsource-variable/fraunces` importları ve `--font-display` kaldırıldı.
  - Başlıklar (`font-semibold tracking-[-0.03em]`) ve gövde (`400–500`) tek ailede **Onest Variable**; yalnızca sayılar, adresler ve işlem hash'leri **IBM Plex Mono**. Buton ve etiketlerde mono kullanılmadı.

## 2. Çerçeve (Border) Temizliği ve Sadeleşme

- **Header:** Alt çizgi (`border-b`) ve dikey ayraç kaldırıldı; ağ durumu ve bakiye düz metin oldu, yalnızca bağlı adres `bg-white/[0.05]` yüzeyinde.
- **Hero ve İstatistikler:**
  - Kıyas kartı korundu; çerçeve, üstteki `border-t-2` ve nottaki `border-t` kaldırılarak `bg-white/[0.03]` zeminine alındı.
  - 4 kutuluk istatistik bloğu, `"Aktif servis"` kutusu ve `HowItWorksStrip` ("Nasıl çalışır" şeridi) tamamen kaldırıldı; yerine hero paragrafının altında gerçek kontrat verisinden tek satır mono metin eklendi (`2 oturum · 70 sn faturalandı · 0.0035 MON hacim`).
- **Servisler Başlığı, Filtre ve Depozito:**
  - `"Servisler"` başlığı, kategori sekmeleri ve depozito alanı tek satırda birleştirildi.
  - Sekmelerden hap ve alt çizgi kaldırıldı; seçili sekme `text-white font-medium` + küçük lime nokta, diğerleri `text-mute`.
  - Depozito giriş kutusu `border-0 bg-white/[0.05]` olarak güncellendi.
- **Servis Kartları (yalnızca 5 öge):**
  - Çerçeve yok (`rounded-xl bg-white/[0.03] hover:bg-white/[0.05]`); aktif oturum kartında tek `ring-1 ring-accent/50`.
  - Kart içi yalnızca: **ikon** (`bg-white/[0.04]`, marka renkleri korundu), **ad** (sağlayıcı kullanıcının kendisi ise yanında düz `· Sen` metni; demo/diğer sağlayıcılar `title` tooltip'inde), **fiyat** (`0.18 MON/saat`, `"≈"` kaldırıldı, `/sn` fiyatı `title` tooltip'ine taşındı), **önizleme** (`aspect-[5/2]` ile ~%30 daha kısa, çerçevesiz, orta kilit kutusu ve hap etiketi kaldırılıp sağ üstte `14px` kilit ikonu), **buton** (dolu `bg-accent text-black`, sade `"Başlat"`, meşgul/disabled `bg-white/[0.06]`).
  - Kategori etiketi, kart içi `border-t` ve `"Zincirde test edildi"` rozeti karttan çıkarıldı.
- **"+ Kendi servisini ekle":** Kesik çizgi ve ikon kutusu kaldırıldı; `bg-white/[0.02]` yüzeyinde tek `+` içeren düz metin-bağlantı oldu.
- **Footer:** Başlıksız ve çerçevesiz tek satır: `Kontrat 0x727c…0e30 ↗ · Doğrulanmış tx: 0xfbf0…d629 ↗ 0xf01a…c5a9 ↗ (Netflix: zincirde test edildi) · Test ağı, gerçek para kullanılmaz`.
- **Sayaç (`LiveSessionPanel`, `Meter`) ve Fiş (`Receipt`):** Çerçeve yerine yüzey ton farkı (`bg-panel`, `bg-white/[0.03]`, `bg-white/[0.06]`) kullanıldı; büyük harf aralıklı etiketler kaldırıldı.

## 3. AI Slop ve Sürekli Animasyon Temizliği

- `HeroSecondWord`: `"saniye"` kelimesindeki italik, alt çizgi ve `sec-beat` / `sec-ring` noktası kaldırıldı; düz `text-accent`.
- `AmbientBackground`: Boş (`null`) döner; `.bg-editorial-rules`, `.bg-paper-grain`, `.bg-warm-vignette` silindi.
- `.service-card:hover` yukarı kayma (`translate(-2px)`), `.sweep::after`, `.lock-breathe`, `.live-ping`, `.svc-icon-ring-active*` ve `.refund-highlight::after` sheen animasyonları kaldırıldı; yalnızca canlı noktada tek sakin `.live-dot` nabzı bırakıldı.

## 4. Doğrulama Sonuçları

- `npm run lint` (`oxlint`): Yeni hata veya uyarı yok (yalnızca önceden mevcut 1 dokunulmamış efekt uyarısı).
- `npm run build` (`vite build`): Başarılı (`584ms`); çıktı fontları yalnızca `Onest Variable` ve `IBM Plex Mono`.
- **Tarayıcı doğrulaması (`http://127.0.0.1:5173`):**
  - **1534×900 masaüstü:** `scrollWidth = 1519 <= 1534` (**yatay taşma yok**), 10 servis yüklü, ilk ekranda header, hero + kıyas kartı, istatistik satırı, Servisler + filtre/depozito ve ilk kart sırasının tamamı (kart üstü `466px`, altı `763px`) görünür.
  - **375px mobil:** `scrollWidth = 375 === 375` (**0px yatay taşma**, taşan öge sayısı `0`).
  - **Yüklü fontlar (`document.fonts`):** `["Onest Variable", "IBM Plex Mono"]`.
  - **`prefers-reduced-motion: reduce`:** Açılış perdesi atlanıyor (`intro: false`), `h1` ve kartlar doğrudan `opacity: 1`.

## Değiştirilen Dosyalar

- `app/src/main.jsx`
- `app/src/index.css`
- `app/src/lib/motion.js`
- `app/src/components/Motion.jsx`
- `app/src/components/ServiceIcon.jsx`
- `app/src/components/Intro.jsx`
- `app/src/components/Mock.jsx`
- `app/src/App.jsx`
