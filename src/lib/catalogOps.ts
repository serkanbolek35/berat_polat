import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, setDoc, updateDoc, where, writeBatch, type DocumentData } from 'firebase/firestore'
import { db } from './firebase'
import { collections, emptyIdSets, recordId, validateCatalog, vehicleRef, type CatalogFile, type IdSets, type Kind, type ValidationResult } from './catalogIO'

export class ReferencedError extends Error { constructor(m = 'Bu kayıt ilanlarda kullanılıyor.') { super(m) } }

async function chunked<T>(items: T[], n: number, fn: (part: T[]) => Promise<void>) { for (let i = 0; i < items.length; i += n) await fn(items.slice(i, i + n)) }
const col = (k: Kind) => collection(db, collections[k])

export async function createRecord(kind: Kind, data: Record<string, unknown> & { name: string }) {
  const id = recordId(kind, data as Parameters<typeof recordId>[1])
  if (!id || id.endsWith('-') || id.includes('undefined')) throw new Error('Kayıt kimliği üretilemedi; üst öğe seçili mi?')
  const ref = doc(col(kind), id)
  if ((await getDoc(ref)).exists()) throw new Error('Bu kayıt zaten var.')
  await setDoc(ref, { ...data, name: data.name.trim(), isActive: true })
  return id
}

/** Adı değişen kayıt için ilanlardaki okunabilir ad da güncellenir (kimlik değişmez). */
export async function updateRecord(kind: Kind, id: string, patch: Record<string, unknown>, rename?: { from: string; to: string }) {
  await updateDoc(doc(col(kind), id), patch as DocumentData)
  if (rename && rename.from !== rename.to) {
    const snap = await getDocs(query(collection(db, 'vehicles'), where(vehicleRef[kind].id, '==', id)))
    await chunked(snap.docs, 400, async (part) => { const b = writeBatch(db); part.forEach((d) => b.update(d.ref, { [vehicleRef[kind].name]: rename.to })); await b.commit() })
    return snap.size
  }
  return 0
}

export const setActive = (kind: Kind, id: string, isActive: boolean) => updateDoc(doc(col(kind), id), { isActive })

async function anyVehicle(field: string, ids: string[]) {
  let found = false
  await chunked(ids, 30, async (part) => { if (!found && !(await getDocs(query(collection(db, 'vehicles'), where(field, 'in', part), limit(1)))).empty) found = true })
  return found
}
const idsWhere = async (k: Kind, field: string, id: string) => (await getDocs(query(col(k), where(field, '==', id)))).docs.map((d) => d.id)

/** İlanlarda kullanılan kayıt silinmez (ReferencedError); kullanılmıyorsa alt kayıtlarıyla birlikte silinir. */
export async function deleteRecord(kind: Kind, id: string) {
  const targets: { k: Kind; id: string }[] = [{ k: kind, id }]
  const vehicleChecks: [string, string[]][] = [[vehicleRef[kind].id, [id]]]
  if (kind === 'category') {
    if (!(await getDocs(query(collection(db, 'vehicleBrands'), where('categoryIds', 'array-contains', id), limit(1)))).empty) throw new ReferencedError('Bu kategoriye bağlı markalar var; önce markalardan kaldırın veya pasife alın.')
  }
  if (kind === 'brand') {
    for (const [k, f] of [['model', 'brandId'], ['generation', 'brandId'], ['variant', 'brandId'], ['package', 'brandId']] as const) (await idsWhere(k, f, id)).forEach((x) => targets.push({ k, id: x }))
  } else if (kind === 'model') {
    for (const [k, f] of [['generation', 'modelId'], ['variant', 'modelId'], ['package', 'modelId']] as const) (await idsWhere(k, f, id)).forEach((x) => targets.push({ k, id: x }))
  } else if (kind === 'generation') {
    for (const [k, f] of [['variant', 'generationId'], ['package', 'generationId']] as const) (await idsWhere(k, f, id)).forEach((x) => targets.push({ k, id: x }))
  }
  for (const k of ['variant', 'package', 'generation', 'model'] as const) { const ids = targets.filter((t) => t.k === k).map((t) => t.id); if (ids.length && k !== kind) vehicleChecks.push([vehicleRef[k].id, ids]) }
  for (const [field, ids] of vehicleChecks) if (await anyVehicle(field, ids)) throw new ReferencedError()
  await chunked(targets, 400, async (part) => { const b = writeBatch(db); part.forEach((t) => b.delete(doc(col(t.k), t.id))); await b.commit() })
  return targets.length
}

export async function loadExistingIds(): Promise<IdSets> {
  const out = emptyIdSets()
  const map = { categories: 'category', brands: 'brand', models: 'model', generations: 'generation', variants: 'variant', packages: 'package' } as const
  for (const [k, kind] of Object.entries(map)) (await getDocs(col(kind))).docs.forEach((d) => out[k as keyof IdSets].add(d.id))
  return out
}

export async function exportCatalog(): Promise<CatalogFile> {
  const read = async (k: Kind) => (await getDocs(col(k))).docs.map((d) => ({ id: d.id, ...d.data() }) as DocumentData)
  const [categories, brands, models, generations, variants, packages] = await Promise.all((['category', 'brand', 'model', 'generation', 'variant', 'package'] as Kind[]).map(read))
  return { version: 1, categories, brands, models, generations, variants, packages } as unknown as CatalogFile
}

/** Yalnızca eksik kayıtları ekler; mevcut kayıtların üzerine yazmaz. Tekrar çalıştırmak yinelenen kayıt oluşturmaz. */
export async function importCatalog(data: Partial<CatalogFile>, onProgress?: (done: number, total: number) => void): Promise<ValidationResult> {
  const result = validateCatalog(data, await loadExistingIds())
  if (result.errors.length) return result
  const jobs: { k: Kind; r: { id: string } }[] = []
  const pairs = [['categories', 'category'], ['brands', 'brand'], ['models', 'model'], ['generations', 'generation'], ['variants', 'variant'], ['packages', 'package']] as const
  for (const [key, kind] of pairs) (result.create[key] as { id: string }[]).forEach((r) => jobs.push({ k: kind, r }))
  let done = 0
  await chunked(jobs, 400, async (part) => {
    const b = writeBatch(db); part.forEach((j) => b.set(doc(col(j.k), j.r.id), { isActive: true, ...j.r })); await b.commit()
    done += part.length; onProgress?.(done, jobs.length)
  })
  return result
}

export async function loadSeedFile(): Promise<CatalogFile> {
  const res = await fetch('/catalog-seed.json', { cache: 'no-store' })
  if (!res.ok) throw new Error('Başlangıç katalog dosyası bulunamadı.')
  return res.json()
}
