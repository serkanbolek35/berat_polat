# BEP CAR katalog raporu

Bu rapor `npm run catalog:build` ile otomatik üretilir ve yalnızca **gerçekten eklenen** kayıtları sayar.

## Toplam
- Kategori: 18
- Marka: 159
- Model: 1528
- Nesil / şasi kodu: 1024
- Motor / sürüm: 1909
- Paket / donanım: 409 (kaynakla doğrulanan: 21; geri kalanı **doğrulanmamış** olarak işaretlidir)
- Kaynakla doğrulanan motor/sürüm kaydı: 17

## Veri durumu
- **Derin**: nesil, şasi kodu, üretim yılı, motor sürümleri ve (kısmen) paketler var.
- **Kısmi**: modeller ve ana nesiller var; motor sürümleri ve paketler büyük oranda eksik.
- **Yalnızca modeller**: yalnızca marka ve model adları var; nesil, sürüm ve paket yok.
Nesil aralıkları, sürüm eşleşmeleri ve paket adları resmî kataloglarla satır satır doğrulanmamıştır; yönetim panelinden düzeltilmelidir.
Pazar (market) yalnızca kaynakla doğrulanabilen kayıtlarda doludur (TR); diğerlerinde boştur. Doğrulanan kayıtların kaynağı kaydın "source" alanındadır.

## Nesil verisi hiç olmayan markalar
Infiniti, Chrysler, Dodge, Cadillac, DS Automobiles, BYD, MG, Chery, OMODA, JAECOO, Geely, Lynk & Co, Genesis, SsangYong / KG Mobility, Isuzu, Fiat Professional, Iveco, MAN, DAF, Scania, Volvo Trucks, BMC, Temsa, Otokar, Karsan, Anadolu Isuzu, Yamaha, Kawasaki, KTM, BMW Motorrad, Ducati, Triumph, Harley-Davidson, Vespa, Piaggio, Aprilia, Bajaj, TVS, CF Moto, Royal Enfield, Benelli, RKS, Mondial, Kuba, New Holland, Massey Ferguson, John Deere, Case IH, Deutz-Fahr, Claas, Başak Traktör, Tümosan, Hattat, JCB, Caterpillar, Komatsu, Volvo Construction Equipment, Bobcat, Abarth, Aion, Anadol, Arora, Aston Martin, Bentley, Buick, Daewoo, Daihatsu, Eagle, Ferrari, Forever, I-GO, IKCO, Karea, Lada, Lancia, Leapmotor, Lincoln, Lotus, Luqi, Marcos, McLaren, Mercury, Micro, Morgan, Motolux, Nieve, Ortimobil, Plymouth, Pontiac, Proton, Rainwoll, Reeder, Regal Raptor, Relive, Rover, Saab, Saipa, Tata, The London Taxi, Tofaş, Vanderhall, XEV, Yuki, Zlin Motors, DFM, DFSK, Forthing, Foton, GMC, Hongqi, Hummer, Mahindra, Santana, Seres, Skywell, SWM, Voyah, Volta, Microlino

