# PayPerSecond — Animasyon ve Görsel Tasarım Raporu

Karanlık tema (`#07080b` / `#0e1015`) ve neon lime (`#b6ff3c`) görsel kimliği korunarak, harici ağır animasyon kütüphanesi eklenmeden saf CSS + hafif React hook'larıyla demo kalitesinde akıcı arayüz geliştirmeleri yapıldı. `src/lib/chain.js`, `src/config.js`, `src/abi.json` ve `src/App.jsx` içindeki tüm zincir/iş mantığı değiştirilmedi.

## Değiştirilen ve Eklenen Dosyalar

- **`app/src/index.css`** — Tüm keyframe tanımları, GPU dostu arka plan grid/orb katmanları, rolling-number (odometer) şeritleri, parlayan ilerleme çubuğu ucu, kart hover kenarlık parlaması, kilit nefes/açılma animasyonları, buton mikro etkileşimleri, shimmer katmanları ve `@media (prefers-reduced-motion: reduce)` kuralı eklendi.
- **`app/src/lib/motion.js`** *(yeni)* — `useReducedMotion`, `useCountUp` (BigInt & Number destekli `requestAnimationFrame` sayacı), sabit haneli taksimetre biçimleyici `padDecimals` ve depozito seviyesine göre renk teması üreten `getMeterTheme` yardımcı fonksiyonları eklendi.
- **`app/src/components/Motion.jsx`** *(yeni)* — `AmbientBackground`, `HeroSecondWord`, `RollingNumber`, `CountUpText`, `CopyHashButton`, `ShimmerServiceGrid` ve `ShimmerStats` bileşenleri oluşturuldu.
- **`app/src/components/Mock.jsx`** — `LockedPreview` bileşenine kategoriye uygun buzlu silüet arka plan, nefes alan kilit animasyonu, işlem sırasında "kilit açılıyor" titreşimi ve oturum aktifleştiğinde `LockOpen` + lime dalga halkası ile açılma animasyonu eklendi. `MusicMock` equalizer animasyonu `prefers-reduced-motion` uyumlu olacak şekilde CSS'e taşındı.
- **`app/src/App.jsx`** — İş mantığına dokunulmadan yeni görsel/animasyon bileşenleri ve 375px mobil uyumlu yerleşimler entegre edildi.

## Eklenen Animasyonlar ve İyileştirmeler

1. **Canlı Taksimetre (Aktif Oturum):**
   - `Geçen süre`, `Harcanan` ve `Kalan depozito` değerleri sabit sütun hizalı dikey **rolling number (odometer)** animasyonuyla akıyor.
   - İlerleme çubuğunun uç noktasında dinamik **parlayan uç nokta (glowing tip)** takip ediyor.
   - Kalan depozito azaldıkça çubuk, parlayan uç, kalan bakiye ve panel kenarlığı otomatik renk geçişi yapıyor: **neon lime** (`<%60`) → **amber** (`%60–85`) → **kırmızı + hafif uyarı nabzı** (`≥%85` / tükendi).
2. **Servis Kartları ve Kilit Animasyonu:**
   - Sayfa açılışında **kademeli (stagger)** giriş animasyonu (`75ms` aralıklarla).
   - Hover durumunda hafif yükselme (`-4px`), neon lime kenarlık parlaması ve gölge derinliği.
   - Kilitli önizlemede ince **nefes alan kilit**, başlatırken enerji/titreşim efekti, oturum açıldığında **`LockOpen` + genişleyen lime halka** ile kilit açılma animasyonu.
3. **Görünüm Geçişleri, Butonlar ve Shimmer:**
   - Karttan aktif oturum odak görünümüne geçişte yumuşak ölçek + yukarı kayma ve kısa lime kenar parlaması (`focus-panel-enter`), modal açılışında arka plan + spring animasyonu.
   - Tüm butonlarda basınca ölçeklenen mikro etkileşim (`.btn-press`), lime butonlarda hover ışık geçişi (`.btn-lime`) ve işlem beklenirken shimmer şeridi.
   - Servisler ve istatistikler zincirden okunurken düz skeleton yerine neon lime dokunuşlu cam **shimmer** kartları.
4. **Fiş (Receipt) Kartı:**
   - Oturum durdurulunca yukarıdan kayarak (`receipt-enter`) geliyor.
   - Kullanılan süre, ödenen, cüzdana iade ve aylık tasarruf değerleri **count-up** animasyonuyla sayarak beliriyor.
   - **Cüzdana iade** hücresi radyal lime parlama, ışık süpürmesi ve "İade edildi" rozetiyle vurgulanıyor.
   - Alt satırda tek tıkla kopyalama yapan **tx hash kopyala** butonu (`Kopyala` → `Kopyalandı`) eklendi.
5. **Hero ve Arka Plan:**
   - Hero başlığındaki **"saniye"** kelimesi için 1 saniyelik kuvars nabız halkası, lime parlama ve animasyonlu alt çizgi.
   - Arka planda düşük maliyetli (`transform: translate3d`) çok hafif hareketli iki radial gradient orb ve üstten solan ince 48px grid dokusu.
6. **Erişilebilirlik ve Mobil (375px):**
   - `prefers-reduced-motion: reduce` hem CSS tarafında hem `useReducedMotion` hook'u ile JS animasyonlarında (`RollingNumber`, `useCountUp`) tam destekleniyor.
   - 375px dar ekranlarda yatay taşmayı önlemek için `overflow-x: clip`, mobilde tam genişlik öne çıkarılan "Harcanan" sayacı ve responsive tipografi/boşluklar ayarlandı.

## Doğrulama

- `npm run lint` (`oxlint`): Yeni/güncellenen animasyon dosyalarında 0 hata ve 0 uyarı.
- `npm run build` (`vite build`): Hatasız derlendi (`dist/assets/index-*.css` ve `dist/assets/index-*.js` üretildi).
