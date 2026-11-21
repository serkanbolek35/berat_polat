# BEP CAR katalog raporu

Bu rapor `npm run catalog:build` ile otomatik üretilir ve yalnızca **gerçekten eklenen** kayıtları sayar.

## Toplam
- Kategori: 18
- Marka: 93
- Model: 662
- Nesil / şasi kodu: 865
- Motor / sürüm: 1866
- Paket / donanım: 354 (kaynakla doğrulanan: 11; geri kalanı **doğrulanmamış** olarak işaretlidir)
- Kaynakla doğrulanan motor/sürüm kaydı: 15

## Veri durumu
- **Derin**: nesil, şasi kodu, üretim yılı, motor sürümleri ve (kısmen) paketler var.
- **Kısmi**: modeller ve ana nesiller var; motor sürümleri ve paketler büyük oranda eksik.
- **Yalnızca modeller**: yalnızca marka ve model adları var; nesil, sürüm ve paket yok.
Nesil aralıkları, sürüm eşleşmeleri ve paket adları resmî kataloglarla satır satır doğrulanmamıştır; yönetim panelinden düzeltilmelidir.
Pazar (market) yalnızca kaynakla doğrulanabilen kayıtlarda doludur (TR); diğerlerinde boştur. Doğrulanan kayıtların kaynağı kaydın "source" alanındadır.

## Nesil verisi hiç olmayan markalar
Mazda, Mitsubishi, Suzuki, Subaru, Lexus, Infiniti, Jaguar, Alfa Romeo, Chrysler, Dodge, Chevrolet, Cadillac, DS Automobiles, BYD, MG, Chery, OMODA, JAECOO, Smart, Geely, Lynk & Co, Genesis, SsangYong / KG Mobility, Isuzu, Fiat Professional, Iveco, MAN, DAF, Scania, Volvo Trucks, BMC, Temsa, Otokar, Karsan, Anadolu Isuzu, Yamaha, Kawasaki, KTM, BMW Motorrad, Ducati, Triumph, Harley-Davidson, Vespa, Piaggio, Aprilia, Bajaj, TVS, CF Moto, Royal Enfield, Benelli, RKS, Mondial, Kuba, New Holland, Massey Ferguson, John Deere, Case IH, Deutz-Fahr, Claas, Başak Traktör, Tümosan, Hattat, JCB, Caterpillar, Komatsu, Volvo Construction Equipment, Bobcat

