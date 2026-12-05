# PayPerSecond — Tasarım Raporu 3

Bu turda "içerik boş duruyor" geri bildirimini gidermek için Hero, kıyas kartı, istatistikler, servise özel kilitli önizlemeler, kategori filtresi, 3 sütunlu ızgara ve altbilgi yeniden tasarlandı. Zincir ve iş mantığına (`src/lib/chain.js`, `src/abi.json`, `src/config.js` ve `App.jsx` kontrat fonksiyonları) dokunulmadı.

## Yapılan Değişiklikler

### 1. Hero Başlığı ve 2 Sütunlu Yerleşim (`src/App.jsx`)
- Başlık elle 3 satıra bölündü: **"Kullandığın saniye"** / **"kadar öde."** / **"Gerisi cebinde kalsın."** (3. satır `text-white/55` ikinci tonda).
- Tipografi `text-[40px] leading-[1.05] sm:text-[56px] text-balance` olarak güncellendi; *"öde."* kelimesi tek başına satıra düşmüyor.
- Hero üst alanı masaüstünde `lg:grid-cols-[1.2fr_0.8fr] gap-10 items-end` ile sol tarafta başlık + açıklama, sağ tarafta **Abonelik vs PayPerSecond** kıyas kartı olacak şekilde kuruldu (375px mobilde alt alta tam genişlik).

### 2. Kıyas Kartı — Abonelik vs PayPerSecond (`src/App.jsx`, `src/index.css`)
- `services[0].rate` (kontrattan canlı) ve `MONTHLY_PLAN[0]` (`src/config.js`, 4.5 MON) kullanılarak BigInt + `fmt` ile hesaplanıyor.
- **"Ayda kaç saat kullanırsın"** kaydırıcısı (1–20 saat, varsayılan 3 saat) eklendi; özel lime thumb ve dinamik iz stilleri `src/index.css` içine (`.pps-range`) yazıldı.
- Yatay karşılaştırma çubukları (`transition-[width] duration-300`), tasarruf yüzdesi (`Tasarruf: %88`) ve dürüst alt not (*"Aylık fiyat karşılaştırma için örnek değerdir; saniye ücreti kontrattan okunur."*) eklendi.