## Marka bazında
| Marka | Kategoriler | Durum | Model | Nesil | Sürüm | Paket |
|---|---|---|---:|---:|---:|---:|
| BMW | otomobil, suv, elektrikli-araclar | Derin | 38 | 145 | 723 | 111 |
| Mercedes-Benz | otomobil, suv, elektrikli-araclar, arazi-araclari, minibus, kamyonet, pick-up | Derin | 49 | 123 | 698 | 97 |
| Audi | otomobil, suv, elektrikli-araclar | Derin | 27 | 51 | 249 | 42 |
| Volkswagen | otomobil, suv, elektrikli-araclar, minibus, kamyonet, pick-up | Derin | 33 | 79 | 165 | 76 |
| Renault | otomobil, suv, elektrikli-araclar, kamyonet, minibus | Kısmi | 31 | 55 | 0 | 13 |
| Fiat | otomobil, suv, kamyonet, minibus, elektrikli-araclar | Kısmi | 35 | 28 | 0 | 6 |
| Ford | otomobil, suv, pick-up, kamyonet, minibus | Kısmi | 30 | 33 | 0 | 19 |
| Toyota | otomobil, suv, pick-up, arazi-araclari, kamyonet, minibus, elektrikli-araclar | Kısmi | 30 | 36 | 0 | 4 |
| Honda | otomobil, suv, motosiklet, elektrikli-araclar | Kısmi | 32 | 30 | 0 | 0 |
| Hyundai | otomobil, suv, elektrikli-araclar, kamyonet | Kısmi | 29 | 33 | 0 | 12 |
| Kia | otomobil, suv, elektrikli-araclar | Kısmi | 27 | 29 | 0 | 0 |
| Peugeot | otomobil, suv, elektrikli-araclar, kamyonet, minibus | Kısmi | 36 | 33 | 0 | 7 |
| Citroën | otomobil, suv, kamyonet, minibus, elektrikli-araclar | Kısmi | 26 | 24 | 0 | 1 |
| Opel | otomobil, suv, kamyonet, minibus, arazi-araclari, elektrikli-araclar | Kısmi | 33 | 35 | 0 | 2 |
| Škoda | otomobil, suv, elektrikli-araclar | Kısmi | 15 | 20 | 0 | 0 |
| SEAT | otomobil, suv, elektrikli-araclar | Kısmi | 13 | 18 | 0 | 1 |
| CUPRA | otomobil, suv, elektrikli-araclar | Kısmi | 7 | 4 | 2 | 3 |
| Dacia | otomobil, suv, elektrikli-araclar, kamyonet | Kısmi | 10 | 16 | 0 | 0 |
| Nissan | otomobil, suv, pick-up, elektrikli-araclar | Kısmi | 20 | 28 | 0 | 0 |
| Volvo | otomobil, suv, elektrikli-araclar | Kısmi | 30 | 28 | 0 | 0 |
| Mazda | otomobil, suv | Kısmi | 24 | 13 | 0 | 0 |
| Mitsubishi | otomobil, suv, pick-up, arazi-araclari | Yalnızca modeller | 14 | 6 | 0 | 0 |
| Suzuki | otomobil, suv, arazi-araclari, motosiklet | Kısmi | 19 | 8 | 0 | 0 |
| Subaru | otomobil, suv | Kısmi | 11 | 11 | 0 | 0 |
| Lexus | otomobil, suv | Kısmi | 15 | 18 | 0 | 0 |
| Infiniti | otomobil, suv | Yalnızca modeller | 13 | 0 | 0 | 0 |
| Porsche | otomobil, suv, elektrikli-araclar | Kısmi | 20 | 23 | 30 | 0 |
| Jaguar | otomobil, suv | Kısmi | 11 | 9 | 0 | 0 |
| Land Rover | suv, arazi-araclari | Kısmi | 8 | 17 | 0 | 0 |
| MINI | otomobil, suv, elektrikli-araclar | Kısmi | 10 | 10 | 2 | 3 |
| Alfa Romeo | otomobil, suv | Kısmi | 20 | 8 | 0 | 0 |
| Jeep | suv, arazi-araclari, pick-up | Kısmi | 10 | 18 | 0 | 0 |
| Chrysler | otomobil, suv | Yalnızca modeller | 11 | 0 | 0 | 0 |
| Dodge | otomobil, suv, pick-up | Yalnızca modeller | 10 | 0 | 0 | 0 |
| Chevrolet | otomobil, suv, pick-up, arazi-araclari | Kısmi | 24 | 10 | 0 | 0 |
| Cadillac | otomobil, suv | Yalnızca modeller | 15 | 0 | 0 | 0 |
| DS Automobiles | otomobil, suv | Yalnızca modeller | 7 | 0 | 0 | 0 |
| Tesla | otomobil, suv, elektrikli-araclar, pick-up | Kısmi | 6 | 6 | 17 | 0 |
| BYD | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 13 | 0 | 0 | 2 |
| MG | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 19 | 0 | 0 | 0 |
| Chery | otomobil, suv | Yalnızca modeller | 13 | 0 | 0 | 0 |
| OMODA | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 3 | 0 | 0 | 0 |
| JAECOO | suv | Yalnızca modeller | 3 | 0 | 0 | 0 |
| TOGG | otomobil, suv, elektrikli-araclar | Kısmi | 2 | 2 | 9 | 0 |
| Smart | otomobil, elektrikli-araclar, suv | Kısmi | 5 | 1 | 1 | 4 |
| Geely | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Lynk & Co | otomobil, suv | Yalnızca modeller | 7 | 0 | 0 | 0 |
| Genesis | otomobil, suv | Yalnızca modeller | 5 | 0 | 0 | 0 |
| SsangYong / KG Mobility | suv, pick-up, otomobil | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Isuzu | pick-up, suv, kamyonet, kamyon, arazi-araclari | Yalnızca modeller | 5 | 0 | 0 | 0 |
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
| RKS | motosiklet, otomobil | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Mondial | motosiklet | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Kuba | motosiklet, otomobil, elektrikli-araclar | Yalnızca modeller | 5 | 0 | 0 | 0 |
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
| Abarth | otomobil, elektrikli-araclar | Yalnızca modeller | 9 | 0 | 0 | 4 |
| Aion | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 10 | 0 | 0 | 0 |
| Alpine | otomobil, elektrikli-araclar | Kısmi | 5 | 1 | 2 | 0 |
| Anadol | otomobil | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Arora | otomobil, elektrikli-araclar | Yalnızca modeller | 1 | 0 | 0 | 0 |
| Aston Martin | otomobil, suv | Yalnızca modeller | 13 | 0 | 0 | 0 |
| Bentley | otomobil, suv | Yalnızca modeller | 9 | 0 | 0 | 0 |
| Buick | otomobil, suv | Yalnızca modeller | 11 | 0 | 0 | 0 |
| Daewoo | otomobil, suv | Yalnızca modeller | 12 | 0 | 0 | 0 |
| Daihatsu | otomobil, suv, kamyonet, arazi-araclari | Yalnızca modeller | 15 | 0 | 0 | 0 |
| Eagle | otomobil | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Ferrari | otomobil, suv | Yalnızca modeller | 18 | 0 | 0 | 0 |
| Forever | otomobil, elektrikli-araclar, kamyonet | Yalnızca modeller | 3 | 0 | 0 | 0 |
| I-GO | otomobil | Yalnızca modeller | 0 | 0 | 0 | 0 |
| IKCO | otomobil | Yalnızca modeller | 0 | 0 | 0 | 0 |
| Karea | otomobil, elektrikli-araclar | Yalnızca modeller | 1 | 0 | 0 | 0 |
| Lada | otomobil, suv, arazi-araclari | Yalnızca modeller | 13 | 0 | 0 | 0 |
| Lamborghini | otomobil, suv | Yalnızca modeller | 13 | 1 | 4 | 0 |
| Lancia | otomobil | Yalnızca modeller | 13 | 0 | 0 | 0 |
| Leapmotor | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 9 | 0 | 0 | 0 |
| Lincoln | otomobil, suv | Yalnızca modeller | 12 | 0 | 0 | 0 |
| Lotus | otomobil, suv | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Luqi | otomobil, elektrikli-araclar, kamyonet | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Marcos | otomobil | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Maserati | otomobil, suv, elektrikli-araclar | Kısmi | 11 | 5 | 3 | 0 |
| McLaren | otomobil | Yalnızca modeller | 13 | 0 | 0 | 0 |
| Mercury | otomobil, suv | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Micro | otomobil | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Morgan | otomobil | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Motolux | otomobil, elektrikli-araclar | Yalnızca modeller | 1 | 0 | 0 | 0 |
| Nieve | otomobil, elektrikli-araclar | Yalnızca modeller | 2 | 0 | 0 | 0 |
| Ortimobil | otomobil, ozel-amacli-araclar, elektrikli-araclar | Yalnızca modeller | 16 | 0 | 0 | 0 |
| Plymouth | otomobil | Yalnızca modeller | 7 | 0 | 0 | 0 |
| Polestar | otomobil, suv, elektrikli-araclar | Kısmi | 6 | 1 | 3 | 1 |
| Pontiac | otomobil | Yalnızca modeller | 9 | 0 | 0 | 0 |
| Proton | otomobil, suv | Yalnızca modeller | 9 | 0 | 0 | 0 |
| Rainwoll | otomobil, elektrikli-araclar, kamyonet | Yalnızca modeller | 3 | 0 | 0 | 1 |
| Reeder | otomobil, elektrikli-araclar | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Regal Raptor | otomobil, elektrikli-araclar, ozel-amacli-araclar | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Relive | otomobil, elektrikli-araclar | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Rover | otomobil | Yalnızca modeller | 11 | 0 | 0 | 0 |
| Saab | otomobil, suv | Yalnızca modeller | 8 | 0 | 0 | 0 |
| Saipa | otomobil | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Rolls-Royce | otomobil, suv, elektrikli-araclar | Kısmi | 9 | 8 | 1 | 0 |
| Tata | otomobil, suv, pick-up | Yalnızca modeller | 17 | 0 | 0 | 0 |
| The London Taxi | otomobil | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Tofaş | otomobil | Yalnızca modeller | 6 | 0 | 0 | 0 |
| Vanderhall | otomobil | Yalnızca modeller | 4 | 0 | 0 | 0 |
| XEV | otomobil, elektrikli-araclar | Yalnızca modeller | 2 | 0 | 0 | 0 |
| Yuki | otomobil, elektrikli-araclar | Yalnızca modeller | 2 | 0 | 0 | 0 |
| Zlin Motors | otomobil, ozel-amacli-araclar, elektrikli-araclar | Yalnızca modeller | 19 | 0 | 0 | 0 |
| DFM | suv | Yalnızca modeller | 1 | 0 | 0 | 0 |
| DFSK | suv, minibus | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Forthing | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Foton | suv, pick-up | Yalnızca modeller | 2 | 0 | 0 | 0 |
| GMC | suv, pick-up, elektrikli-araclar | Yalnızca modeller | 5 | 0 | 0 | 0 |
| Hongqi | suv, elektrikli-araclar | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Hummer | suv, arazi-araclari, elektrikli-araclar | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Mahindra | suv, arazi-araclari, elektrikli-araclar | Yalnızca modeller | 7 | 0 | 0 | 0 |
| Santana | suv, arazi-araclari | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Seres | suv, elektrikli-araclar | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Skywell | suv, elektrikli-araclar | Yalnızca modeller | 2 | 0 | 0 | 0 |
| SWM | suv | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Voyah | otomobil, suv, elektrikli-araclar | Yalnızca modeller | 3 | 0 | 0 | 0 |
| Volta | elektrikli-araclar, kamyonet | Yalnızca modeller | 4 | 0 | 0 | 0 |
| Microlino | elektrikli-araclar | Yalnızca modeller | 3 | 0 | 0 | 0 |

## Uyarılar (yinelenen kayıtlar atlandı)
- 02-mercedes.txt:5: yinelenen sürüm atlandı (A Serisi W168 A 170 CDI)
- 02-mercedes.txt:65: yinelenen paket atlandı (E Serisi Exclusive)
- 04-volkswagen.txt:7: yinelenen sürüm atlandı (Polo 6R 1.2 TDI)
- 04-volkswagen.txt:7: yinelenen sürüm atlandı (Polo 6R 1.4 TDI)
- 04-volkswagen.txt:7: yinelenen sürüm atlandı (Polo 6R 1.6 TDI)
