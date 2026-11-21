// Katalog içe/dışa aktarma: Firebase'e bağımlı olmayan saf işlevler (test edilebilir).
import type { Brand, Category, Generation, Model, Pkg, Variant } from '../hooks/useCatalog'
import { slugify } from './format'

export type Kind = 'category' | 'brand' | 'model' | 'generation' | 'variant' | 'package'
export const collections: Record<Kind, string> = { category: 'vehicleCategories', brand: 'vehicleBrands', model: 'vehicleModels', generation: 'vehicleGenerations', variant: 'vehicleVariants', package: 'vehiclePackages' }
/** İlan belgesinde bu katalog düzeyine işaret eden alan ve okunabilir ad alanı. */
export const vehicleRef: Record<Kind, { id: string; name: string }> = {
  category: { id: 'categoryId', name: 'category' }, brand: { id: 'brandId', name: 'brand' }, model: { id: 'modelId', name: 'model' },
  generation: { id: 'generationId', name: 'generation' }, variant: { id: 'variantId', name: 'variant' }, package: { id: 'packageId', name: 'package' },
}

export interface CatalogFile { version?: number; categories: Category[]; brands: Brand[]; models: Model[]; generations: Generation[]; variants: Variant[]; packages: Pkg[] }
type Key = keyof Omit<CatalogFile, 'version'>
const keys: Key[] = ['categories', 'brands', 'models', 'generations', 'variants', 'packages']
export type IdSets = Record<Key, Set<string>>
export const emptyIdSets = (): IdSets => ({ categories: new Set(), brands: new Set(), models: new Set(), generations: new Set(), variants: new Set(), packages: new Set() })

/** Yeni kayıt kimliği: ad ve üst öğeden türetilir, böylece aynı kayıt iki kez oluşmaz. */
export function recordId(kind: Kind, d: { name: string; brandId?: string; modelId?: string; generationId?: string | null }): string {
  const s = slugify(d.name)
  switch (kind) {
    case 'category': case 'brand': return s
    case 'model': return `${d.brandId}-${s}`
    case 'generation': return `${d.modelId}-${s}`
    case 'variant': return `${d.generationId}--${s}`
    case 'package': return `${d.generationId ?? d.modelId}--${s}`
  }
}

export interface ValidationResult { errors: string[]; create: CatalogFile; skipped: Record<Key, number>; total: Record<Key, number> }

export function validateCatalog(data: Partial<CatalogFile>, existing: IdSets): ValidationResult {
  const errors: string[] = []
  const create: CatalogFile = { categories: [], brands: [], models: [], generations: [], variants: [], packages: [] }
  const skipped = Object.fromEntries(keys.map((k) => [k, 0])) as Record<Key, number>
  const total = Object.fromEntries(keys.map((k) => [k, (data[k] ?? []).length])) as Record<Key, number>
  const inFile: IdSets = emptyIdSets()
  keys.forEach((k) => (data[k] ?? []).forEach((r) => r && typeof r.id === 'string' && inFile[k].add(r.id)))
  const has = (k: Key, id?: string | null) => !!id && (inFile[k].has(id) || existing[k].has(id))
  const yr = (v: unknown) => v === null || v === undefined || (typeof v === 'number' && Number.isFinite(v))
  const seen = emptyIdSets()
  const err = (k: Key, r: { id?: string; name?: string }, m: string) => { if (errors.length < 60) errors.push(`${k} / ${r.name ?? r.id ?? '?'}: ${m}`) }

  for (const k of keys) {
    for (const r of (data[k] ?? []) as (Record<string, any>)[]) { // eslint-disable-line @typescript-eslint/no-explicit-any
      if (!r || typeof r.id !== 'string' || !/^[a-z0-9][a-z0-9_-]*$/.test(r.id)) { err(k, r ?? {}, 'geçersiz kimlik (küçük harf, rakam ve tire kullanın)'); continue }
      if (typeof r.name !== 'string' || !r.name.trim()) { err(k, r, 'ad boş'); continue }
      if (seen[k].has(r.id)) { err(k, r, 'dosyada yinelenen kimlik'); continue }
      seen[k].add(r.id)
      let ok = true
      const need = (cond: boolean, m: string) => { if (!cond) { err(k, r, m); ok = false } }
      if (k === 'brands') (r.categoryIds ?? []).forEach((c: string) => need(has('categories', c), `bilinmeyen kategori "${c}"`))
      if (k === 'models') { need(has('brands', r.brandId), `marka "${r.brandId}" bulunamadı`); (r.categoryIds ?? []).forEach((c: string) => need(has('categories', c), `bilinmeyen kategori "${c}"`)) }
      if (k === 'generations') { need(has('models', r.modelId), `model "${r.modelId}" bulunamadı`); need(yr(r.startYear) && yr(r.endYear), 'yıl sayı olmalı'); need(r.startYear == null || r.endYear == null || r.startYear <= r.endYear, 'başlangıç yılı bitişten büyük') }
      if (k === 'variants') { need(has('models', r.modelId), `model "${r.modelId}" bulunamadı`); need(has('generations', r.generationId), `nesil "${r.generationId}" bulunamadı`) }
      if (k === 'packages') {
        need(has('models', r.modelId), `model "${r.modelId}" bulunamadı`); need(!r.generationId || has('generations', r.generationId), `nesil "${r.generationId}" bulunamadı`)
        ;(r.variantIds ?? []).forEach((v: string) => need(has('variants', v), `sürüm "${v}" bulunamadı`)); need(yr(r.startYear) && yr(r.endYear), 'yıl sayı olmalı')
      }
      if (!ok) continue
      if (existing[k].has(r.id)) { skipped[k]++; continue }   // mevcut kayıtların üzerine yazılmaz
      ;(create[k] as unknown[]).push(r)
    }
  }
  return { errors, create, skipped, total }
}

