// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, within, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import seed from '../public/catalog-seed.json'

// ---- Bellek içi Firestore (gerçek sorgu davranışlarını taklit eder: eşitlik/in/array-contains, orderBy alanı olmayan belgeleri dışlar)
const h = vi.hoisted(() => {
  const store: Record<string, Map<string, any>> = {}
  const listeners = new Set<() => void>()
  const DEL = Symbol('del'); let auto = 0
  const ts = () => ({ __ts: true, toDate: () => new Date(), toMillis: () => Date.now() })
  const col = (n: string) => (store[n] ??= new Map())
  const apply = (name: string, id: string, data: any, merge: boolean) => {
    const cur = merge ? { ...(col(name).get(id) ?? {}) } : {}
    for (const [k, v] of Object.entries(data)) { if (v === DEL) delete cur[k]; else cur[k] = v }
    col(name).set(id, cur); listeners.forEach((f) => f())
  }
  const run = (q: any) => {
    let docs = [...col(q.name).entries()].map(([id, d]) => ({ id, d }))
    for (const c of q.cs) {
      if (c.t === 'where') docs = docs.filter(({ d }) => c.op === '==' ? d[c.f] === c.v : c.op === 'in' ? c.v.includes(d[c.f]) : c.op === 'array-contains' ? (d[c.f] ?? []).includes(c.v) : true)
      if (c.t === 'order') docs = docs.filter(({ d }) => d[c.f] !== undefined)
    }
    const lim = q.cs.find((c: any) => c.t === 'limit'); if (lim) docs = docs.slice(0, lim.n)
    return { docs: docs.map(({ id, d }) => ({ id, data: () => d, ref: { kind: 'doc', col: q.name, id } })), get size() { return docs.length }, get empty() { return docs.length === 0 } }
  }
  const docSnap = (r: any) => { const d = col(r.col).get(r.id); return { exists: () => !!d, id: r.id, data: () => d } }
  return { store, listeners, DEL, ts, col, apply, run, docSnap, next: () => `auto${++auto}` }
})

vi.mock('./lib/firebase', () => ({ db: {}, auth: {}, storage: {} }))
vi.mock('firebase/storage', () => ({ ref: () => ({}), uploadBytesResumable: () => ({}), getDownloadURL: async () => '', deleteObject: async () => {} }))
vi.mock('firebase/firestore', () => ({
  collection: (_d: any, name: string) => ({ kind: 'col', name }),
  doc: (a: any, ...p: any[]) => (a.kind === 'col' ? { kind: 'doc', col: a.name, id: p[0] ?? h.next() } : { kind: 'doc', col: p[0], id: p[1] }),
  where: (f: string, op: string, v: any) => ({ t: 'where', f, op, v }), orderBy: (f: string) => ({ t: 'order', f }), limit: (n: number) => ({ t: 'limit', n }),
  query: (c: any, ...cs: any[]) => ({ kind: 'query', name: c.name, cs }),
  onSnapshot: (t: any, cb: any) => {
    const emit = () => cb(t.kind === 'doc' ? h.docSnap(t) : h.run(t.kind === 'col' ? { name: t.name, cs: [] } : t))
    h.listeners.add(emit); emit(); return () => h.listeners.delete(emit)
  },
  getDoc: async (r: any) => h.docSnap(r), getDocs: async (q: any) => h.run(q.kind === 'col' ? { name: q.name, cs: [] } : q),
  setDoc: async (r: any, data: any, o?: any) => h.apply(r.col, r.id, data, !!o?.merge), updateDoc: async (r: any, p: any) => h.apply(r.col, r.id, p, true),
  deleteDoc: async (r: any) => { h.col(r.col).delete(r.id); h.listeners.forEach((f) => f()) },
  runTransaction: async (_d: any, fn: any) => fn({ get: async (r: any) => h.docSnap(r), set: (r: any, d: any, o?: any) => h.apply(r.col, r.id, d, !!o?.merge) }),
  writeBatch: () => { const ops: any[] = []; return { set: (r: any, d: any) => ops.push(() => h.apply(r.col, r.id, d, false)), update: (r: any, d: any) => ops.push(() => h.apply(r.col, r.id, d, true)), delete: (r: any) => ops.push(() => h.col(r.col).delete(r.id)), commit: async () => ops.forEach((f) => f()) } },
  serverTimestamp: () => h.ts(), deleteField: () => h.DEL, Timestamp: { fromDate: (d: Date) => ({ toDate: () => d, toMillis: () => d.getTime() }) },
  arrayUnion: (...x: any[]) => x, arrayRemove: (...x: any[]) => x,
}))

