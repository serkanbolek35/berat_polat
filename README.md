# BEP CAR – Oto Galeri Web Sitesi

React 19 + Vite + TypeScript + Tailwind CSS 4 + Firebase (Auth, Firestore, Storage, Hosting).

## Durum

| Aşama | Kapsam | Durum |
|---|---|---|
| 1 | Altyapı: Firebase yapılandırması, tipler, güvenlik kuralları, indeksler, yönetici yetkilendirme betiği | Hazır |
| 2 | Genel site: ana sayfa, satılık/satılan araçlar (gerçek zamanlı), araç detayı, iletişim, favoriler, yasal sayfalar, 404 | Hazır |
| 3 | Yönetim paneli: `/admin/giris`, pano, 7 adımlı araç formu, fotoğraf yükleme, satıldı/geri al akışı, mesajlar | Hazır |
| 4 | Katalog yönetimi (marka/model/nesil/paket/kategori/donanım), formda dinamik seçim, site ayarları ekranı, SEO | Hazır |

## Yönetim paneli

Adres: `/admin` (giriş: `/admin/giris`). Genel sitede hiçbir yerde bağlantısı yoktur; adresi elle yazın.
Giriş yapan hesapta `admin` claim'i yoksa panel açılmaz; asıl koruma Firestore/Storage kurallarındadır.

- **Araçlar:** durum sekmeleri; yayınla, yayından kaldır, rezerve, **satıldı** (tarih ve isteğe bağlı fiyatla), **geri al**, arşivle, öne çıkar, kopyala, sil.
- **Kopyala:** fotoğraflar kopyalanmaz (iki ilan aynı dosyayı paylaşırsa biri silinince diğeri bozulur); kopya taslak olarak açılır.
- **Araç formu:** 7 adım; "Taslak olarak kaydet" doğrulamasızdır, "Kaydet ve yayınla" tüm zorunlu alanları doğrular.
- **Fotoğraflar:** çoklu yükleme, ilerleme çubuğu, otomatik küçültme (1920 px, WebP), sürükle-bırak veya ok tuşlarıyla sıralama, kapak seçme, silme. İlk fotoğraf kapaktır. Kaydedilmiş araçlarda fotoğraf değişiklikleri anında kaydedilir.
- **Bilinen sınırlar:** Kaydedilmemiş yeni bir araç için yüklenen fotoğraflar, form hiç kaydedilmezse Storage'da artık dosya olarak kalır.

## Kurulum

1. **Firebase projesi:** console.firebase.google.com → Proje ekle. Web uygulaması ekleyip yapılandırma değerlerini alın.
2. **Authentication:** Build → Authentication → Başlayın → *E-posta/Parola* sağlayıcısını açın. Kayıt sayfası yoktur; yönetici kullanıcıyı Console'dan elle ekleyin (Users → Add user).
3. **Firestore:** Build → Firestore Database → Create database (production mode).
4. **Storage:** Build → Storage → Get started. Not: Firebase, Storage için çoğu projede Blaze (kullandıkça öde) planı isteyebilir; ücretsiz kotası geniştir ama kredi kartı gerekebilir. Güncel koşulları Firebase fiyatlandırma sayfasından kontrol edin.
5. **Ortam değişkenleri:** `cp .env.example .env` ve değerleri doldurun.
6. **Bağımlılıklar:** `npm install`, geliştirme için `npm run dev`.
7. **İlk yönetici:** Console'dan eklediğiniz kullanıcı için, Proje Ayarları → Hizmet Hesapları'ndan indirdiğiniz anahtarı `serviceAccountKey.json` olarak proje köküne koyun ve çalıştırın:
   `npm run set-admin -- yonetici@ornek.com`
   Yetki sunucu tarafında *custom claim* (`admin: true`) olarak atanır. Anahtar dosyasını asla git'e eklemeyin.
8. **Kurallar ve indeksler:** `npm i -g firebase-tools && firebase login && firebase use <proje-id>` ardından `firebase deploy --only firestore:rules,firestore:indexes,storage`.
9. **Yayın:** `npm run build && firebase deploy --only hosting`.

