# PayPerSecond — Tasarım Raporu 4

Bu turda "AI slop" hissini oluşturan saf siyah + neon lime + parlama (glow) + her yerde yuvarlak hap rozet + yüklenmemiş sistem yedek fontları şablonu tamamen terk edildi; yerine **sıcak kömür, kâğıt-krem ve fırçalanmış kehribar** üzerine kurulu editoryal bir görsel kimlik kuruldu. `src/lib/chain.js`, `src/abi.json`, `src/config.js` ve `src/App.jsx` içindeki `start`/`stop`/`withdraw`/`addService`/`refresh`/`confirmTx`/`txOpts`/`ensureChain` zincir mantığına dokunulmadı.

## 1. Tipografi (Self-Hosted, CDN Yok, Tam Türkçe Desteği)

`Inter` ve `JetBrains Mono` tamamen kaldırıldı; üç aile npm `@fontsource` paketleriyle projeye yerel olarak gömüldü (`src/main.jsx`). Her ailenin `latin` + `latin-ext` alt kümeleri Vite çıktısına woff2 olarak dahil edildi ve Türkçe karakterler (`ı İ ğ Ğ ş Ş ç ö ü`) tarayıcıda doğrulandı.

| Rol | Font | Paket | Kullanım Alanı |
| --- | --- | --- | --- |
| Başlık / Display | **Fraunces Variable** (optik boyutlu, dik + italik) | `@fontsource-variable/fraunces` (`opsz.css`, `opsz-italic.css`) | Hero başlığı, marka adı, bölüm başlıkları, servis adları, modal ve fiş başlığı |
| Gövde / Arayüz | **Onest Variable** | `@fontsource-variable/onest` | Paragraflar, kategori etiketleri, butonlar, sekmeler, durum metinleri |
| Tabular Rakam | **IBM Plex Mono** (`400`, `500`, `600`) | `@fontsource/ibm-plex-mono` | **Yalnızca** sayaçlar, fiyatlar, istatistik rakamları, blok numaraları ve adres/tx hash'leri |

- Etiket, durum rozeti ve gövde metinlerinden (ör. `"saniye başı"`, `"Premium analiz"`, `"Kilit açıldı · Aktif"`) mono font kaldırıldı.
- Başlıkta gradient/parlama alt çizgi yerine **italik Fraunces** (`saniye`) ve sakin 1 saniyelik kehribar nabız noktası kullanıldı.

## 2. Renk Paleti ve Doku (WCAG AA)

Saf siyah (`#07080b`), neon lime (`#b6ff3c`) ve neon parlama gölgeleri kaldırıldı; derinlik yüzey katmanları, ince kenarlıklar ve hafif kâğıt dokusu (`.bg-paper-grain`, `.bg-editorial-rules`) ile sağlandı. Marka ikon renkleri (`ServiceIcon.jsx`) korundu, çevrelerindeki neon gölge temizlendi.

| Token | Hex | Rol | Kontrast (Panel `#1B1915` üzerinde) |
| --- | --- | --- | --- |
| `--color-ink` | `#141310` | Sıcak kömür ana zemin | — |
| `--color-well` | `#100F0C` | Gömülü alan (input, sayaç kutusu, çubuk zemini) | — |
| `--color-panel` | `#1B1915` | Kart / panel yüzeyi | — |
| `--color-line` / `--color-line-strong` | `#2D2A23` / `#433E34` | İnce yapısal kenarlıklar | — |
| `--color-paper` | `#F2ECE1` | Kâğıt-krem ana metin | ~14.5:1 (AAA) |
| `--color-mute` | `#A8A092` | İkinci seviye metin (okunur parşömen gri) | ~6.8:1 (AA+) |
| `--color-accent` | `#E2A03F` | Fırçalanmış sıcak kehribar (tek ana vurgu) | ~7.8:1 (AAA; `#141310` metinle ~8.2:1) |
| `--color-sage` | `#7EB88A` | Sakin adaçayı yeşili (iade ve doğrulama işareti) | ~7.5:1 (AAA) |
| `--color-crimson` | `#D95B52` | Sıcak kiremit kırmızı (durdurma / kritik eşik) | — |

## 3. Şablon Hissinin Kırılması ve Yapısal Değişiklikler