import VehicleForm from './admin/VehicleForm'
import Listing from './pages/Listing'
import { csvToCatalog, validateCatalog, emptyIdSets } from './lib/catalogIO'
import { deriveVehicleCatalogFields, packagesFor, variantsFor } from './lib/catalogRefs'
import type { CatalogData } from './hooks/useCatalog'

const data = seed as any
const map: Record<string, string> = { categories: 'vehicleCategories', brands: 'vehicleBrands', models: 'vehicleModels', generations: 'vehicleGenerations', variants: 'vehicleVariants', packages: 'vehiclePackages' }
function loadSeed() { Object.keys(h.store).forEach((k) => delete h.store[k]); for (const [k, c] of Object.entries(map)) for (const r of data[k]) h.col(c).set(r.id, { ...r }) }

beforeAll(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as any
  Element.prototype.scrollIntoView = () => {}; window.scrollTo = (() => {}) as any
})
beforeEach(loadSeed); afterEach(cleanup)
const u = () => userEvent.setup()

describe('katalog verisi', () => {
  it('doğrulamadan geçer, hiyerarşi tutarlıdır', () => {
    const r = validateCatalog(data, emptyIdSets())
    expect(r.errors).toEqual([])
    expect(r.create.packages.length).toBe(data.packages.length)
  })
  it('seed tekrar çalıştırılınca yinelenen kayıt oluşturmaz (idempotent)', () => {
    const ex = emptyIdSets(); for (const k of Object.keys(map)) data[k].forEach((x: any) => (ex as any)[k].add(x.id))
    const r = validateCatalog(data, ex)
    expect(r.errors).toEqual([]); expect(Object.values(r.create).flat().length).toBe(0)
    expect(r.skipped.models).toBe(data.models.length)
  })
  it('bozuk kayıtlar (yetim üst öğe, yinelenen kimlik) reddedilir', () => {
    const bad = { categories: [], brands: [{ id: 'x', name: 'X', categoryIds: ['yok'] }, { id: 'x', name: 'X2' }], models: [{ id: 'x-m', name: 'M', brandId: 'olmayan' }], generations: [{ id: 'g', name: 'G', modelId: 'x-m', startYear: 2020, endYear: 2010 }], variants: [], packages: [] }
    const r = validateCatalog(bad as any, emptyIdSets())
    expect(r.errors.join('\n')).toMatch(/bilinmeyen kategori/); expect(r.errors.join('\n')).toMatch(/yinelenen kimlik/); expect(r.errors.join('\n')).toMatch(/bulunamadı/); expect(r.errors.join('\n')).toMatch(/başlangıç yılı/)
  })
  it('CSV içe aktarma geçerli kayıt üretir', () => {
    const { data: d, errors } = csvToCatalog('tip,id,ad,markaId,modelId,nesilId,kategoriIds\nmarka,,Yeni Marka,,,,otomobil|suv\nmodel,,Yeni Model,yeni-marka,,,\n')
    expect(errors).toEqual([]); expect(d.brands[0].id).toBe('yeni-marka'); expect(d.models[0].id).toBe('yeni-marka-yeni-model')
    expect(validateCatalog(d, (() => { const e = emptyIdSets(); data.categories.forEach((c: any) => e.categories.add(c.id)); return e })()).errors).toEqual([])
  })
  it('F10 / F30 / W214: nesil, sürüm ve paket uyumluluğu', () => {
    const c = { categories: data.categories, brands: data.brands, models: data.models, generations: data.generations, variants: data.variants, packages: data.packages } as CatalogData
    const gen = (id: string) => c.generations.find((g) => g.id === id)!
    const f10 = gen('bmw-5-serisi-f10'), f30 = gen('bmw-3-serisi-f30'), w214 = gen('mercedes-benz-e-serisi-w214')
    expect(variantsFor(c.variants, f10.id).map((v) => v.name)).toContain('520d')
    expect(variantsFor(c.variants, f10.id).map((v) => v.name)).not.toContain('320d')       // başka modelin sürümü gelmez
    expect(variantsFor(c.variants, f30.id).map((v) => v.name)).toContain('320d')
    expect(packagesFor(c.packages, 'bmw-5-serisi', f10).map((p) => p.name)).toEqual(expect.arrayContaining(['M Sport', 'Luxury Line', 'Comfort']))
    expect(packagesFor(c.packages, 'bmw-5-serisi', gen('bmw-5-serisi-g30')).map((p) => p.name)).not.toContain('Comfort')   // F10'a özgü paket G30'a atanmaz
    expect(packagesFor(c.packages, 'mercedes-benz-e-serisi', w214).map((p) => p.name)).toEqual(expect.arrayContaining(['Edition 1 AMG', 'Edition 1 Exclusive']))
    const d = deriveVehicleCatalogFields({ categoryId: 'otomobil', brandId: 'bmw', modelId: 'bmw-5-serisi', generationId: f30.id }, c)
    expect(d.errors.join()).toMatch(/Nesil, seçili modele ait değil/)    // tutarsız seçim yakalanır
  })
})