## Veri yapısı (şimdilik elle ekleme)

`vehicles` koleksiyonuna belge ekleyin (alanlar `src/types/index.ts`). Gerekli alanlar: `listingNo, title, status, featured, category, brand, model, year, mileage, fuel, transmission, price, currency ('TRY'), images ([]), listedAt (timestamp)`. Satıldı için `status: "sold"` ve `soldAt` ekleyin; araç otomatik olarak portföye geçer.

Site ayarları: `siteSettings/main` belgesi (`phone, whatsapp (905551234567), instagram, email, address, mapsUrl, workingHours`).

## Güvenlik

- Ziyaretçiler yalnızca `published` ve `sold` araçları okuyabilir; yazma yalnızca `admin` claim'i olanlara açıktır.
- Mesaj formu yalnızca doğrulanmış `create` yapabilir; okuma yöneticiye aittir.
- Yetkiler arayüze değil, Firestore ve Storage kurallarına dayanır.

## Katalog

Bkz. aşağıdaki "Araç kataloğu (Aşama 6)" bölümü.

## Site ayarları

`/admin/ayarlar`: telefon, WhatsApp (ülke koduyla, örn. 905550000000), e-posta, adres, saatler, harita ve sosyal bağlantılar, logo, ana sayfa başlıkları, hakkımızda metni, SEO başlığı ve açıklaması.

## SEO

- Her sayfada canonical, Open Graph ve açıklama meta etiketleri çalışma anında ayarlanır; araç sayfalarında schema.org `Car`/`Vehicle` yapılandırılmış verisi bulunur.
- `npm run build` sonunda `scripts/seo.mjs` çalışır: `sitemap.xml`, `robots.txt` (`/admin` engelli) ve her yayındaki/satılmış araç için meta etiketli statik giriş sayfası üretir (ücretli sunucu gerekmez). Bunun için `.env` içinde `VITE_SITE_URL` tanımlı olmalıdır.
- Bu dosyalar derleme anındaki araçları kapsar. Yeni ilan ekledikten veya araç sattıktan sonra `npm run build && firebase deploy --only hosting` çalıştırın. Sonradan eklenen araçlar da site içinde normal şekilde çalışır, yalnızca önceden üretilmiş meta etiketleri ve sitemap kaydı bir sonraki yayına kadar eksik kalır.
- Search Console'a `https://alanadiniz/sitemap.xml` adresini ekleyin.

## Araç sayfası ve karşılaştırma

- Detay sayfasında fotoğrafa tıklayınca tam ekran görüntüleyici açılır (yakınlaştırma, ok tuşları, Esc). Hasar/TRAMER bilgisi, kaporta tablosu, ekspertiz PDF, YouTube videosu ve konum bölümleri ilgili alanlar doluysa görünür.
- Araç kartlarındaki **Karşılaştır** ile en fazla 3 araç seçilir (`/karsilastir`); seçim yalnızca bu cihazda saklanır.

## Gelişmiş filtreleme (Aşama 5)

`/satilik-araclar` ve `/satilan-araclar`: masaüstünde sol kenar çubuğu, mobilde tam ekran panel ("N aracı göster" düğmesiyle uygulanır).
Filtreler: arama, kategori → marka → model → seri/nesil → paket (her düzeyde yalnızca üst seçime ait seçenekler), model yılı, fiyat, kilometre, yakıt, vites, kasa tipi (kategoriye göre), çekiş, motor hacmi/gücü/silindir/turbo, renk, hasar durumu, ilk sahibinden/garanti/yetkili servis/takas/kredi/öne çıkan, il/ilçe, ilan tarihi.
Hepsi birlikte uygulanır; aktif filtreler rozet olarak görünür ve tek tek kaldırılır; sonuç sayısı canlı güncellenir; sıralama ve sayfa dahil her şey adres satırında tutulur (paylaşılabilir bağlantı, geri/ileri düğmeleri çalışır).
Marka, model, nesil ve paket dışındaki gruplar (yakıt, renk vb.) yalnızca seçili kapsamdaki araçlarda gerçekten bulunan değerleri gösterir.

