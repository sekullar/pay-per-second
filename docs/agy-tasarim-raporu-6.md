# PayPerSecond — Tasarım Raporu 6 (Bozukluk Düzeltme ve Erişilebilirlik Turu)

Bu turda mevcut **v5 tasarımı** (`#0B0C0E` siyah zemin, `#B8E05A` mat yeşil vurgu, `Onest Variable` + yalnızca sayılar/adresler/hash'ler için `IBM Plex Mono`, çerçevesiz kartlar, parlamasız yüzeyler) **korundu** ve yeniden tasarlanmadı. Yalnızca **360×740**, **390×844**, **768×1024**, **1280×720** ve **1920×1080** çözünürlüklerinde ve özel durumlarda (canlı sayaç, fiş, sağlayıcı kazancı / Kazancı çek kutusu, hata, yükleniyor, boş kategori, yanlış ağ, klavye odak halkası) tespit edilen somut görsel, duyarlılık, kontrast ve erişilebilirlik bozuklukları düzeltildi.

> **Tarayıcı testi notu:** Bu oturumda `chrome-devtools` MCP sunucusu tanımlı olmadığı için kullanıcının açık Chrome penceresine ve WhatsApp sekmesine kesinlikle dokunulmadı; doğrulama ve ekran görüntüleri tamamen izole bir headless Playwright Chromium örneğinde `http://127.0.0.1:5173` üzerinden alındı (gerçek cüzdan veya gerçek zincir işlemi tetiklenmedi; canlı oturum/fiş/kazanç durumları yalnızca test betiğinde izole sahte RPC yanıtlarıyla görüntülendi).

---

## 1. Bulunan Bozukluklar

1. **360×740 Header sarılması ve bağlı cüzdan hizası (`App.jsx`):**
   - `360px` genişlikte `"Cüzdan Bağla"` butonu ikinci satıra düşüyor, header yüksekliği `70px` yerine `110px`'e çıkıyordu.
   - Cüzdan bağlıyken `360px` ve `390px` ekranlarda bakiye + adres satırı sola yapışık, dengesiz görünüyordu.
2. **360×740 kategori sekmelerinde metin kesilmesi (`App.jsx`):**
   - Kategori sekme şeridi `gap-4` nedeniyle `341px` genişliğe ulaşıp `328px` iç alana sığmıyor, `"Haber"` sekmesi sağdan `"Habe"` şeklinde kesiliyor; sağdaki sekme seçildiğinde soldaki `"Tümü"` sekmesi `"ümü"` olarak kesiliyordu.
3. **768×1024 tablet ekranında depozito notu hizasızlığı (`App.jsx`):**
   - `"Başlatınca 0.05 MON depozito kilitlenir…"` metni `768px`'te alta sarılıp sol tarafta kalmasına rağmen `sm:text-right` sınıfı nedeniyle sol blok içinde sağa yaslı görünüyordu.
4. **Monospace fontun sayı dışı metinlere taşması (`App.jsx`):**
   - Hero istatistik satırında (`6 oturum · 148 sn faturalandı · 0.01062 MON hacim`) `mono` sınıfı tüm `<p>` öğesine verildiği için Türkçe kelimeler monospace çiziliyor, ayrıca `360px`'te `"hacim"` tek kelime olarak alt satıra düşüyordu.
   - Fiş üst çubuğundaki `blok #…` ve alt çubuğundaki `tx 0x…` alanlarında `"blok"` ve `"tx"` kelimeleri de monospace görünüyordu.
5. **Canlı sayaç paneli (`LiveSessionPanel` / `Meter`) mobilde sıkışıklık (`App.jsx`):**
   - `360px` ve `390px`'te `Geçen süre` ve `Kalan depozito` eşit 2 sütuna (`grid-cols-2`) bölündüğü için 7 ondalıklı `Kalan depozito` değeri (`0.0128500 MON`) `14px` (`text-sm`) boyutunda kutunun kenarına dayanıyor, birim metni (`MON`) ~`9.5px`'e düşüyordu.
   - `Depozito kullanımı` başlık satırında `flex-wrap` olmadığı için `360px`'te onaylanıyor durumunda etiket ile durum metni birbirine yaklaşıyordu.
6. **Fiş (`Receipt`) mobil butonları ve kopyalama hedefi (`App.jsx`, `Motion.jsx`):**
   - `Explorer'da gör` (`36px`), `Kapat` (`36px`) ve `Kopyala` (`24px`) dokunma alanları `44px` altındaydı ve odak halkaları yoktu.
   - `360px`'te eşit genişlik verildiğinde `"Explorer'da gör"` iki satıra kırılıyordu.
7. **"Kazancı çek" (sağlayıcı kazancı) kutusu (`App.jsx`):**
   - Mobilde kutu padding'i (`p-5`) servis kartlarıyla (`p-4`) uyumsuzdu; `"Kazancı çek"` butonu `36px` yüksekliğinde, mobilde sola yapışık küçük kalıyor ve uzun bakiye sayılarında taşma koruması (`min-w-0` / `break-all`) bulunmuyordu.
   - `disabled:cursor-not-allowed` eksikti ve odak halkası buton rengiyle aynı (`ring-1 ring-accent/60`, offset yok) olduğu için görünmüyordu.
8. **Küçük dokunma alanları (`< 44px`) (`App.jsx`, `index.css`, `Mock.jsx`, `Motion.jsx`):**
   - Header `"Cüzdan Bağla"` ve `"Ağı değiştir"` (`28px` mobil / `36px` masaüstü), `"Test MON al"` (`16px`), hata kapatma `✕` (`~22×20px`), karşılaştırma slider'ı (`4px` yükseklik), kategori sekmeleri (`36px` yükseklik ve `Video`/`Müzik` `< 40px` genişlik), kart `"Başlat"` / `"Oturuma git"` (`36px`), `"Oturumu Durdur & İade Al"` (`36px`), AI sohbet gönder butonu (`40×36px`) ve footer Explorer bağlantıları (`16px`).
9. **Kontrast eksiklikleri (`index.css`, `App.jsx`):**
   - Kırmızı buton zemini `--color-crimson: #d95b52` üzerindeki beyaz metnin kontrastı **3.77:1** ile WCAG AA (`4.5:1`) sınırının altındaydı; `"Zincirde onaylanıyor…"` sırasında `disabled:opacity-60` bu oranı daha da düşürüyordu.
   - Footer'daki `text-mute/85` ikincil metnin kontrastını gereksiz azaltıyordu.
10. **Görünmeyen veya eksik klavye odak halkaları (`App.jsx`, `Mock.jsx`, `Motion.jsx`):**
    - Yeşil dolgulu ana butonlarda (`Cüzdan Bağla`, `Başlat`, `Kazancı çek`) `focus-visible:ring-1 focus-visible:ring-accent/60` offset olmadan aynı renk üstünde kayboluyordu.
    - `Ağı değiştir`, `Test MON al`, hata kapatma `✕`, hata içi bağlantılar, `Oturumu Durdur & İade Al`, fiş `Explorer'da gör` / `Kapat` / `Kopyala`, sohbet gönder butonu ve footer bağlantılarında `focus-visible` halkası yoktu.
11. **Footer yetim ayraçlar (`·`) (`App.jsx`):**
    - `360px`, `390px` ve `768px`'te satır kırılımlarında satır sonu/başında yetim `·` noktaları kalıyordu.
12. **Yükleniyor ve boş durum tutarsızlıkları (`App.jsx`, `Motion.jsx`, `index.css`):**
    - `ComparisonCard` iskelet kutularında `.shimmer-card` animasyonu yoktu ve `h-7` yüksekliği yüklenmiş satırlardan kısaydı; `ShimmerServiceGrid` buton iskeleti `h-9` idi; `ShimmerStats` `h-4` idi.
    - Boş kategori mesajında `"Yakında daha fazlası"` iki satıra bölünüyordu.
13. **AI-slop parlama/bulanıklık ve gizli taşma öğeleri (`Mock.jsx`, `Intro.jsx`, `Motion.jsx`, `index.css`):**
    - `Mock.jsx` Netflix önizlemesindeki `-left-8 -top-8 blur-2xl` kırmızı parlama dairesi hem gereksiz parlama oluşturuyor hem de `360px`/`390px` DOM ölçümünde viewport dışına `-5px` taşma üretiyordu; Midjourney önizlemesinde `blur-md` parlama daireleri vardı.
    - `Intro.jsx`'teki `.intro-wash` yeşil radyal arka plan parlaması ve `Motion.jsx`'teki `RefundUpwardFlare` bulanık yeşil ışın parlaması (`blur(4px)`) v5'in "parlama yok" ilkesiyle çelişiyordu.

---

## 2. Ne Düzeltildi

### `app/src/index.css`
- `--color-crimson` rengi `#d95b52` → **`#C4433B`** olarak hafifçe koyulaştırıldı (beyaz metin kontrastı **3.77:1 → 5.05:1**, WCAG AA uyumlu).
- `.pps-range` slider öğesi görsel `4px` çizgisini koruyarak `44px` dikey dokunma alanına (`height: 44px`, `::-webkit-slider-runnable-track` + `::-moz-range-track` ile) ve `18×18px` tutamaca yükseltildi; odak halkası offset'i `3px` yapıldı.
- `.shimmer-card` yükleme yüzeyinin görünürlüğü hafifçe iyileştirildi (`rgba(255,255,255,0.04)`).
- Kullanılmayan `.intro-wash`, `.refund-flare-beam` ve `.refund-spark*` parlama CSS kuralları temizlendi.

### `app/src/App.jsx` (yalnızca JSX ve `className` düzeni)
- **Header:** `360px`'te marka + `"Cüzdan Bağla"` tek satıra (`72px`) sığacak şekilde boşluklar dengelendi; bağlı cüzdan satırı dar ekranda `w-full justify-between` ile simetrik hizalandı; tüm buton ve linkler `min-h-11` (`44px`) ve yüksek görünürlüklü `focus-visible:ring-2 ... ring-offset-2` aldı.
- **Hata uyarısı:** Kapatma butonu `44×44px` (`h-11 w-11`) ve dikey ortalı yapıldı; hata içindeki bağlantılara odak halkası eklendi.
- **Hero & İstatistikler:** İstatistik satırında `mono` yalnızca üç sayıya taşındı, her öbek `whitespace-nowrap` ile sarılarak `"hacim"` kırılması giderildi; masaüstü üst/alt boşluk dengelenerek ilk kart sırası daha ferah konumlandı.
- **Karşılaştırma kartı (`ComparisonCard`):** Yükleme iskeleti `shimmer-card h-9` ile tutarlı hâle getirildi; başlık satırına `flex-wrap` güvenlik ağı eklendi.
- **Servisler başlığı, sekmeler & depozito notu:** Sekmeler `flex-wrap` + `min-h-11 min-w-11` (`>= 44×44px`) ile `360px`'te tek satırda kesilmeden sığacak biçimde ayarlandı; depozito notundaki `sm:text-right` → `lg:text-right` yapılarak `768px` hizasızlığı düzeltildi.
- **Servis kartları & boş durum:** `"Başlat"` ve `"Oturuma git"` butonları `min-h-11` ve belirgin `ring-offset-2` odak halkasıyla güncellendi; boş kategori metnindeki `"Yakında daha fazlası"` `whitespace-nowrap` ile korundu.
- **Kazancı çek kutusu:** Mobilde `p-4`, `flex-col gap-4`, taşma korumalı (`min-w-0 break-all text-xl sm:text-2xl`) tutar ve tam genişlikli `44px` (`min-h-11 w-full sm:w-auto`) buton + `disabled:cursor-not-allowed` + net odak halkası ile düzenlendi.
- **Canlı oturum paneli (`LiveSessionPanel` / `Meter`):** Mobilde `grid-cols-[minmax(96px,0.72fr)_1.28fr]` oranıyla `Kalan depozito` alanına geniş yer açıldı ve font `text-sm` → `text-base` büyütüldü; `Depozito kullanımı` satırına `flex-wrap` eklendi; durdurma butonu `min-h-11`, net odak halkası ve yüksek kontrastlı onaylanıyor durumu (`disabled:bg-crimson/65 disabled:text-paper/90`) kazandı.
- **Fiş (`Receipt`):** `"blok"` ve `"tx"` kelimeleri Onest'e alındı (`mono` yalnızca blok no ve hash'te); `Explorer'da gör` ve `Kapat` butonları `min-h-11 whitespace-nowrap` ile `360px`'te tek satırda ve eşit yükseklikte hizalandı; odak halkaları eklendi.
- **Footer:** `·` ayraçları `< lg` ekranlarda gizlenerek yetim nokta kırılmaları kaldırıldı; 3 Explorer bağlantısı `min-h-11` dokunma alanı ve odak halkası aldı; `text-mute/85` → `text-mute` yapıldı.