/** Formda adımları gerçekten gezerek bir ilan oluşturur. */
async function createVehicle(o: { brand: string; model: string; gen: RegExp; variant: string; pkg: string | RegExp; fuel: string; title: string }) {
  const user = u()
  render(<MemoryRouter initialEntries={['/admin/araclar/yeni']}><Routes><Route path="/admin/araclar/yeni" element={<VehicleForm />} /><Route path="/admin/araclar/:id" element={<VehicleForm />} /></Routes></MemoryRouter>)
  const pick = async (label: RegExp, option: string | RegExp) => {
    await user.click(await screen.findByRole('button', { name: label }))
    const lb = await screen.findByRole('listbox'); await user.click(within(lb).getByRole('option', { name: option }))
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
  }
  await pick(/^Kategori/, 'Otomobil'); await pick(/^Marka/, o.brand)
  await waitFor(() => expect((screen.getByRole('button', { name: /^Model/ }) as HTMLButtonElement).disabled).toBe(false))
  await pick(/^Model/, o.model); await pick(/^Nesil/, o.gen); await pick(/^Motor/, o.variant); await pick(/^Paket/, o.pkg)
  await user.click(screen.getByRole('button', { name: '2. Teknik' }))
  await user.selectOptions(screen.getByLabelText('Yakıt'), o.fuel); await user.selectOptions(screen.getByLabelText('Vites'), 'Otomatik')
  await user.clear(screen.getByLabelText('Kilometre')); await user.type(screen.getByLabelText('Kilometre'), '120000')
  await user.click(screen.getByRole('button', { name: '5. Fiyat' }))
  await user.click(screen.getByLabelText('İlan başlığı')); await user.clear(screen.getByLabelText('İlan başlığı')); await user.type(screen.getByLabelText('İlan başlığı'), o.title); await user.type(screen.getByLabelText('Fiyat'), '1850000')
  await user.click(screen.getByRole('button', { name: 'Kaydet ve yayınla' }))
  await waitFor(() => expect([...h.col('vehicles').values()].some((v) => v.title === o.title)).toBe(true), { timeout: 8000 })
  const saved = [...h.col('vehicles').values()].find((v) => v.title === o.title)
  cleanup(); return saved
}