### Veri modeli
Araç belgesi hem okunabilir adları (`brand`, `model`, `generation`, `package`, `fuel`…) hem de normalleştirilmiş kimlikleri (`categoryId`, `brandId`, `modelId`, `generationId`, `packageId`) taşır. Kayıt sırasında adlar katalogla eşlenir; katalogda yoksa kayıt otomatik oluşturulur (kimlikler addan türetilir, çift kayıt oluşmaz). Yönetici formu ve genel filtreler aynı koleksiyonları kullanır.
Alan adları örnek belgenizden biraz farklıdır (`fuel` ↔ `fuelType`, `engineCc` ↔ `engineCapacity`, `enginePowerHp` ↔ `horsepower`); anlamları aynıdır.
Hasar: `damageStatus` (Belirtilmemiş / Hasar Kaydı Yok / Var / Ağır Hasar / Pert). "Hatasız / Boyasız / Değişensiz" yalnızca hasar durumu "Yok" **ve** kaporta bilgileri yönetici tarafından doğrulanmışsa eşleşir; `paintedCount` ve `replacedCount` kayıtta panellerden türetilir.

### Sorgu mimarisi ve maliyet
Firestore keyfi birleşik sorguları ve tam metin aramasını desteklemez. Bu yüzden iki katmanlı çalışılır:
1. **Sunucu:** `durum` + seçili hiyerarşinin **en derin** düzeyi için tek eşitlik filtresi (paket > nesil > model > marka > kategori; kimlikler benzersiz olduğundan üst düzeyler zaten kapsanır), tarihe göre sıralı, en fazla 300 belge. Bunun için 13 bileşik indeks gerekir (`firestore.indexes.json`, `firebase deploy --only firestore:indexes` ile yüklenir; indeksler oluşana kadar sorgular hata verebilir, birkaç dakika sürer).
2. **İstemci:** yıl/fiyat/km aralıkları, çoklu seçimler, hasar, konum, tarih ve metin araması, sunucudan gelen daralmış küme üzerinde uygulanır.
Marka veya model seçilince yalnızca o markanın belgeleri okunur. Model/nesil/paket listeleri de yalnızca seçili üst öğe için okunur. Firestore yerel önbelleği açıktır; aynı tarayıcıda tekrar eden ziyaretlerde yalnızca değişen belgeler faturalanır.
Kaba tahmin: 60 araçlı bir galeride filtresiz ilk ziyaret yaklaşık 60 araç + ~70 katalog okuması yapar; Spark planının günlük 50.000 okuma kotası yüzlerce ziyaretçiye yeter. Yüzlerce ilana ulaşırsanız sunucu tarafı arama (Algolia/Typesense) veya sayfalı sorgular gerekir.
Özel işlem gerektiren durumlar: kategori + marka birlikte seçilince sunucu yalnızca markaya göre daraltır, kategori istemcide denetlenir; ilçe seçenekleri yüklü kümeden türetilir; "Hatasız" ve "Boyalı" gibi hasar seçenekleri istemcide çalışır.