### `app/src/components/Mock.jsx`
- Netflix önizlemesindeki taşmaya yol açan `blur-2xl` parlama katmanı ve Midjourney önizlemesindeki `blur-md` daireleri kaldırıldı.
- `ChatMock` giriş alanı `min-h-11 text-base sm:text-sm` (iOS otomatik yakınlaştırma önleme + `44px` dokunma alanı) ve gönder butonu `h-11 w-11` + `aria-label="Gönder"` + net odak halkası ile güncellendi.
- `MusicMock` mobilde `p-4 sm:p-5` ve `gap-[3px] sm:gap-1` ile dengelendi.

### `app/src/components/Motion.jsx`
- `CopyHashButton` `min-h-11 px-3 py-2 text-xs` (`44px`) ve odak halkası ile güncellendi.
- `ShimmerServiceGrid` buton iskeleti `h-11`, `ShimmerStats` yüksekliği `h-5` olarak gerçek boyutlarla eşitlendi.
- `RefundUpwardFlare` bulanık yeşil ışın parlaması sadeleştirilerek kaldırıldı (dışa aktarım imzası korundu).

### `app/src/components/Intro.jsx`
- `.intro-wash` radyal yeşil arka plan parlaması kaldırıldı.

---

## 3. Ne Dokunulmadı