describe('uçtan uca: form → Firestore → genel filtre', () => {
  it('F10, F30 ve W214 ilanları katalog kimlikleriyle kaydedilir ve filtrelerde bulunur', async () => {
    const f10 = await createVehicle({ brand: 'BMW', model: '5 Serisi', gen: /^F10/, variant: '520d', pkg: 'M Sport', fuel: 'Dizel', title: 'BMW 520d M Sport F10' })
    expect(f10).toMatchObject({ categoryId: 'otomobil', brandId: 'bmw', modelId: 'bmw-5-serisi', generationId: 'bmw-5-serisi-f10', variantId: 'bmw-5-serisi-f10--520d', packageId: 'bmw-5-serisi-f10--m-sport', brand: 'BMW', model: '5 Serisi', generation: 'F10', variant: '520d', package: 'M Sport', status: 'published', fuel: 'Dizel' })
    expect(f10.listedAt).toBeTruthy(); expect(f10.listingNo).toMatch(/^BEP-\d{4}$/)
    const f30 = await createVehicle({ brand: 'BMW', model: '3 Serisi', gen: /^F30/, variant: '320d', pkg: /^M Sport/, fuel: 'Dizel', title: 'BMW 320d M Sport F30' })
    expect(f30).toMatchObject({ brandId: 'bmw', modelId: 'bmw-3-serisi', generationId: 'bmw-3-serisi-f30', variantId: 'bmw-3-serisi-f30--320d', packageId: 'bmw-3-serisi-f30--m-sport' })
    const w214 = await createVehicle({ brand: 'Mercedes-Benz', model: 'E Serisi', gen: /^W214/, variant: 'E 220 d', pkg: 'Edition 1 AMG', fuel: 'Dizel', title: 'Mercedes E 220 d Edition 1 AMG W214' })
    expect(w214).toMatchObject({ brandId: 'mercedes-benz', modelId: 'mercedes-benz-e-serisi', generationId: 'mercedes-benz-e-serisi-w214', variantId: 'mercedes-benz-e-serisi-w214--e-220-d', packageId: 'mercedes-benz-e-serisi-w214--edition-1-amg', package: 'Edition 1 AMG' })
    expect(h.col('vehicles').size).toBe(3)

    // Genel site: kenar çubuğundan tıklayarak filtrele
    const user = u()
    render(<MemoryRouter initialEntries={['/satilik-araclar']}><Routes><Route path="/satilik-araclar" element={<Listing status="published" />} /></Routes></MemoryRouter>)
    const count = async (n: number) => waitFor(() => expect(screen.getByText(`${n} araç bulundu`)).toBeTruthy(), { timeout: 5000 })
    const open = async (label: RegExp) => { await user.click(screen.getByRole('button', { name: label })); return within(await screen.findByRole('listbox')).getAllByRole('option').map((o) => o.textContent) }
    const choose = async (name: string | RegExp) => { await user.click(within(screen.getByRole('listbox')).getByRole('option', { name })); await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull()) }
    await count(3)
    expect((await open(/^Marka/)).slice(0, 3)).toEqual(['Tüm Markalar', ...data.brands.map((b: any) => b.name as string).sort((a: string, b: string) => a.localeCompare(b, 'tr')).slice(0, 2)])
    await choose('BMW'); await count(2)
    const models = await open(/^Model/); expect(models).toContain('5 Serisi'); expect(models).not.toContain('E Serisi'); expect(models).not.toContain('Golf')   // yalnızca BMW modelleri
    await choose('3 Serisi'); await count(1)
    await open(/^Model/); await choose('5 Serisi'); await count(1)
    expect(screen.getAllByRole('heading', { level: 3 }).map((e) => e.textContent)).toEqual(['BMW 5 Serisi'])
    const gens = await open(/^Nesil/); expect(gens.some((g) => g?.startsWith('E39'))).toBe(true); expect(gens.some((g) => g?.startsWith('W214'))).toBe(false)
    await choose(/^F10/); await count(1)
    const vars = await open(/^Motor/); expect(vars).toContain('520d'); expect(vars).not.toContain('320d')
    await choose('520d'); await count(1)
    const pk = await open(/^Paket/); expect(pk).toContain('M Sport'); await choose('M Sport'); await count(1)
    // üst seçim değişince alt seçimler temizlenir ve sonuçlar genişler
    await open(/^Marka/); await choose('Mercedes-Benz'); await count(1)
    expect(screen.getAllByRole('heading', { level: 3 }).map((e) => e.textContent)).toEqual(['Mercedes-Benz E Serisi'])
    await open(/^Marka/); await choose('Tüm Markalar'); await count(3)
  }, 120000)
})

