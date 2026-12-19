Katalog kaynak dosyaları (satır tabanlı). `npm run catalog:build` bunları public/catalog-seed.json ve katalog raporuna çevirir.
B|Marka|kategoriler|durum[|kimlik]     durum: derin | kismi | modeller
M|Model[|kategoriler]                   (son B'ye bağlanır; kategori verilmezse markanınkiler)
MM|kategoriler|ad;ad;ad                aynı kategorideki çok sayıda model (kategori boşsa markanınkiler)
G|Kod|başlangıç|bitiş|Kasa              bitiş '-' = üretimde, '?' = bilinmiyor
GG|Ad,baş,bit[,kasa];Ad,baş,bit...      aynı modele çoklu nesil
V|ad;ad|yakıt|nesiller[|v|kaynak]       v = kaynakla doğrulandı; yakıt: B Benzin, D Dizel, H Hibrit, P Plug-in Hibrit, E Elektrik, L LPG; nesiller: virgüllü kodlar veya *
VE|ad;ad|yakıt|nesiller|kw=..;hp=..;ps=..;cc=..;kwh=..;drive=FWD;note=..[|v|kaynak]   özellikli sürüm (mevcut sürümün üzerine özellik ekler)
P|ad;ad|nesiller|baş|bit[|pazar|v|kaynak]   paket; nesiller kodlar, * (tüm nesiller) veya - (model düzeyi, yıl aralığı ile)
Paketler varsayılan olarak doğrulanmamıştır (verified:false); yalnızca 'v' ile ve kaynak belirtilerek doğrulanmış sayılır.