## Marka bazında
| Marka | Kategoriler | Durum | Model | Nesil | Sürüm | Paket |
|---|---|---|---:|---:|---:|---:|
| BMW | otomobil, suv, elektrikli-araclar | Derin | 35 | 139 | 713 | 107 |
| Mercedes-Benz | otomobil, suv, elektrikli-araclar, arazi-araclari, minibus, kamyonet, pick-up | Derin | 37 | 120 | 698 | 91 |
| Audi | otomobil, suv, elektrikli-araclar | Derin | 18 | 42 | 244 | 42 |
| Volkswagen | otomobil, suv, elektrikli-araclar, minibus, kamyonet, pick-up | Derin | 24 | 76 | 165 | 72 |
| Renault | otomobil, suv, elektrikli-araclar, kamyonet, minibus | Kısmi | 16 | 42 | 0 | 12 |
| Fiat | otomobil, suv, kamyonet, minibus | Kısmi | 15 | 28 | 0 | 4 |
| Ford | otomobil, suv, pick-up, kamyonet, minibus | Kısmi | 14 | 33 | 0 | 19 |
| Toyota | otomobil, suv, pick-up, arazi-araclari, kamyonet, minibus | Kısmi | 11 | 28 | 0 | 4 |
| Honda | otomobil, suv, motosiklet | Kısmi | 17 | 30 | 0 | 0 |
| Hyundai | otomobil, suv, elektrikli-araclar, kamyonet | Kısmi | 12 | 33 | 0 | 3 |
| Kia | otomobil, suv, elektrikli-araclar | Kısmi | 13 | 29 | 0 | 0 |
| Peugeot | otomobil, suv, elektrikli-araclar, kamyonet, minibus | Kısmi | 21 | 33 | 0 | 0 |
| Citroën | otomobil, suv, kamyonet, minibus | Kısmi | 13 | 24 | 0 | 0 |
| Opel | otomobil, suv, kamyonet, minibus | Kısmi | 12 | 35 | 0 | 0 |
| Škoda | otomobil, suv, elektrikli-araclar | Kısmi | 10 | 20 | 0 | 0 |
| SEAT | otomobil, suv | Kısmi | 8 | 17 | 0 | 0 |
| CUPRA | otomobil, suv, elektrikli-araclar | Kısmi | 4 | 4 | 0 | 0 |
| Dacia | otomobil, suv, elektrikli-araclar, kamyonet | Kısmi | 9 | 16 | 0 | 0 |
| Nissan | otomobil, suv, pick-up, elektrikli-araclar | Kısmi | 10 | 25 | 0 | 0 |
| Volvo | otomobil, suv, elektrikli-araclar | Kısmi | 16 | 28 | 0 | 0 |
| Mazda | otomobil, suv | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Mitsubishi | otomobil, suv, pick-up | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Suzuki | otomobil, suv, arazi-araclari, motosiklet | Yalnızca modeller | 14 | 0 | 0 | 0 |
| Subaru | otomobil, suv | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Lexus | otomobil, suv | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Infiniti | otomobil, suv | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Porsche | otomobil, suv, elektrikli-araclar | Kısmi | 7 | 17 | 24 | 0 |
| Jaguar | otomobil, suv | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Land Rover | suv, arazi-araclari | Kısmi | 8 | 17 | 0 | 0 |
| MINI | otomobil, suv, elektrikli-araclar | Kısmi | 3 | 9 | 0 | 0 |
| Alfa Romeo | otomobil, suv | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Jeep | suv, arazi-araclari, pick-up | Kısmi | 7 | 12 | 0 | 0 |
| Chrysler | otomobil | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Dodge | otomobil, suv, pick-up | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Chevrolet | otomobil, suv, pick-up | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Cadillac | otomobil, suv | Yalnızca modeller | 4 | 0 | 0 | 0 |
| DS Automobiles | otomobil, suv | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Tesla | otomobil, suv, elektrikli-araclar, pick-up | Kısmi | 5 | 6 | 13 | 0 |
| BYD | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 7 | 0 | 0 | 0 |
| MG | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 7 | 0 | 0 | 0 |
| Chery | otomobil, suv | Yalnızca modeller | 4 | 0 | 0 | 0 |
| OMODA | otomobil, suv | Yalnızca modeller | 2 | 0 | 0 | 0 |
| JAECOO | suv | Yalnızca modeller | 2 | 0 | 0 | 0 |
| TOGG | otomobil, suv, elektrikli-araclar | Kısmi | 2 | 2 | 9 | 0 |
| Smart | otomobil, elektrikli-araclar | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Geely | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Lynk & Co | otomobil, suv | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Genesis | otomobil, suv | Yalnızca modeller | 5 | 0 | 0 | 0 |
| SsangYong / KG Mobility | suv, pick-up, otomobil | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Isuzu | pick-up, suv, kamyonet, kamyon | Yalnızca modeller | 2 | 0 | 0 | 0 |
| Fiat Professional | kamyonet, minibus | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Iveco | kamyonet, kamyon, minibus, otobus, cekici | Yalnızca modeller | 6 | 0 | 0 | 0 |
| MAN | kamyon, cekici, otobus | Yalnızca modeller | 5 | 0 | 0 | 0 |
| DAF | kamyon, cekici | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Scania | kamyon, cekici, otobus | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Volvo Trucks | kamyon, cekici | Yalnızca modeller | 4 | 0 | 0 | 0 |
| BMC | kamyon, cekici, otobus, midibus, kamyonet | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Temsa | otobus, midibus, minibus | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Otokar | otobus, midibus, kamyon | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Karsan | otobus, midibus, minibus | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Anadolu Isuzu | kamyon, otobus, midibus, kamyonet | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Yamaha | motosiklet | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Kawasaki | motosiklet | Yalnızca modeller | 6 | 0 | 0 | 0 |
| KTM | motosiklet | Yalnızca modeller | 5 | 0 | 0 | 0 |
| BMW Motorrad | motosiklet | Yalnızca modeller | 7 | 0 | 0 | 0 |
| Ducati | motosiklet | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Triumph | motosiklet | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Harley-Davidson | motosiklet | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Vespa | motosiklet | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Piaggio | motosiklet | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Aprilia | motosiklet | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Bajaj | motosiklet | Yalnızca modeller | 3 | 0 | 0 | 0 |
| TVS | motosiklet | Yalnızca modeller | 3 | 0 | 0 | 0 |
| CF Moto | motosiklet | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Royal Enfield | motosiklet | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Benelli | motosiklet | Yalnızca modeller | 4 | 0 | 0 | 0 |
| RKS | motosiklet | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Mondial | motosiklet | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Kuba | motosiklet | Yalnızca modeller | 3 | 0 | 0 | 0 |
| New Holland | traktor, is-makineleri | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Massey Ferguson | traktor | Yalnızca modeller | 5 | 0 | 0 | 0 |
| John Deere | traktor, is-makineleri | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Case IH | traktor | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Deutz-Fahr | traktor | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Claas | traktor | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Başak Traktör | traktor | Yalnızca modeller | 2 | 0 | 0 | 0 |
| Tümosan | traktor | Yalnızca modeller | 2 | 0 | 0 | 0 |
| Hattat | traktor | Yalnızca modeller | 1 | 0 | 0 | 0 |
| JCB | is-makineleri | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Caterpillar | is-makineleri | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Komatsu | is-makineleri | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Volvo Construction Equipment | is-makineleri | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Bobcat | is-makineleri | Yalnızca modeller | 3 | 0 | 0 | 0 |

## Uyarılar (yinelenen kayıtlar atlandı)
- 02-mercedes.txt:5: yinelenen sürüm atlandı (A Serisi W168 A 170 CDI)
- 02-mercedes.txt:65: yinelenen paket atlandı (E Serisi Exclusive)
- 04-volkswagen.txt:7: yinelenen sürüm atlandı (Polo 6R 1.2 TDI)
- 04-volkswagen.txt:7: yinelenen sürüm atlandı (Polo 6R 1.4 TDI)
- 04-volkswagen.txt:7: yinelenen sürüm atlandı (Polo 6R 1.6 TDI)