import { createRecord, deleteRecord, importCatalog, ReferencedError, setActive, updateRecord } from './lib/catalogOps'

describe('yönetim: katalog işlemleri', () => {
  const vehicle = () => h.col('vehicles').set('v1', { title: 'BMW 520d', status: 'published', brand: 'BMW', model: '5 Serisi', categoryId: 'otomobil', brandId: 'bmw', modelId: 'bmw-5-serisi', generationId: 'bmw-5-serisi-f10', variantId: 'bmw-5-serisi-f10--520d', packageId: 'bmw-5-serisi-f10--m-sport', listedAt: h.ts(), price: 1, currency: 'TRY', mileage: 1, fuel: 'Dizel', transmission: 'Otomatik', year: 2014, featured: false, images: [] })

  it('çift kayıt oluşturulamaz, yeni kayıt doğru kimlikle eklenir', async () => {
    await expect(createRecord('generation', { name: 'F10', brandId: 'bmw', modelId: 'bmw-5-serisi' })).rejects.toThrow(/zaten var/)
    const id = await createRecord('generation', { name: 'G99 Test', brandId: 'bmw', modelId: 'bmw-5-serisi', startYear: 2030, endYear: null })
    expect(id).toBe('bmw-5-serisi-g99-test'); expect(h.col('vehicleGenerations').get(id)).toMatchObject({ name: 'G99 Test', isActive: true })
    const pid = await createRecord('package', { name: 'Test Paket', brandId: 'bmw', modelId: 'bmw-5-serisi', generationId: id, verified: false })
    expect(pid).toBe(`${id}--test-paket`)
  })
  it('ilanlarda kullanılan kayıt silinmez; kullanılmayan alt kayıtlarıyla silinir', async () => {
    vehicle()
    const before = h.col('vehicleModels').size
    await expect(deleteRecord('model', 'bmw-5-serisi')).rejects.toBeInstanceOf(ReferencedError)
    await expect(deleteRecord('brand', 'bmw')).rejects.toBeInstanceOf(ReferencedError)
    await expect(deleteRecord('generation', 'bmw-5-serisi-f10')).rejects.toBeInstanceOf(ReferencedError)
    expect(h.col('vehicleModels').size).toBe(before)                                   // hiçbir şey silinmedi
    const n = await deleteRecord('model', 'bmw-4-serisi')                              // ilan yok → nesil/sürüm/paketleriyle silinir
    expect(n).toBeGreaterThan(5); expect(h.col('vehicleModels').has('bmw-4-serisi')).toBe(false)
    expect([...h.col('vehicleGenerations').values()].some((g) => g.modelId === 'bmw-4-serisi')).toBe(false)
  })
  it('yeniden adlandırma ilanlardaki adı da günceller, kimlik değişmez', async () => {
    vehicle(); await updateRecord('brand', 'bmw', { name: 'BMW Group' }, { from: 'BMW', to: 'BMW Group' })
    expect(h.col('vehicles').get('v1')).toMatchObject({ brand: 'BMW Group', brandId: 'bmw' }); expect(h.col('vehicleBrands').get('bmw').name).toBe('BMW Group')
  })
  it('pasife alınan marka genel filtrede görünmez ama ilan korunur', async () => {
    vehicle(); await setActive('brand', 'bmw', false)
    const user = u()
    render(<MemoryRouter initialEntries={['/satilik-araclar']}><Routes><Route path="/satilik-araclar" element={<Listing status="published" />} /></Routes></MemoryRouter>)
    await user.click(await screen.findByRole('button', { name: /^Marka/ }))
    const opts = within(await screen.findByRole('listbox')).getAllByRole('option').map((o) => o.textContent)
    expect(opts).not.toContain('BMW'); expect(opts).toContain('Audi'); expect(h.col('vehicles').has('v1')).toBe(true)
  })
  it('içe aktarma: mevcutların üzerine yazmaz, tekrar çalışınca kayıt eklemez, hatalı dosyada hiçbir şey yazmaz', async () => {
    h.col('vehicleBrands').set('bmw', { ...h.col('vehicleBrands').get('bmw'), name: 'Düzenlenmiş Ad' })
    const r1 = await importCatalog(data); expect(r1.errors).toEqual([]); expect(Object.values(r1.create).flat().length).toBe(0)
    expect(h.col('vehicleBrands').get('bmw').name).toBe('Düzenlenmiş Ad')              // yönetici düzenlemesi korundu
    const extra = { ...data, brands: [...data.brands, { id: 'yeni-marka', name: 'Yeni Marka', categoryIds: ['otomobil'], isActive: true }] }
    const r2 = await importCatalog(extra); expect(r2.create.brands.length).toBe(1); expect(h.col('vehicleBrands').has('yeni-marka')).toBe(true)
    const count = h.col('vehicleModels').size
    const r3 = await importCatalog({ ...data, models: [{ id: 'x-m', name: 'M', brandId: 'yok' }] } as any)
    expect(r3.errors.length).toBeGreaterThan(0); expect(h.col('vehicleModels').size).toBe(count)
  })
})

