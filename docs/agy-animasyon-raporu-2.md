# PayPerSecond — Animasyon ve Performans Optimizasyon Raporu (Tur 2)

Jüri demosunda ilk izlenimi güçlendirmek ve 10+ servis kartında akıcılığı korumak için yeni ağır kütüphane eklenmeden açılış animasyonu, servis ikonu nabız halkaları, canlı panel izolasyonu, ekran dışı animasyon duraklatma, zincir onayı görsel geri bildirimi ve fiş bölünme/iade efektleri eklendi.

`src/lib/chain.js`, `src/config.js`, `src/abi.json` dosyaları ile `src/App.jsx` içindeki tüm zincir/iş mantığına (`start`, `stop`, `withdraw`, `addService`, `refresh`, `connect`, `txOpts`, `ensureChain`, `waitForTransaction`) dokunulmadı.

## Eklenen ve Güncellenen Dosyalar

- **`app/src/components/Intro.jsx`** *(yeni)* — ~1.4 sn'lik açılış ekranı: merkezde kronometre logosu (`Timer`), saniye gibi dolan ve parlayan ucu dönen SVG lime halka, harf harf blur→net açılan `PayPerSecond` başlığı, altında `00 → 01 → 02 sn` akan küçük saniye sayacı ve yukarı kayan perde geçişi. `sessionStorage` (`try/catch` ile) üzerinden tek seferlik çalışır, tıklama veya herhangi bir tuşla anında atlanabilir ve `prefers-reduced-motion: reduce` ortamında hiç gösterilmez. `App.jsx` içine yalnızca `import` + `<Intro />` satırıyla entegre edildi.
- **`app/src/lib/motion.js`** — Tek paylaşımlı `IntersectionObserver` kullanan `usePauseOffscreen` hook'u ve sekme gizlendiğinde sürekli animasyonları duraklatan `useDocumentVisibilityPause` eklendi.
- **`app/src/components/ServiceIcon.jsx`** — `active` prop'u ve `React.memo` eklendi; ikon kutusuna ince nabız halkası (`.svc-icon-ring`) yerleştirildi, aktif oturumlu kartlarda çift kademeli daha belirgin nabız halkası gösterilir.
- **`app/src/components/Motion.jsx`** — `AmbientBackground` (`memo` + GPU containment + sekme görünürlüğü duraklatması), `AnimPauseBox`, `HeroSecondWord` (ekran dışı duraklatma), `RollingNumber` (`memo`), fiş için iki renkli bölünme çubuğu `SplitRefundBar` ve bakiye kutusuna doğru yükselen parlama bileşeni `RefundUpwardFlare` eklendi. `ShimmerServiceGrid` gecikmesi `Math.min(i * 60, 600)` ile sınırlandı.
- **`app/src/components/Mock.jsx`** — `VideoMock`, `ChatMock`, `MusicMock`, `NewsMock`, `LockedPreview` ve `MockFor` `React.memo` ile sarıldı; `VideoMock` ve `MusicMock` ekran dışına çıkınca `usePauseOffscreen` ile duraklatılır.
- **`app/src/index.css`** — Açılış perdesi, ikon nabız halkaları, GPU katman izolasyonu (`contain: strict`, `translate3d`, `will-change`), `.lock-breathe` repaint optimizasyonu (`filter` animasyonu kaldırılarak yalnızca `transform`/`opacity` bırakıldı), `.anim-paused` ekran dışı duraklatma kuralları, "Zincirde onaylanıyor…" sayaç nabzı (`.meter-confirming`), fiş bölünme/iade ışığı + üst bar bakiye parlaması (`.balance-refund-flash`) ve tam `prefers-reduced-motion` desteği eklendi.
- **`app/src/App.jsx`** — `<Intro />` eklendi; 250ms'lik canlı sayaç `LiveSessionPanel` bileşenine izole edilerek tüm sayfanın (10+ servis kartı, header, hero, footer) saniyede 4 kez re-render olması engellendi (yalnızca saniye değiştiğinde canlı panel güncellenir, hesaplama mantığı birebir korundu). Servis kartı stagger gecikmesi `Math.min(idx * 60, 600)` olarak sınırlandı ve `AnimPauseBox` ile sarıldı. Durdurma sırasında "Zincirde onaylanıyor…" banner/buton durumu ile sayaç parlaması, fiş açılışında ise harcanan/iade bölünme çubuğu + üst bardaki bakiye kutusu parlaması eklendi.

## Doğrulama

- `npm run lint` (`oxlint`): Yeni/düzenlenen kodda **0 hata, 0 yeni uyarı** (çıkış kodu `0`).
- `npm run build` (`vite build`): Hatasız üretim derlemesi (`dist/assets/index-*.css` ve `dist/assets/index-*.js`, ~530ms).
- Çalışan dev sunucusu (`http://127.0.0.1:5173`): Ana sayfa ve güncellenen tüm modüller `200 OK` döndü.
- Mobil (375px) ve `prefers-reduced-motion: reduce`: Yatay taşma yok, tüm yeni efektler dar ekranlara sarılacak ve reduced-motion altında statik/animasyonsuz çalışacak şekilde doğrulandı.