- **Üst bilgi (Header):** 3 adet `rounded-full` hap yerine tek çizgiyle zemine oturan editoryal başlık çubuğu; ağ durumu düz metin + küçük nokta, bakiye ve adres `rounded-[8px]` çerçeveli. 375px mobilde tek satıra sığar.
- **İstatistikler:** 4 özdeş yuvarlak ikonlu kart kaldırıldı; ince yatay/dikey çizgilerle ayrılmış 4 sütunlu finansal cetvel (ledger) bandına dönüştürüldü.
- **Nasıl Çalışır:** Daire hap numaralar ve ok ikonları kaldırıldı; `01` / `02` / `03` editoryal numaralı 3 sütunlu sade akışa geçildi.
- **Kıyas Kartı:** Üstte 2px kehribar çizgi ile servis kartlarından ayrıştırıldı; `"Tasarruf: %88"` hapı yerine tipografik sağ hizalı değer, `rounded-[3px]` mimari çubuklar ve parlamasız kaydırıcı eklendi.
- **Kategori Filtreleri:** `rounded-full` yongalar yerine alt çizgili editoryal sekmelere geçildi (mobilde yatay kaydırılabilir, aktif çizgi alt kenarlıkla tam hizalı).
- **Servis Kartları ve "+ Kendi servisini ekle":** `rounded-2xl` yerine tutarlı `rounded-[12px]` kartlar ve `rounded-[8px]` kontroller kullanıldı. Kategori küçük büyük-harf düz yazı; `"Demo sağlayıcı"` noktalı alt çizgili tooltip'li düz yazı, `"Sen"` ince kenarlıklı `rounded-[4px]` etiket oldu.
- **Açılış (Intro), Sayaç, Fiş ve Kilitli Önizlemeler:** `Intro.jsx`, `LiveSessionPanel`, `Receipt`, `SplitRefundBar`, `LockedPreview` ve `MockFor` yeni sıcak palet ve tipografiye uyarlandı; tüm zamanlama, animasyon ve `prefers-reduced-motion` davranışları korundu.

## 4. Netflix Kartı Sıkışıklığının Giderilmesi

- `"Zincirde test edildi"` etiketi üst satırdan tamamen çıkarıldı ve kartın alt meta satırına (sağlayıcı bilgisinin karşısına) küçük onay işaretli sakin adaçayı düz yazı olarak taşındı.
- Tüm kartların üst satırında yalnızca ikon + kategori + servis adı yer alıyor (`gap-3.5` = 14px). `truncate` kaldırıldı; `min-w-0` ve `break-words` ile uzun servis adları sıkışmadan/taşmadan alt satıra iniyor.

## 5. Doğrulama Sonuçları

- `npm run build` (`vite build`): Başarılı (723ms, hata yok; tüm `latin-ext` woff2 font dosyaları `dist/assets/` altında yerel olarak paketlendi).
- `npm run lint` (`oxlint`): Yeni hata veya uyarı yok (yalnızca önceden mevcut 1 dokunulmamış efekt uyarısı).
- **Font yükleme doğrulaması (`document.fonts`):** `Fraunces Variable` (normal + italic), `Onest Variable` ve `IBM Plex Mono` (`400`, `500`, `600`) eksiksiz `loaded`.
- **1534px masaüstü:** `scrollWidth = 1534px` (**0px yatay taşma**), 10 servis 3 sütunda, Netflix üst satır ikon–metin boşluğu `14px`, `"Zincirde test edildi"` alt satırda.
- **375px mobil:** `scrollWidth = 375px` (**0px yatay taşma**), tek satır üst bilgi, hizalı kategori sekmeleri, tüm kartlar temiz akışta.
- **Kategori filtreleri:** `Tümü: 10`, `Video: 3`, `Yapay zeka: 3`, `Müzik: 2`, `Haber: 2`.
- **`prefers-reduced-motion: reduce`:** Açılış perdesi atlanıyor, başlık ve kartların tamamı doğrudan `opacity: 1` ile görünür.

## Değiştirilen Dosyalar

- `app/package.json` & `app/package-lock.json` (yalnızca 3 `@fontsource` paketi)
- `app/src/main.jsx`
- `app/src/index.css`
- `app/src/App.jsx`
- `app/src/components/Intro.jsx`
- `app/src/components/Mock.jsx`
- `app/src/components/Motion.jsx`
- `app/src/components/ServiceIcon.jsx`
- `app/src/lib/motion.js`