describe('motor / güç bilgisi', () => {
  const v = (id: string) => (data.variants as any[]).find((x) => x.id === id)
  it('raporlardaki güç, çekiş ve hacim bilgileri sürümlere işlenmiştir; mevcut doğrulama korunur', () => {
    const c = v('mini-countryman-electric-countryman-electric-u25--countryman-e')
    expect(c).toMatchObject({ powerKw: 150, drive: 'FWD', verified: true })                 // önceden doğrulanmış kayıt güç bilgisi aldı, doğrulaması korundu
    expect(v('togg-t10x-t10x--v2-4more-obsidiyen')).toMatchObject({ powerKw: 320, powerHp: 435, drive: 'AWD', verified: true })
    expect(v('hyundai-inster-inster--inster-uzun-menzil-85-5-kw')).toMatchObject({ powerKw: 85.5, batteryKwh: 49 })
    expect(v('hyundai-inster-inster--inster-uzun-menzil-85-5-kw').verified).toBeFalsy()          // rapor kaynaklı değerler doğrulanmış sayılmaz
    expect(v('toyota-corolla-corolla-e210--1-8-hybrid-140-hp')).toMatchObject({ fuelType: 'Hibrit', engineCc: 1800, powerHp: 140 })
    // sayısal alanlar gerçekten sayı olmalı
    for (const x of data.variants as any[]) for (const k of ['powerKw', 'powerHp', 'powerPs', 'engineCc', 'batteryKwh']) if (x[k] !== undefined) expect(typeof x[k]).toBe('number')
  })
  it('formda sürüm seçilince boş motor gücü alanı katalogdan dolar', async () => {
    const user = u()
    render(<MemoryRouter initialEntries={['/admin/araclar/yeni']}><Routes><Route path="/admin/araclar/yeni" element={<VehicleForm />} /></Routes></MemoryRouter>)
    const pick = async (label: RegExp, option: string | RegExp) => {
      await user.click(await screen.findByRole('button', { name: label })); await user.click(within(await screen.findByRole('listbox')).getByRole('option', { name: option }))
      await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    }
    await pick(/^Kategori/, 'SUV'); await pick(/^Marka/, 'MINI')
    await waitFor(() => expect((screen.getByRole('button', { name: /^Model/ }) as HTMLButtonElement).disabled).toBe(false))
    await pick(/^Model/, 'Countryman Electric'); await pick(/^Nesil/, /^Countryman Electric/); await pick(/^Motor/, 'Countryman E')
    await user.click(screen.getByRole('button', { name: '2. Teknik' }))
    expect((screen.getByLabelText('Motor gücü (HP)') as HTMLInputElement).value).toBe('204')        // 150 kW × 1,3596
    // yönetici değeri elle değiştirirse yeniden seçimde üzerine yazılmaz
    await user.clear(screen.getByLabelText('Motor gücü (HP)')); await user.type(screen.getByLabelText('Motor gücü (HP)'), '999')
    await user.click(screen.getByRole('button', { name: '1. Kimlik' })); await pick(/^Motor/, 'Countryman SE ALL4')
    await user.click(screen.getByRole('button', { name: '2. Teknik' }))
    expect((screen.getByLabelText('Motor gücü (HP)') as HTMLInputElement).value).toBe('999')
  }, 60000)
})