### Bilinen sınırlar
- Marka listesi kategoriye göre süzülür ama araç sayıları gösterilmez; ilanı olmayan markalar da listelenir.
- İlçe listesi serbest metinden (yöneticinin yazdığı) türetilir; yazım farkları ayrı seçenek olur.
- Form 11 adım yerine 7 adımdır (kategori/marka/model/nesil/paket tek adımda); alanların tamamı mevcuttur.
- Kategoriye özel teknik alanlar (örn. motosikletlerde kapı sayısının gizlenmesi) henüz yok; yalnızca kasa tipi/alt kategori seçenekleri kategoriye göre değişir.
- Eski (Aşama 4'te) girilmiş ilan varsa kimlik alanları yoktur; ilanı panelde açıp kaydetmeniz yeterli.

### Seçim menüleri
Kategori, marka, model, nesil/şasi ve paket tıklayınca açılan menülerdir (yazı alanı yok): seçenekler doğrudan listelenir, seçili olan onay işaretiyle görünür, listenin başında "Tüm Markalar / Tüm Modeller…" sıfırlama seçeneği bulunur. Seçince, dışarı tıklayınca veya Esc ile kapanır; ok tuşları ve Enter ile de kullanılır. Mobilde menü ekranın altından açılan bir panel olarak gelir.
Üst seçim yapılmadıysa alt menü devre dışıdır ("Önce marka seçin"); üst seçim değişince uyumsuz alt seçimler temizlenir. Tüm seçenekler Firestore'daki katalogdan gelir; ana sayfadaki arama kutusu da aynı menüleri kullanır.

## Araç kataloğu (Aşama 6)

Hiyerarşi: **Kategori → Marka → Model → Nesil/Şasi kodu → Motor/Sürüm → Paket**. Her düzey ayrı koleksiyondur
(`vehicleCategories`, `vehicleBrands`, `vehicleModels`, `vehicleGenerations`, `vehicleVariants`, `vehiclePackages`), kayıtlar kimlikle birbirine bağlıdır ve her kayıtta `isActive` vardır.
Kimlikler addan/üst öğeden türetilir (`bmw`, `bmw-5-serisi`, `bmw-5-serisi-f10`, `bmw-5-serisi-f10--520d`, `bmw-5-serisi-f10--m-sport`), bu yüzden aynı kayıt iki kez oluşmaz.
Motor/sürüm paketten, paket şasi kodundan ayrı tutulur. Paket bir nesle veya bir model + yıl aralığına bağlanır; istenirse yalnızca belirli sürümlere bağlanabilir. Paketlerde `market`, `verified` ve `source` alanları vardır.

### Kataloğu Firestore'a yükleme (iki yol)
1. **Yönetim panelinden:** `/admin/katalog` → *İçe / dışa aktar* → *Başlangıç kataloğunu yükle*.
2. **Komut satırından:** `serviceAccountKey.json` dosyasını proje köküne koyup `npm run catalog:seed`.
İkisi de **yalnızca eksik kayıtları ekler**; mevcut kayıtların (yönetici düzenlemeleri dahil) üzerine yazmaz ve tekrar çalıştırmak yinelenen kayıt oluşturmaz.
Kaynak dosyalar `catalog/*.txt` içindedir (biçim: `catalog/README.txt`). Düzenleyip `npm run catalog:build` çalıştırınca `public/catalog-seed.json` ve `catalog/REPORT.md` yeniden üretilir; derleme sırasında hatalı satır (örn. tanımsız nesil kodu) yakalanır.

### Yönetim paneli (`/admin/katalog`)
Marka, model, nesil (şasi kodu, kasa, üretim yılları), motor/sürüm ve paket ekleme, düzenleme, pasife alma ve silme; kategori ve donanım yönetimi; markalar ve modeller içinde arama; JSON/CSV içe aktarma (önce doğrulanır, hata varsa hiçbir şey yazılmaz) ve JSON dışa aktarma.
- İlanlarda kullanılan bir kayıt (veya onun alt kayıtlarından biri) **silinemez**; pasife alınır. Pasif kayıtlar genel sitede ve formlarda görünmez, ilanlar etkilenmez.
- Ad değiştirince o kaydı kullanan ilanlardaki okunabilir ad da güncellenir (kimlik değişmez).
- CSV sütunları: `tip,id,ad,markaId,modelId,nesilId,kategoriIds,baslangic,bitis,kasa,yakit,pazar,dogrulandi,aktif,surumIds` (tip: kategori, marka, model, nesil, surum, paket; liste alanlarında `|` kullanın).

### Araç formu ve genel filtreler
Form ve genel site aynı katalogu kullanır. İlan, okunabilir adlarla birlikte `categoryId, brandId, modelId, generationId, variantId, packageId` kimliklerini saklar; üst-alt uyumsuzluğu kayıtta reddedilir. Listede olmayan bir kayıt gerekirse form, katalog sayfasına yönlendirir (böylece ikinci, tutarsız bir veri kümesi oluşmaz).
Eski (yalnızca ad içeren) ilanlar formda açılınca adları otomatik katalog kimliklerine eşlenir; eşleşmeyenler elle seçilir. Mevcut ilanların hiçbiri otomatik değiştirilmez.
Genel filtrede Motor/Sürüm menüsü nesil seçilince, Paket menüsü model seçilince açılır; paketler seçili nesil, yıl aralığı ve sürüme göre süzülür.

### Veri kalitesi ve kapsam (önemli)
Güncel sayılar `catalog/REPORT.md` içindedir: 18 kategori. 159 marka. 1.528 model. 1.024 nesil/şasi. 1.909 motor/sürüm. 409 paket.
- **Derin (4 marka):** BMW, Mercedes-Benz, Audi, Volkswagen: istediğiniz şasi kodları, üretim yılları, motor sürümleri ve paketlerin bir kısmı.
- **Kısmi (34 marka):** modeller ve ana nesiller; sürüm ve paket büyük oranda eksik.
- **Yalnızca modeller (121 marka):** nesil/sürüm/paket yok (ticari araç, motosiklet, tarım ve iş makinesi markalarının tamamı, bazı binek markaları ve rapordan eklenen düşük adetli markalar).
- **Rapor entegrasyonu:** "BEP CAR Otomobil Marka-Model-Paket Katalog Raporu"ndaki 95 markanın tamamı katalogdadır; eksik markalar ve model aileleri eklendi. Raporun marka geneli paket listeleri hangi model ve nesle ait olmadığı için **eklenmedi** (`catalog/rapor-paket-adaylari.txt`). İkinci rapor (Arazi / SUV / Pick-up) da aynı kurallarla işlendi: 72 markasının tamamı katalogda, paketleri eklenmedi (`catalog/rapor-arazi-suv-pickup-paket-adaylari.txt`). Üçüncü rapor (Elektrikli Otomobil) da işlendi; mikro/golf/yük araçları "Otomobil" kategorisine alınmadı. Ayrıntılar: `catalog/RAPOR-ENTEGRASYON.md`.
- Nesil yılları, sürüm eşleşmeleri ve paket adları **resmî kataloglarla satır satır doğrulanmamıştır**. Yalnızca 21 paket ve 17 sürüm kaynakla doğrulanmıştır (BMW F10 paketleri, Mercedes W214 Türkiye paketleri/sürümleri, TOGG sürümleri, MINI Countryman Electric ve Hyundai INSTER/IONIQ 5/IONIQ 9 paketleri; kaynak kaydın `source` alanında). Diğer tüm paketler `verified:false` ile işaretlidir ve araç formunda "(doğrulanmamış)" görünür. Pazar bilgisi yalnızca doğrulanmış kayıtlarda doludur.
- Bu katalog "tamamdır" iddiasında değildir; eksikleri yönetim panelinden veya `catalog/*.txt` üzerinden tamamlayın. Doğrulanmamış bir paketi doğruladığınızda kaydı düzenleyip "Doğrulandı" kutusunu işaretleyin.

### Testler
`npm test` (vitest + jsdom): katalog doğrulaması ve tekrar çalıştırma güvenliği; BMW F10, BMW F30 ve Mercedes W214 için gerçek formu adım adım doldurma → kayıt → genel sitede tıklamalı filtrelerle bulma; üst seçim değişince alt seçimlerin temizlenmesi; silme koruması, pasife alma, yeniden adlandırma, içe aktarma. Testler **bellek içi sahte bir Firestore** kullanır; gerçek Firebase'e bağlanmaz, bu yüzden güvenlik kuralları ve indeksler bu testlerle sınanmış değildir.
Testler sırasında bulunup düzeltilen hatalar: sayısal alan (km/fiyat/yıl) silinince kutuda "NaN" görünmesi; form alanlarının her tuş vuruşunda yeniden oluşturulup imlecin kaybolması.

## Vercel'e yayın

`vercel.json` tüm adresleri `index.html`'e yönlendirir; bu olmadan `/admin/giris`, `/satilik-araclar` gibi adreslere doğrudan girince Vercel 404 verir.
Vercel ayarları: Framework **Vite**, Build Command `npm run build`, Output Directory `dist`. Project Settings → Environment Variables bölümüne `.env.example` içindeki tüm `VITE_...` değişkenlerini ekleyin (`VITE_SITE_URL` yayın adresiniz olsun), sonra yeniden dağıtın (Redeploy). Değişkenler derleme anında koda gömüldüğü için sonradan eklenince yeniden derleme gerekir.

### Motor / güç bilgisi
Sürüm kayıtları isteğe bağlı olarak güç (kW, HP, PS), motor hacmi (cc), batarya (kWh), çekiş (FWD/RWD/AWD) ve not taşır (`catalog/*.txt` içinde `VE|ad|yakıt|nesiller|kw=..;hp=..;cc=..;drive=..;note=..` satırı). Araç formunda sürüm seçilince boş motor hacmi ve güç alanları bu değerlerle doldurulur. Marka geneli motor aileleri modele bağlanmadığı için eklenmemiştir (`catalog/rapor-motor-aileleri.txt`).

## Ücretsiz fotoğraf depolama (Cloudinary)

Fotoğraflar varsayılan olarak **Cloudinary** ücretsiz planında tutulur (kredi kartı gerekmez; ayda 25 kredi, örn. 10 GB depolama + 10 GB trafik + 5.000 dönüşüm; görsel başına en çok 10 MB). Yüklemeden önce görseller zaten 1920 px WebP'ye küçültülür, sitede de boyuta uygun ve otomatik biçimle servis edilir (`f_auto,q_auto,w_…`), bu yüzden kota uzun süre yeter.
Güvenlik: Cloudinary API gizli anahtarı tarayıcıya hiç gelmez. Yükleme ve silme izni `api/media-sign.js` ve `api/media-delete.js` (Vercel fonksiyonları) üzerinden verilir; bu fonksiyonlar Firebase oturum belirtecini doğrular ve yalnızca `admin` yetkisi olanlara imza verir. Sunucu yalnızca kendi ürettiği biçimdeki dosya kimliklerini siler.

Kurulum:
1. cloudinary.com'da ücretsiz hesap açın. Dashboard → **API Keys** sayfasından *Cloud name*, *API Key* ve *API Secret* değerlerini alın.
2. Vercel → projeniz → Settings → **Environment Variables**: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` ekleyin (`VITE_FIREBASE_PROJECT_ID` de tanımlı olmalı). Sonra **Redeploy**.
3. İsteğe bağlı: Ekspertiz raporunu PDF olarak yüklemek için Cloudinary → Settings → Security bölümünde PDF teslimine izin verin (ücretsiz planlarda varsayılan olarak kapalıdır). Açmazsanız PDF yerine rapor bağlantısı kullanın.
4. Canlı sitede `/admin` → araç → Fotoğraflar adımından bir fotoğraf yükleyin. **Yerelde (`npm run dev`) yükleme çalışmaz**, çünkü `/api` fonksiyonlarını yalnızca Vercel çalıştırır (yerelde denemek için `npx vercel dev`).
Eski Firebase Storage kayıtları (`provider` alanı olmayanlar) çalışmaya devam eder. Firebase Storage kullanmak isterseniz `VITE_MEDIA_PROVIDER=firebase` yapın. Cloudinary kullanımını Dashboard'dan izleyin; kota dolarsa hesap ay sonuna kadar kısıtlanır, ücretli plana geçmek zorunlu değildir ama yeni yüklemeler duraksar.