### 3. Tam Genişlik İstatistikler ve "Nasıl Çalışır" Şeridi (`src/App.jsx`, `src/components/Motion.jsx`)
- İstatistikler Hero genişliğinin tamamına yayıldı (`grid-cols-2 sm:grid-cols-4 gap-3`): **Tamamlanan oturum** (`Activity`), **Faturalanan saniye** (`Timer`), **Hacim (MON)** (`Coins`) ve **Aktif servis** (`Layers`).
- Değerler `mono text-2xl sm:text-3xl`, etiketler kesilmeden `text-xs leading-tight` yapıldı; ölçülmemiş `<1 sn` iddiası kaldırıldı. `ShimmerStats` 4 kutuya güncellendi.
- Hero ile Servisler arasına tek ince satırda (~50px) 3 adımlı **"Nasıl Çalışır"** şeridi eklendi: `1 Kilitle` → `2 Kullan, sayaç akar` → `3 Durdur, kalan iade` (`ChevronRight` ayırıcılar; 375px'te kısa dikey liste).

### 4. Zengin Servise Özel Kilitli Önizlemeler (`src/components/Mock.jsx`)
- `PreviewScene` bileşeni eklendi; servis adına göre (yedek kategoriyle) yalnızca CSS/SVG kurgusal sahneler üretir (gerçek logo veya film adı kullanılmaz):
  - **Netflix**: koyu kırmızı-lacivert poster gradyanı, başlık bloğu, 3 bölüm karesi, kırmızı ilerleme çubuğu
  - **YouTube**: 2×2 küçük resim ızgarası
  - **Disney+**: lacivert-mor gradyan, ışık yayı ve yıldız noktaları
  - **ChatGPT / Claude**: ayrı vurgu tonlarında 3 sohbet balonu
  - **Midjourney**: 2×2 renkli soyut gradyan kare
  - **Spotify**: emerald→cyan albüm karesi ve 24 çubuklu ses dalgası
  - **Podcast**: mor kapak karesi ve dairesel ses dalgaları
  - **Bloomberg**: SVG amber çizgi grafiği, alan dolgu ve ızgara
  - **The Economist**: kırmızı manşet bandı, başlık ve 3 metin çizgisi
- Önizleme oranı `aspect-[16/9]` yapıldı, bulanıklık `blur-[3px]` (hover'da 300ms'de `blur-[1px]`), alttan `bg-gradient-to-t from-black/70` gölge ve ortada **"Kilitli · başlatınca açılır"** rozeti eklendi. Mevcut `unlocking` ve `unlocked` açılış animasyonları korundu.

### 5. Filtre Çubuğu, 3 Sütunlu Izgara ve Kart İyileştirmeleri (`src/App.jsx`, `src/index.css`)
- **"Servisler"** başlığı `text-2xl`, yanında `"{n} servis · zincirden"` etiketi yer alıyor.
- İstemci tarafı kategori yongaları (**Tümü / Video / Yapay zeka / Müzik / Haber**) eklendi; 375px'te `overflow-x-auto snap-x` + gizli scrollbar (`.no-scrollbar`), depozito girişi yongaların sağında (mobilde alt satırda).
- Filtre geçişinde kartlar 200ms `opacity 0→1` + `translateY(6px)` (`.filter-enter`) ile geliyor; boş kategori için kesik çizgili *"Bu kategoride servis yok · Servis ekle"* kutusu eklendi.
- Kart ızgarası `sm:grid-cols-2 lg:grid-cols-3 gap-4`, kart dolgusu `p-4`, animasyon gecikmesi `min(idx * 60, 600)ms`. Listenin sonunda kesik çizgili **"+ Kendi servisini ekle"** karosu yer alıyor.
- Kart fiyat hiyerarşisi öne çıkarıldı: `≈ X MON/saat` (`mono text-lime text-lg`) + yanında küçük `{rate} /sn`.
- Kart butonları varsayılan şeffaf + `border-lime/35 text-lime`, hover/focus'ta 180ms'de `bg-lime text-black`, metin `"Başlat · {deposit} MON"`, `focus-visible:ring-2 ring-lime/60`. Dolu lime yalnızca Cüzdan Bağla, kıyas kartı çubuğu, aktif oturum ve fişte kullanıldı.
- Sağlayıcı rozeti: `0x…dEaD` için tooltip'li **"Demo sağlayıcı"**, bağlı hesapla eşleşenler için lime **"Sen"**, diğerlerinde kısaltılmış adres.
- Sadece `id === 0` (Netflix) kartında dürüst **"Zincirde test edildi"** etiketi yer alıyor ("Popüler" gibi uydurma etiket yok).

### 6. Altbilgi — 3 Sütun (`src/App.jsx`)
- `mt-16 border-t border-line pt-6` ile 3 sütunlu yapı:
  1. **Kontrat** + Monad Explorer linki
  2. **Doğrulanmış zincir tx** — 2 gerçek işlem hash'i (`0xfbf0…d629` ve `0xf01a…c5a9`) Explorer linki olarak
  3. **Monad Testnet** notu (test ağı bilgilendirmesi; ölçülmemiş kesinleşme iddiası yok)

## Doğrulama Sonuçları
- `npm run build` (`vite build`): Başarılı (527ms, hata yok).
- `npm run lint` (`oxlint`): Yeni uyarı veya hata yok (yalnızca önceden mevcut 3 uyarı kaldı).
- **1534px masaüstü kontrolü**: `scrollWidth = 1534px` (0 taşma), 10 servis 3 sütunda, Hero + Kıyas Kartı + 4 istatistik + Nasıl Çalışır şeridi + ilk kart satırı ilk ekranda görünür.
- **375px mobil kontrolü**: `scrollWidth = 375px`, 0 yatay taşma, kategori yongaları yatay kaydırılabilir, kıyas kartı tam genişlik, Nasıl Çalışır dikey kompakt liste.
- Kategori filtre testi: `Tümü: 10`, `Video: 3`, `Yapay zeka: 3`, `Müzik: 2`, `Haber: 2`.
- `prefers-reduced-motion`: `.filter-enter` dahil tüm geçişler destekleniyor.

## Değiştirilen Dosyalar
- `app/src/App.jsx`
- `app/src/components/Mock.jsx`
- `app/src/components/Motion.jsx`
- `app/src/index.css`
