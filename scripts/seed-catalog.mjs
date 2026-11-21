// Kullanım: npm run catalog:seed
// public/catalog-seed.json içindeki kayıtları Firestore'a ekler. TEKRAR ÇALIŞTIRILABİLİR:
// yalnızca eksik kayıtları oluşturur, mevcut kayıtların (yönetici düzenlemeleri dahil) üzerine yazmaz.
// Gerekli: proje köküne serviceAccountKey.json (Firebase Console > Proje Ayarları > Hizmet Hesapları). Git'e eklemeyin.
import { readFileSync } from 'node:fs'
import admin from 'firebase-admin'

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(readFileSync('./serviceAccountKey.json', 'utf8'))) })
const db = admin.firestore()
const data = JSON.parse(readFileSync('./public/catalog-seed.json', 'utf8'))
const map = [['categories', 'vehicleCategories'], ['brands', 'vehicleBrands'], ['models', 'vehicleModels'], ['generations', 'vehicleGenerations'], ['variants', 'vehicleVariants'], ['packages', 'vehiclePackages']]

let created = 0, skipped = 0
for (const [key, name] of map) {
  const records = data[key]; const col = db.collection(name)
  for (let i = 0; i < records.length; i += 300) {
    const part = records.slice(i, i + 300)
    const existing = await db.getAll(...part.map((r) => col.doc(r.id)), { fieldMask: [] })
    const batch = db.batch(); let n = 0
    part.forEach((r, k) => { if (existing[k].exists) skipped++; else { batch.create(col.doc(r.id), r); n++ } })
    if (n) await batch.commit()
    created += n
  }
  console.log(`${name}: ${records.length} kayıt işlendi`)
}
console.log(`Bitti. Yeni: ${created}, zaten vardı (atlandı): ${skipped}`)
