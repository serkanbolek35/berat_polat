// catalog/*.txt kaynak dosyalarını normalleştirilmiş katalog JSON'una ve rapora çevirir.
// Kullanım: npm run catalog:build   → public/catalog-seed.json + catalog/REPORT.md
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const tr = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', İ: 'i' }
export const slugify = (s) => s.replace(/[çğıöşüİ]/g, (c) => tr[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const categoryNames = ['Otomobil', 'SUV', 'Arazi Araçları', 'Pick-up', 'Elektrikli Araçlar', 'Motosiklet', 'Minibüs', 'Midibüs', 'Kamyonet', 'Kamyon', 'Otobüs', 'Çekici', 'Traktör', 'İş Makineleri', 'Karavan', 'Römork', 'Özel Amaçlı Araçlar', 'Diğer Vasıtalar']
const categories = categoryNames.map((name, order) => ({ id: slugify(name), name, order, isActive: true }))
const catIds = new Set(categories.map((c) => c.id))
const fuels = { B: 'Benzin', D: 'Dizel', H: 'Hibrit', P: 'Plug-in Hibrit', E: 'Elektrik', L: 'LPG' }
const statusMap = { derin: 'derin', kismi: 'kismi', modeller: 'yalnizca-model' }
const rank = { 'yalnizca-model': 0, kismi: 1, derin: 2 }

const attrKeys = { kw: 'powerKw', hp: 'powerHp', ps: 'powerPs', cc: 'engineCc', kwh: 'batteryKwh', drive: 'drive', note: 'note' }
function parseAttrs(str = '') {
  const out = {}
  // note= her zaman sonda olmalı ve satırın geri kalanını alır (içinde ';' olabilir)
  const ni = str.indexOf('note=')
  if (ni >= 0) { out.note = str.slice(ni + 5).trim(); str = str.slice(0, ni) }
  for (const part of str.split(';').map((x) => x.trim()).filter(Boolean)) {
    const i = part.indexOf('='); const k = attrKeys[part.slice(0, i).trim()]; const raw = part.slice(i + 1).trim()
    if (!k) { errors.push(`${where()}: bilinmeyen özellik "${part}"`); continue }
    out[k] = ['drive', 'note'].includes(k) ? raw : Number(raw.replace(',', '.'))
    if (typeof out[k] === 'number' && Number.isNaN(out[k])) errors.push(`${where()}: sayı bekleniyordu "${part}"`)
  }
  return out
}
const brands = new Map(), models = new Map(), gens = new Map(), variants = new Map(), packages = new Map()
const warnings = []; const errors = []
let brand = null, brandCats = [], model = null, file = '', line = 0
const where = () => `${file}:${line}`
const year = (v) => (v === '-' || v === '?' || v === '' || v === undefined ? null : Number(v))
const cats = (s, fallback) => { const l = s ? s.split(',').map((x) => x.trim()).filter(Boolean) : fallback; l.forEach((c) => { if (!catIds.has(c)) errors.push(`${where()}: bilinmeyen kategori "${c}"`) }); return l }

function addGen(code, start, end, body) {
  if (!model) return errors.push(`${where()}: nesil için önce model tanımlayın`)
  const id = `${model.id}-${slugify(code)}`
  if (gens.has(id)) return warnings.push(`${where()}: yinelenen nesil atlandı (${model.name} ${code})`)
  const unverified = /^Doğrulanmadı/.test(body ?? '')
  gens.set(id, { id, brandId: brand.id, modelId: model.id, name: code, ...(body && !unverified ? { bodyType: body } : {}), ...(unverified ? { note: body, verified: false } : {}), startYear: year(start), endYear: year(end), isActive: true })
}
const genIds = (spec) => {
  const mine = [...gens.values()].filter((g) => g.modelId === model.id)
  if (spec === '*') return mine
  return spec.split(',').map((c) => c.trim()).map((c) => mine.find((g) => g.name === c) ?? (errors.push(`${where()}: "${model.name}" için "${c}" nesli tanımlı değil`), null)).filter(Boolean)
}

for (const f of readdirSync('catalog').filter((n) => /^\d.*\.txt$/.test(n)).sort()) {
  file = f; line = 0
  for (const raw of readFileSync(`catalog/${f}`, 'utf8').split('\n')) {
    line++; const t = raw.trim(); if (!t || t.startsWith('#')) continue
    const p = t.split('|'); const k = p[0]
    if (k === 'B') {
      const id = p[4] || slugify(p[1]); brandCats = cats(p[2], []); const status = statusMap[p[3]]
      if (!status) errors.push(`${where()}: bilinmeyen durum "${p[3]}"`)
      const ex = brands.get(id)
      if (ex) { ex.categoryIds = [...new Set([...ex.categoryIds, ...brandCats])]; if (rank[status] > rank[ex.catalogStatus]) ex.catalogStatus = status; brand = ex }
      else { brand = { id, name: p[1], slug: id, categoryIds: brandCats, isActive: true, catalogStatus: status }; brands.set(id, brand) }
      model = null
    } else if (k === 'M') {
      if (!brand) { errors.push(`${where()}: marka yok`); continue }
      const id = `${brand.id}-${slugify(p[1])}`
      if (models.has(id)) { model = models.get(id); continue }
      model = { id, brandId: brand.id, name: p[1], categoryIds: cats(p[2], brandCats), isActive: true }; models.set(id, model)
    } else if (k === 'MM') {
      if (!brand) { errors.push(`${where()}: marka yok`); continue }
      for (const name of p[2].split(';').map((x) => x.trim()).filter(Boolean)) {
        const id = `${brand.id}-${slugify(name)}`
        if (models.has(id)) { warnings.push(`${where()}: yinelenen model atlandı (${name})`); model = models.get(id); continue }
        model = { id, brandId: brand.id, name, categoryIds: cats(p[1], brandCats), isActive: true }; models.set(id, model)
      }
    } else if (k === 'G') addGen(p[1], p[2], p[3], p[4])
    else if (k === 'GG') for (const item of p.slice(1).join('|').split(';')) { const [n, s, e, ...b] = item.split(','); addGen(n.trim(), s, e, b.join(',').trim() || undefined) }
    else if (k === 'V') {
      if (!model) { errors.push(`${where()}: model yok`); continue }
      const fuel = fuels[p[2]]; if (!fuel) { errors.push(`${where()}: bilinmeyen yakıt "${p[2]}"`); continue }
      for (const g of genIds(p[3])) for (const name of p[1].split(';')) {
        let id = `${g.id}--${slugify(name)}`
        if (variants.has(id) && name.trim().endsWith('+')) id += '-plus'   // "Pro" ve "Pro+" aynı kimliğe düşmesin
        if (variants.has(id)) { warnings.push(`${where()}: yinelenen sürüm atlandı (${model.name} ${g.name} ${name})`); continue }
        variants.set(id, { id, brandId: brand.id, modelId: model.id, generationId: g.id, name: name.trim(), fuelType: fuel, ...(p[4] === 'v' ? { verified: true, source: (p[5] ?? '').trim() } : {}), isActive: true })
      }
    } else if (k === 'VE') {
      // VE|ad;ad|yakıt|nesiller|kw=..;hp=..;ps=..;cc=..;kwh=..;drive=FWD;note=..|v|kaynak  (mevcut sürüm varsa özellikleri eklenir)
      if (!model) { errors.push(`${where()}: model yok`); continue }
      const fuel = fuels[p[2]]; if (!fuel) { errors.push(`${where()}: bilinmeyen yakıt "${p[2]}"`); continue }
      const attrs = parseAttrs(p[4])
      for (const g of genIds(p[3])) for (const name of p[1].split(';')) {
        const id = `${g.id}--${slugify(name)}`
        const v = variants.get(id) ?? { id, brandId: brand.id, modelId: model.id, generationId: g.id, name: name.trim(), fuelType: fuel, isActive: true }
        Object.assign(v, attrs)
        if (p[5] === 'v') { v.verified = true; v.source = (p[6] ?? '').trim() } else if (p[6] && !v.source) v.source = p[6].trim()
        variants.set(id, v)
      }
    } else if (k === 'P') {
      if (!model) { errors.push(`${where()}: model yok`); continue }
      const targets = p[2] === '-' ? [null] : genIds(p[2])
      for (const g of targets) for (const name of p[1].split(';')) {
        let id = `${g ? g.id : model.id}--${slugify(name)}`
        if (packages.has(id) && name.trim().endsWith('+')) id += '-plus'   // "Pro" ve "Pro+" aynı kimliğe düşmesin
        if (packages.has(id)) { warnings.push(`${where()}: yinelenen paket atlandı (${model.name} ${name})`); continue }
        packages.set(id, { id, brandId: brand.id, modelId: model.id, generationId: g ? g.id : null, name: name.trim(), startYear: year(p[3]), endYear: year(p[4]), market: p[5] || null, verified: p[6] === 'v', ...(p[7] ? { source: p[7].trim() } : {}), isActive: true })
      }
    } else errors.push(`${where()}: bilinmeyen satır türü "${k}"`)
  }
}
if (errors.length) { console.error(`HATA (${errors.length}):\n` + errors.slice(0, 40).join('\n')); process.exit(1) }

const arr = (m) => [...m.values()]
const data = { version: 1, categories, brands: arr(brands), models: arr(models), generations: arr(gens), variants: arr(variants), packages: arr(packages) }
mkdirSync('public', { recursive: true })
writeFileSync('public/catalog-seed.json', JSON.stringify(data))

// ---- Rapor
const count = (m, key, id) => arr(m).filter((x) => x[key] === id).length
const label = { derin: 'Derin', kismi: 'Kısmi', 'yalnizca-model': 'Yalnızca modeller' }
const rows = data.brands.map((b) => `| ${b.name} | ${b.categoryIds.join(', ')} | ${label[b.catalogStatus]} | ${count(models, 'brandId', b.id)} | ${count(gens, 'brandId', b.id)} | ${count(variants, 'brandId', b.id)} | ${count(packages, 'brandId', b.id)} |`)
const noGen = data.brands.filter((b) => !count(gens, 'brandId', b.id)).map((b) => b.name)
const report = `# BEP CAR katalog raporu

Bu rapor \`npm run catalog:build\` ile otomatik üretilir ve yalnızca **gerçekten eklenen** kayıtları sayar.

## Toplam
- Kategori: ${data.categories.length}
- Marka: ${data.brands.length}
- Model: ${data.models.length}
- Nesil / şasi kodu: ${data.generations.length}
- Motor / sürüm: ${data.variants.length}
- Paket / donanım: ${data.packages.length} (kaynakla doğrulanan: ${data.packages.filter((x) => x.verified).length}; geri kalanı **doğrulanmamış** olarak işaretlidir)
- Kaynakla doğrulanan motor/sürüm kaydı: ${data.variants.filter((x) => x.verified).length}
- Güç (kW/HP/PS), motor hacmi veya çekiş bilgisi girilmiş sürüm: ${data.variants.filter((x) => x.powerKw || x.powerHp || x.powerPs || x.engineCc || x.drive).length}

## Veri durumu
- **Derin**: nesil, şasi kodu, üretim yılı, motor sürümleri ve (kısmen) paketler var.
- **Kısmi**: modeller ve ana nesiller var; motor sürümleri ve paketler büyük oranda eksik.
- **Yalnızca modeller**: yalnızca marka ve model adları var; nesil, sürüm ve paket yok.
Nesil aralıkları, sürüm eşleşmeleri ve paket adları resmî kataloglarla satır satır doğrulanmamıştır; yönetim panelinden düzeltilmelidir.
Pazar (market) yalnızca kaynakla doğrulanabilen kayıtlarda doludur (TR); diğerlerinde boştur. Doğrulanan kayıtların kaynağı kaydın "source" alanındadır.

## Nesil verisi hiç olmayan markalar
${noGen.join(', ') || '—'}

## Marka bazında
| Marka | Kategoriler | Durum | Model | Nesil | Sürüm | Paket |
|---|---|---|---:|---:|---:|---:|
${rows.join('\n')}

## Uyarılar (yinelenen kayıtlar atlandı)
${warnings.length ? warnings.map((w) => `- ${w}`).join('\n') : '—'}
`
writeFileSync('catalog/REPORT.md', report)
console.log(`Marka ${data.brands.length} · Model ${data.models.length} · Nesil ${data.generations.length} · Sürüm ${data.variants.length} · Paket ${data.packages.length} · Uyarı ${warnings.length}`)
