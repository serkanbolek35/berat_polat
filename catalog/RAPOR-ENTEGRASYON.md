# Rapor entegrasyonu (BEP CAR Otomobil Marka-Model-Paket Katalog Raporu, 09.12.2026)

## Eklenenler
- **51 yeni marka** (raporun 95 markalık listesi artık tamamen katalogda; 44'ü zaten vardı). Kuba ve RKS motosiklet markası olarak zaten vardı, "Otomobil" kategorisi eklendi.
- **590 yeni model**: yeni markaların modelleri ve mevcut markalardaki eksik model aileleri.
- **130 yeni nesil / şasi kodu** ve **9 yeni motor/sürüm**: yalnızca üretim yılları bilinen ve rapordaki kodlarla örtüşenler (Mazda 3/6/MX-5/CX-5, Suzuki Swift/Jimny/Vitara, Subaru Impreza/Forester, Lexus IS/GS/LS/RX/NX, Alfa Romeo, Jaguar, Chevrolet, Rolls-Royce, Maserati, Nissan Patrol, Porsche 930/Boxster/Cayman, Renault Twingo/Espace, BMW 8 Serisi, Mercedes CLE ve diğerleri).

## Bilerek eklenmeyenler
- **Paketler:** Rapordaki paket/donanım listeleri marka geneli verilmiştir; hangi model, nesil ve yıla ait oldukları belirtilmemiştir. Rapor da doğrulanmamış paketlerin seçenek olarak eklenmemesini ister. Bu yüzden hiçbiri eklenmedi; adlar `catalog/rapor-paket-adaylari.txt` içinde saklanır. Doğrulanmış model/nesil eşleşmeleri çıkarıldıkça `P|` satırı olarak katalog dosyalarına taşınabilir.
- **Doğrulama gerektiren markaların modelleri:** Forever, I-GO, IKCO, Karea, Luqi, Motolux, Nieve, Ortimobil, Rainwoll, Reeder, Regal Raptor, Relive, Yuki, Zlin Motors, Arora (rapor model adı vermiyor ya da "teyit edilmeli" diyor). Bu markalar eklendi ama modelsizdir: Arora, Forever, I-GO, IKCO, Karea, Luqi, Motolux, Nieve, Ortimobil, Rainwoll, Reeder, Regal Raptor, Relive, Yuki, Zlin Motors. Modelleri yönetim panelinden ekleyebilirsiniz.
- **Mükerrer ve takma adlar:** Egea/Tipo, Symbol/Thalia, SLK/SLC, MINI Hatch, Smart Fortwo, BYD Seagull ve benzeri raporda iki adla geçen modeller mevcut kayıtlarla eşleştirildi, ikinci kez eklenmedi. DS 3 gibi DS modelleri raporun uyarısı doğrultusunda Citroën altına eklenmedi.
- **Kasa kodları:** Raporun kasa/nesil kod listelerinden, üretim yılı kesin bilinmeyenler veya mevcut kayıtlarla çelişenler (örn. Fiat Doblo 356) eklenmedi. Rapor yıl vermediği için yıllar kendi bilgimden girildi ve doğrulanmamıştır.
- **Sürüm (motor) ve paket eşleşmeleri:** Raporda yoktur; yeni modellerde boştur.

## Dikkat
Rapor da "başlangıç kataloğu" olduğunu, her ülke ve yıl için eksiksiz/hatasız garanti edilemeyeceğini ve yalnızca doğrulanmış kayıtların yayımlanması gerektiğini belirtir. Bu eklemeler de aynı şekilde doğrulanmalıdır. Düşük adetli markalardaki model adları raporda "teyit edilmeli" notuyla gelmiştir.

---

# Rapor 2: Arazi / SUV / Pick-up Marka-Model-Kasa-Paket Kataloğu

## Eklenenler
- **13 yeni marka:** DFM, DFSK, Forthing, Foton, GMC, Hongqi, Hummer, Mahindra, Santana, Seres, Skywell, SWM, Voyah. Raporun 72 markasının tamamı artık katalogda (59 marka zaten vardı).
- **118 yeni model**, **22 yeni nesil / şasi kodu**, **7 yeni sürüm**. Nesiller yalnızca üretim yılı bilinenlerdir: Toyota Land Cruiser J70/J80/J90/J120/J150/J300, Jeep Wrangler YJ/TJ, Cherokee XJ/KJ/KK, Grand Cherokee ZJ, Mitsubishi Outlander ve Pajero, Renault Koleos, Audi Q6 e-tron (GF), Lamborghini Urus. Yıllar raporda yoktur, kendi bilgimden girilmiştir ve doğrulanmamıştır.
- Elektrikli modellere "Elektrikli Araçlar", arazi araçlarına "Arazi Araçları", pick-up'lara "Pick-up" kategorisi ayrıca verildi; markalar bu kategorilerde de listelenir.

## Bilerek eklenmeyenler
- **Paketler:** Rapor marka geneli paket adları verir (örn. Jeep için Sport, Longitude, Rubicon); model, nesil ve yıl eşleşmesi yoktur. Eklenmedi; adlar `catalog/rapor-arazi-suv-pickup-paket-adaylari.txt` içinde saklanır.
- **Doğrulanamayan modeller:** Arora (Safari, Freedom, Kaplan; rapor "ürün gamı ülkeye göre değişir" diyor) ve Foton Mars 7/9 ("pazara göre") eklenmedi.
- **Mevcut kayıtların başka adları (tekrar eklenmedi):** Mercedes GLE / ML / GLS / G-Class (katalogda "GLE / ML", "GLS / GL", "G Serisi"), Volvo EC40 (C40), Subaru XV/Crosstrek, Mitsubishi L200/Strada, Land Rover Defender 90/110/130, Velar, Evoque, Jaecoo J7 (Jaecoo 7), Porsche Macan Electric, Renault Scenic E-Tech, Opel Frontera (eski).
- **Sürüm olarak işlenenler:** Urus S, Urus Performante ve Urus SE ayrı model değil, Urus'un sürümüdür; öyle eklendi.
- **Kasa kodları:** Raporun listelerinden yalnızca yılı kesin bilinenler eklendi. Çoğu kod (BMW X, Mercedes SUV, Audi Q, VW, Land Rover, Nissan, Hyundai/Kia, Mazda, Subaru) zaten katalogdaydı. Dahili proje kodları (örn. VW ID.4 "E21") ve yılı bilinmeyenler eklenmedi.

---

# Rapor 3: Elektrikli Otomobil Marka-Model-Paket Raporu (11.12.2026)

## Eklenenler
- **2 yeni marka:** Volta, Microlino (raporun 48 markasının 46'i zaten vardı; Microlino, raporun "Micro" markasıyla karıştırılmaması gerektiği uyarısı doğrultusunda "Micro"dan ayrı bir marka olarak eklendi).
- **158 yeni model**, **7 yeni nesil**, **27 yeni sürüm**, **55 yeni paket**.
- **Kategori kuralı:** Rapor, mikro araçların, golf/yardımcı araçların ve yük araçlarının M1 binek otomobille karıştırılmamasını ister. Bu yüzden mikro/şehir araçları (Arora S4, Karea Fit, Kuba, Yuki, Reeder, Motolux, Volta, Microlino…) yalnızca "Elektrikli Araçlar", golf/yardımcı ve özel amaçlı olanlar (Ortimobil, Zlin Motors, Regal Raptor GOEM) "Özel Amaçlı Araçlar" + "Elektrikli Araçlar", yük araçları (Volta VMP1, Rainwoll Rino E-Truck, Luqi EV600) "Kamyonet" + "Elektrikli Araçlar" kategorisine alındı; "Otomobil" kategorisine **konmadı**.
- **Paketler:** Yalnızca raporda belirli bir modele bağlanan paketler eklendi (marka geneli listeler eklenmedi). Rapordaki ikincil kaynaklı paketler **doğrulanmamış** olarak işaretlidir.

## Ayrıca kontrol edilip doğrulananlar
- **MINI Countryman Electric (Türkiye):** Favoured, Favoured Plus, John Cooper Works tasarım paketleri ve E / SE ALL4 sürümleri (MINI Türkiye e-broşürü ve 2026 fiyat listeleri).
- **Hyundai Türkiye:** INSTER (Dynamic, Advance, Cross Advance), IONIQ 5 (Dynamic Vision Roof, Progressive), IONIQ 9 (Progressive, Calligraphy) (Hyundai Türkiye sayfası ve Aralık 2026 fiyat listesi). Rapor IONIQ 9 için paket adı vermemişti, Calligraphy fiyat listesinden eklendi.
- Doğrulanan kayıtlar `verified:true`, `market:"TR"` ve `source` alanıyla işaretlidir. Katalogda toplam 21 doğrulanmış paket ve 17 doğrulanmış sürüm vardır.

## Bilerek eklenmeyenler
- **Model adı verilmeyen veya teyit edilemeyen:** RKS (rapor: "model adı teyit gerekli", motosiklet/scooter ile karışıyor), Micro (Microlino ile eşleşmesi belirsiz), I-GO (yalnızca gümrük kaydında "J4" geçiyor; rapor tahmin yürütülmemesini ister).
- **Saf BEV olmayanlar:** LEVC TX / The London Taxi menzil uzatıcılı (EREV) olduğu için yalnızca "Otomobil" kategorisine eklendi, "Elektrikli Araçlar"a eklenmedi. BYD Seal U DM-i ve diğer plug-in hibritler rapor uyarısı gereği elektrikli listeye alınmadı.
- **Doğrulanmamış tek tek öğeler:** Honda e:N2, MG4 EV Urban ve "Leapmotor B03X" gibi başka adların takma adı veya belirsiz olanlar atlandı. SEAT, Toyota, Honda ve Leapmotor'daki global modeller raporun "C" (Türkiye satışı teyitsiz) statüsündedir; katalogda model olarak bulunur ama bu, Türkiye'de satışta olduğu anlamına gelmez.
- **Paketler:** Brand-wide listeler (örn. Mercedes AMG Line/AMG, Tesla Premium/Performance) ve opsiyon/özel seri adları (Black Edition, Night Package gibi) modele bağlanmadıkça eklenmedi. Tesla Premium/Performance adları sürüm olarak girildi.
- **Batarya kapasitesi (kWh), menzil ve araç sınıfı (M1/L7e):** Katalogda bu alanlar yoktur. Rapor bunların ayrı alanlarda tutulmasını önerir; ilan formuna eklenmesi ayrı bir iştir.

---

# Rapor 4 ve 5: Motor / güç raporları (15.12.2026)
Kaynak: "Otomobil Marka-Model-Motor-Paket Kataloğu" (bölüm 12) ve "Elektrikli Otomobil Marka-Model-Motor-Paket Raporu" (bölüm 10).

## Eklenenler
- Sürüm kayıtlarına **güç (kW / HP / PS), motor hacmi (cc), batarya (kWh), çekiş (FWD/RWD/AWD) ve not** alanları eklendi. Yönetim panelindeki sürüm formunda düzenlenebilir.
- **78 yeni motor/sürüm** ve **32 yeni nesil** eklendi; ayrıca daha önce var olan **23 sürüme** güç/çekiş bilgisi işlendi (MINI Countryman, TOGG, Polestar 2, Alpine A290, Maserati Folgore, Cupra Tavascan, Rolls-Royce Spectre, Smart #1 BRABUS ve diğerleri). Doğrulanmış kayıtların doğrulama bilgisi korundu. Toplam 101 sürümde güç/hacim/çekiş bilgisi var.
- **Araç formunda otomatik doldurma:** Yönetici bir sürüm seçince, katalogda değeri varsa boş "Motor hacmi" ve "Motor gücü (HP)" alanları doldurulur (kW × 1,3596; PS değeri HP olarak alınır). Yönetici elle girdiği değer yeniden seçimde ezilmez.

## Bilerek eklenmeyenler
- **Marka geneli motor aileleri** (örn. "BMW: B48, B58, N47…", "Hyundai: 1.0/1.2 MPI…"): Hangi model, nesil ve model yılına ait oldukları belirtilmediği için eklenmedi. Raporlar da motor bilgisinin model/yıl ile eşleştirilmeden kullanılmamasını ister. Tablolar `catalog/rapor-motor-aileleri.txt` içinde saklanır; doğrulanmış eşleşmeler çıkarıldıkça `V`/`VE` satırı olarak taşınabilir.
- **Belirsiz eşleşmeler:** Aralık olarak verilenler (örn. Opel Corsa/Mokka Electric 100/115 kW "nesle göre", Citroën ë-C4 100/115 kW, VW ID.4 125–210 kW, Leapmotor T03 70–80 kW, Renault Zoe) hangi nesle ait olduğu belli olmadığı için eklenmedi.
- Tüm yeni sürümler **doğrulanmamıştır**; kaynak alanı raporu gösterir. Mikro araçların (Ami, Topolino, Volta, Kuba, Yuki, Regal Raptor, Arora) güç değerleri üretici sayfalarına dayandığı belirtilen rapor verileridir ve bu araçlar M1 otomobil değildir.
- **Moto kodu, tork, şanzıman:** Raporların önerdiği bu alanlar sürüm kaydında yoktur (yalnızca güç, hacim, batarya, çekiş ve not). Gerekirse sonradan eklenebilir.