// ---- CSV (tip,id,ad,markaId,modelId,nesilId,kategoriIds,baslangic,bitis,kasa,yakit,pazar,dogrulandi,aktif,surumIds)
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++ } else q = false } else cell += c }
    else if (c === '"') q = true
    else if (c === ',' || c === ';') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some((x) => x.trim())) rows.push(row); row = [] }
    else cell += c
  }
  row.push(cell); if (row.some((x) => x.trim())) rows.push(row)
  return rows
}

export function csvToCatalog(text: string): { data: CatalogFile; errors: string[] } {
  const rows = parseCsv(text.replace(/^\uFEFF/, '')); const errors: string[] = []
  const data: CatalogFile = { version: 1, categories: [], brands: [], models: [], generations: [], variants: [], packages: [] }
  if (!rows.length) return { data, errors: ['CSV boş.'] }
  const head = rows[0].map((h) => h.trim()); const col = (r: string[], n: string) => (r[head.indexOf(n)] ?? '').trim()
  if (!head.includes('tip') || !head.includes('ad')) return { data, errors: ['CSV başlığında "tip" ve "ad" sütunları olmalı.'] }
  const list = (v: string) => v.split('|').map((x) => x.trim()).filter(Boolean)
  const num = (v: string) => (v === '' ? null : Number(v))
  rows.slice(1).forEach((r, i) => {
    const tip = col(r, 'tip').toLocaleLowerCase('tr'); const name = col(r, 'ad'); const markaId = col(r, 'markaId'); const modelId = col(r, 'modelId'); const nesilId = col(r, 'nesilId')
    const isActive = col(r, 'aktif').toLocaleLowerCase('tr') !== 'hayır' && col(r, 'aktif').toLowerCase() !== 'false'
    const base = { name, isActive }
    const id = (k: Kind, d: Parameters<typeof recordId>[1]) => col(r, 'id') || recordId(k, d)
    if (tip === 'kategori') data.categories.push({ id: id('category', { name }), ...base })
    else if (tip === 'marka') data.brands.push({ id: id('brand', { name }), slug: slugify(name), categoryIds: list(col(r, 'kategoriIds')), ...base })
    else if (tip === 'model') data.models.push({ id: id('model', { name, brandId: markaId }), brandId: markaId, categoryIds: list(col(r, 'kategoriIds')), ...base })
    else if (tip === 'nesil') data.generations.push({ id: id('generation', { name, modelId }), brandId: markaId, modelId, bodyType: col(r, 'kasa') || undefined, startYear: num(col(r, 'baslangic')), endYear: num(col(r, 'bitis')), ...base })
    else if (tip === 'surum') data.variants.push({ id: id('variant', { name, generationId: nesilId }), brandId: markaId, modelId, generationId: nesilId, fuelType: col(r, 'yakit') || undefined, ...base })
    else if (tip === 'paket') data.packages.push({ id: id('package', { name, modelId, generationId: nesilId || null }), brandId: markaId, modelId, generationId: nesilId || null, variantIds: list(col(r, 'surumIds')), startYear: num(col(r, 'baslangic')), endYear: num(col(r, 'bitis')), market: col(r, 'pazar') || null, verified: col(r, 'dogrulandi').toLowerCase() === 'evet', ...base })
    else errors.push(`Satır ${i + 2}: bilinmeyen tip "${col(r, 'tip')}"`)
  })
  return { data, errors }
}