- **v5 Tasarım Dili:** `#0B0C0E` zemin, `#131518` panel, `#E8EAE6` ana metin, `#878C92` ikincil metin, `#B8E05A` mat yeşil vurgu, çerçevesiz kartlar, `Onest Variable` + `IBM Plex Mono` tipografi düzeni, kart içi 5 öğeli sade hiyerarşi korundu.
- **İş Mantığı ve Zincir Katmanı:** `ethers` kullanımı, `src/config.js`, `src/lib/chain.js`, `src/lib/motion.js`, `src/abi.json`, `src/main.jsx` ve `src/App.jsx` içindeki tüm state, `useEffect`, `refresh`, `connect`, `start`, `stop`, `withdraw`, `confirmTx` mantığına hiç dokunulmadı.
- **Metinler:** Arayüzdeki hiçbir Türkçe/İngilizce metin içeriği değiştirilmedi.
- **Ortam ve Dağıtım:** Dev sunucusu yeniden başlatılmadı, gerçek cüzdan işlemi tetiklenmedi, WhatsApp sekmesine dokunulmadı, Vercel deploy yapılmadı.

---

## 4. Doğrulama Sonuçları

- **`npx vite build`:** Başarılı (`602ms`, hata yok, çıktı fontları yalnızca `Onest Variable` ve `IBM Plex Mono`).
- **`npm run lint` (`oxlint`):** Başarılı (`0` hata, `0` uyarı).
- **5 Ekran Boyutu + Özel Durumlar Tarayıcı Doğrulaması (`http://127.0.0.1:5173`):**
  - `360×740`, `390×844`, `768×1024`, `1280×720`, `1920×1080` + canlı oturum, AI sohbet, fiş, kazancı çek, hata/yükleniyor durumlarının **tamamında**:
    - Yatay taşma: **`0`** (`scrollWidth === clientWidth`, taşan DOM öğesi: **`0`**).
    - `44px` altı etkileşimli dokunma hedefi: **`0`** (`smallTargets: []`).
    - `360px` header: tek satır (`72px`), 5 kategori sekmesi tek satırda kesilmeden görünür.
    - `768px` depozito notu: sola hizalı ve düzgün.
    - Klavye `Tab` odak halkası: `Cüzdan Bağla`, slider, sekmeler ve `Başlat` butonlarında net `2px` `#B8E05A` halka + `2px` `#0B0C0E` boşluk görsel olarak doğrulandı.
