import { FormEvent, useEffect, useMemo, useState } from 'react'
import { addDoc, collection, deleteDoc, doc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useCatalogScoped, useEquipment, type Brand, type Category, type Generation, type Model, type Pkg, type Variant } from '../hooks/useCatalog'
import { createRecord, deleteRecord, exportCatalog, importCatalog, loadExistingIds, loadSeedFile, ReferencedError, setActive, updateRecord } from '../lib/catalogOps'
import { csvToCatalog, validateCatalog, type CatalogFile, type Kind, type ValidationResult } from '../lib/catalogIO'
import { fuels } from '../data/options'
import Dropdown from '../components/Dropdown'

const btn = 'rounded-lg border border-neutral-300 px-2.5 py-1.5 text-xs font-medium hover:border-accent hover:text-accent-deep'
const tabs = [['records', 'Kayıtlar'], ['cats', 'Kategoriler'], ['equip', 'Donanım'], ['io', 'İçe / dışa aktar']] as const
type Tab = typeof tabs[number][0]
type Rec = { id: string; name: string; isActive?: boolean } & Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

interface Ctx { categories: Category[]; generations: Generation[]; variants: Variant[]; brandId: string; modelId: string; generationId: string }

/** Tek bir kayıt türü için ekleme/düzenleme formu. */
function RecordForm({ kind, initial, ctx, onSave, onCancel }: { kind: Kind; initial?: Rec; ctx: Ctx; onSave: (v: Record<string, any>) => Promise<void>; onCancel: () => void }) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const [v, setV] = useState<Record<string, any>>(() => ({ name: '', ...initial })) // eslint-disable-line @typescript-eslint/no-explicit-any
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const set = (k: string, val: unknown) => setV((o) => ({ ...o, [k]: val }))
  const num = (k: string, label: string) => <label className="block text-xs font-medium">{label}<input className="input mt-1" inputMode="numeric" value={v[k] ?? ''} onChange={(e) => set(k, e.target.value === '' ? null : Number(e.target.value.replace(/\D/g, '')))} /></label>
  const toggle = (k: string, id: string) => { const cur: string[] = v[k] ?? []; set(k, cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]) }
  const dec = (k: string, label: string) => <label className="block text-xs font-medium">{label}<input className="input mt-1" type="number" step="any" min="0" value={v[k] ?? ''} onChange={(e) => set(k, e.target.value === '' ? null : Number(e.target.value))} /></label>
  const pkgVariants = kind === 'package' && v.generationId ? ctx.variants.filter((x) => x.generationId === v.generationId && x.isActive !== false) : []

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr('')
    if (!String(v.name ?? '').trim()) return setErr('Ad boş olamaz.')
    if (v.startYear != null && v.endYear != null && v.startYear > v.endYear) return setErr('Başlangıç yılı bitiş yılından büyük olamaz.')
    setBusy(true)
    try { await onSave({ ...v, name: String(v.name).trim() }) } catch (x) { setErr((x as Error).message || 'Kaydedilemedi.'); setBusy(false) }
  }
  return (
    <form onSubmit={submit} className="mt-3 grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-2" noValidate>
      <label className="block text-xs font-medium sm:col-span-2">Ad<input className="input mt-1" value={v.name} onChange={(e) => set('name', e.target.value)} autoFocus /></label>
      {(kind === 'brand' || kind === 'model') && (
        <fieldset className="sm:col-span-2"><legend className="mb-1 text-xs font-medium">Kategoriler{kind === 'model' ? ' (boşsa markanın tüm kategorileri)' : ''}</legend>
          <div className="flex flex-wrap gap-x-4">{ctx.categories.map((c) => <label key={c.id} className="flex min-h-9 items-center gap-1.5 text-sm"><input type="checkbox" className="accent-[#ff6a13]" checked={(v.categoryIds ?? []).includes(c.id)} onChange={() => toggle('categoryIds', c.id)} />{c.name}</label>)}</div></fieldset>
      )}
      {kind === 'category' && num('order', 'Sıra')}
      {kind === 'generation' && <><label className="block text-xs font-medium">Kasa tipi<input className="input mt-1" value={v.bodyType ?? ''} onChange={(e) => set('bodyType', e.target.value)} /></label>{num('startYear', 'Başlangıç yılı')}{num('endYear', 'Bitiş yılı (üretimdeyse boş)')}</>}
      {kind === 'variant' && <>
        <label className="block text-xs font-medium">Yakıt<select className="input mt-1" value={v.fuelType ?? ''} onChange={(e) => set('fuelType', e.target.value)}><option value="">Seçin</option>{fuels.map((f) => <option key={f}>{f}</option>)}</select></label>
        <label className="block text-xs font-medium">Çekiş<select className="input mt-1" value={v.drive ?? ''} onChange={(e) => set('drive', e.target.value || null)}><option value="">Belirtilmemiş</option>{['FWD', 'RWD', 'AWD', '4WD'].map((d) => <option key={d}>{d}</option>)}</select></label>
        {dec('engineCc', 'Motor hacmi (cc)')}{dec('powerHp', 'Güç (HP)')}{dec('powerPs', 'Güç (PS)')}{dec('powerKw', 'Güç (kW)')}{dec('batteryKwh', 'Batarya (kWh)')}
        <p className="text-xs text-neutral-600 sm:col-span-2">Bilmediğiniz değeri boş bırakın; tahmin yazmayın. Hibritte toplam sistem gücünü kullanın.</p>
      </>}
      {kind === 'package' && <>
        <label className="block text-xs font-medium">Nesil<select className="input mt-1" value={v.generationId ?? ''} onChange={(e) => { set('generationId', e.target.value || null); set('variantIds', []) }}><option value="">Tüm nesiller (yıl aralığıyla)</option>{ctx.generations.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        <label className="block text-xs font-medium">Pazar<input className="input mt-1" placeholder="TR" value={v.market ?? ''} onChange={(e) => set('market', e.target.value || null)} /></label>
        {num('startYear', 'Başlangıç yılı')}{num('endYear', 'Bitiş yılı')}
        {pkgVariants.length > 0 && <fieldset className="sm:col-span-2"><legend className="mb-1 text-xs font-medium">Yalnızca şu sürümlerde bulunur (boşsa tüm sürümler)</legend>
          <div className="flex flex-wrap gap-x-4">{pkgVariants.map((x) => <label key={x.id} className="flex min-h-9 items-center gap-1.5 text-sm"><input type="checkbox" className="accent-[#ff6a13]" checked={(v.variantIds ?? []).includes(x.id)} onChange={() => toggle('variantIds', x.id)} />{x.name}</label>)}</div></fieldset>}
        <label className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" className="accent-[#ff6a13]" checked={!!v.verified} onChange={(e) => set('verified', e.target.checked)} />Doğrulandı</label>
        <label className="block text-xs font-medium">Kaynak<input className="input mt-1" value={v.source ?? ''} onChange={(e) => set('source', e.target.value)} /></label>
      </>}
      {err && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{err}</p>}
      <div className="flex gap-2 sm:col-span-2"><button className="btn btn-accent min-h-10" disabled={busy}>Kaydet</button><button type="button" className="btn btn-outline-dark min-h-10" onClick={onCancel}>Vazgeç</button></div>
    </form>
  )
}

/** Bir katalog düzeyinin listesi + ekle/düzenle/pasife al/sil. */
function Section({ kind, title, rows, meta, ctx, parentOk, parentHint, searchable, run, createExtra }: {
  kind: Kind; title: string; rows: Rec[]; meta: (r: Rec) => string; ctx: Ctx; parentOk: boolean; parentHint: string; searchable?: boolean
  run: (fn: () => Promise<unknown>, ok: string) => Promise<void>; createExtra: Record<string, unknown>
}) {
  const [q, setQ] = useState(''); const [editing, setEditing] = useState<string | null>(null); const [adding, setAdding] = useState(false)
  const shown = rows.filter((r) => !q || r.name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')))
  const del = (r: Rec) => { if (confirm(`"${r.name}" ve bağlı alt kayıtları silinsin mi? İlanlarda kullanılıyorsa silinmez.`)) run(async () => { try { await deleteRecord(kind, r.id) } catch (e) { if (e instanceof ReferencedError) throw new Error(`${e.message} Silmek yerine pasife alabilirsiniz.`); throw e } }, 'Kayıt silindi.') }
  return (
    <section className="rounded-2xl bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{title} <span className="text-sm font-normal text-neutral-500">({rows.length})</span></h2>
        <div className="flex gap-2">{searchable && <input className="input !min-h-9 w-44" type="search" placeholder="Ara…" aria-label={`${title} içinde ara`} value={q} onChange={(e) => setQ(e.target.value)} />}
          <button className={btn} disabled={!parentOk} onClick={() => { setAdding(true); setEditing(null) }}>Ekle</button></div></div>
      {!parentOk && <p className="mt-2 text-sm text-neutral-500">{parentHint}</p>}
      {adding && <RecordForm kind={kind} ctx={ctx} onCancel={() => setAdding(false)} onSave={async (v) => { await createRecord(kind, { ...createExtra, ...v } as never); setAdding(false) }} />}
      <ul className="mt-2 divide-y divide-neutral-100">
        {shown.slice(0, 200).map((r) => (
          <li key={r.id} className="py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={r.isActive === false ? 'text-neutral-400 line-through' : 'font-medium'}>{r.name} <span className="text-xs font-normal text-neutral-500 no-underline">{meta(r)}{r.verified === true ? ' · doğrulandı' : kind === 'package' || kind === 'variant' ? ' · doğrulanmadı' : ''}{r.isActive === false ? ' · pasif' : ''}</span></span>
              <span className="flex flex-wrap gap-1.5">
                <button className={btn} onClick={() => { setEditing(editing === r.id ? null : r.id); setAdding(false) }}>Düzenle</button>
                <button className={btn} onClick={() => run(() => setActive(kind, r.id, r.isActive === false), r.isActive === false ? 'Kayıt aktif edildi.' : 'Kayıt pasife alındı (sitede görünmez, ilanlar etkilenmez).')}>{r.isActive === false ? 'Aktif et' : 'Pasife al'}</button>
                <button className={`${btn} text-red-700`} onClick={() => del(r)}>Sil</button></span>
            </div>
            {editing === r.id && <RecordForm kind={kind} initial={r} ctx={ctx} onCancel={() => setEditing(null)} onSave={async (v) => {
              const { id: _i, ...patch } = v; await updateRecord(kind, r.id, patch, { from: r.name, to: v.name }); setEditing(null); }} />}
          </li>))}
        {rows.length === 0 && parentOk && <li className="py-3 text-sm text-neutral-500">Kayıt yok.</li>}
        {shown.length > 200 && <li className="py-3 text-sm text-neutral-500">İlk 200 kayıt gösteriliyor; aramayı daraltın.</li>}
      </ul>
    </section>
  )
}

function ImportExport({ run }: { run: (fn: () => Promise<unknown>, ok: string) => Promise<void> }) {
  const [report, setReport] = useState<ValidationResult | null>(null); const [pending, setPending] = useState<CatalogFile | null>(null)
  const [progress, setProgress] = useState(''); const [fileErr, setFileErr] = useState<string[]>([])
  const show = (r: ValidationResult) => setReport(r)
  const total = (r: ValidationResult) => Object.values(r.create).reduce((n, a) => n + (Array.isArray(a) ? a.length : 0), 0)

  const onFile = async (f?: File) => {
    setReport(null); setPending(null); setFileErr([]); if (!f) return
    try {
      const text = await f.text()
      let data: CatalogFile; let errs: string[] = []
      if (f.name.toLowerCase().endsWith('.csv')) { const r = csvToCatalog(text); data = r.data; errs = r.errors } else data = JSON.parse(text)
      setFileErr(errs); const r = validateCatalog(data, await loadExistingIds()); show(r); if (!r.errors.length && !errs.length) setPending(data)
    } catch (e) { setFileErr([`Dosya okunamadı: ${(e as Error).message}`]) }
  }
  const doImport = (data: CatalogFile, label: string) => run(async () => {
    const r = await importCatalog(data, (d, t) => setProgress(`${d} / ${t} kayıt yazıldı…`)); show(r); setProgress('')
    if (r.errors.length) throw new Error('Doğrulama hataları nedeniyle hiçbir kayıt yazılmadı.')
    setPending(null)
  }, `${label} tamamlandı. Mevcut kayıtların üzerine yazılmadı.`)

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white p-5"><h2 className="text-lg font-semibold">Başlangıç kataloğu</h2>
        <p className="mt-1 text-sm text-neutral-600">Hazır kataloğu (markalar, modeller, nesiller, sürümler, paketler) yükler. Yalnızca eksik kayıtlar eklenir; tekrar çalıştırmak yinelenen kayıt oluşturmaz ve düzenlemelerinizi bozmaz.</p>
        <button className="btn btn-accent mt-3" onClick={() => run(async () => { const d = await loadSeedFile(); await doImport(d, 'Başlangıç kataloğu yükleme') }, '')}>Başlangıç kataloğunu yükle</button></section>
      <section className="rounded-2xl bg-white p-5"><h2 className="text-lg font-semibold">Dışa aktar</h2>
        <button className="btn btn-outline-dark mt-3" onClick={() => run(async () => { const d = await exportCatalog(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = `bepcar-katalog-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(a.href) }, 'Katalog indirildi.')}>JSON olarak indir</button></section>
      <section className="rounded-2xl bg-white p-5"><h2 className="text-lg font-semibold">İçe aktar (JSON veya CSV)</h2>
        <p className="mt-1 text-sm text-neutral-600">JSON, dışa aktarılan biçimde olmalıdır. CSV sütunları: <code>tip,id,ad,markaId,modelId,nesilId,kategoriIds,baslangic,bitis,kasa,yakit,pazar,dogrulandi,aktif,surumIds</code> (tip: kategori, marka, model, nesil, surum, paket; liste alanlarında | kullanın). Önce doğrulanır, hata varsa hiçbir şey yazılmaz.</p>
        <input type="file" accept=".json,.csv" className="mt-3 block text-sm" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Katalog dosyası seç" />
        {fileErr.map((e) => <p key={e} role="alert" className="mt-2 text-sm text-red-700">{e}</p>)}
        {pending && report && !report.errors.length && <button className="btn btn-accent mt-3" onClick={() => doImport(pending, 'İçe aktarma')}>{total(report)} yeni kaydı içe aktar</button>}
        {progress && <p className="mt-2 text-sm" aria-live="polite">{progress}</p>}
      </section>
      {report && (
        <section className="rounded-2xl bg-white p-5" aria-live="polite"><h2 className="text-lg font-semibold">Rapor</h2>
          <table className="mt-2 text-sm"><thead><tr className="text-left text-neutral-500"><th className="pr-6">Tür</th><th className="pr-6">Dosyada</th><th className="pr-6">Yeni</th><th>Zaten var</th></tr></thead>
            <tbody>{(Object.keys(report.total) as (keyof typeof report.total)[]).map((k) => <tr key={k}><td className="pr-6">{k}</td><td className="pr-6">{report.total[k]}</td><td className="pr-6">{(report.create[k] as unknown[]).length}</td><td>{report.skipped[k]}</td></tr>)}</tbody></table>
          {report.errors.length > 0 && <ul className="mt-3 list-disc pl-5 text-sm text-red-700">{report.errors.map((e) => <li key={e}>{e}</li>)}</ul>}
        </section>)}
    </div>
  )
}

export default function Catalog() {
  const [tab, setTab] = useState<Tab>('records')
  const [brandId, setBrandId] = useState(''); const [modelId, setModelId] = useState(''); const [genId, setGenId] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const c = useCatalogScoped(brandId, modelId); const equipment = useEquipment()
  const run = async (fn: () => Promise<unknown>, ok: string) => { setMsg(null); try { await fn(); if (ok) setMsg({ ok: true, t: ok }) } catch (e) { setMsg({ ok: false, t: (e as Error).message || 'İşlem başarısız oldu. Yetkinizi ve bağlantınızı kontrol edin.' }) } }

  const catName = (id: string) => c.categories.find((x) => x.id === id)?.name ?? id
  const withState = (xs: { id: string; name: string; isActive?: boolean }[]) => xs.map((x) => ({ id: x.id, name: x.isActive === false ? `${x.name} (pasif)` : x.name }))
  const gens = c.generations.filter((g) => g.modelId === modelId); const vars = c.variants.filter((v) => v.generationId === genId); const pkgs = c.packages.filter((p) => p.modelId === modelId)
  const ctx: Ctx = { categories: c.categories, generations: gens, variants: c.variants, brandId, modelId, generationId: genId }
  const brand = c.brands.find((b) => b.id === brandId)
  const years = (r: Rec) => (r.startYear ? `${r.startYear}–${r.endYear ?? ''}` : '')
  useEffect(() => { setGenId('') }, [modelId])

  const brandRows = useMemo(() => c.brands as Rec[], [c.brands])
  const [group, setGroup] = useState('Konfor')

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-semibold">Katalog</h1>
      <p className="mt-1 text-sm text-neutral-600">Araç formu ve genel site filtreleri aynı kataloğu kullanır: Kategori → Marka → Model → Nesil/Şasi → Motor/Sürüm → Paket.</p>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm font-medium ${tab === k ? 'bg-ink text-white' : 'bg-white'}`}>{l}</button>)}
      </div>
      <p aria-live="polite" className={`mt-3 min-h-5 text-sm ${msg?.ok === false ? 'text-red-700' : 'text-neutral-700'}`}>{msg?.t}</p>

      {tab === 'records' && (
        <div className="space-y-6">
          {c.brands.length === 0 && <div className="rounded-2xl bg-white p-5 text-sm">Katalog boş. <button className="underline" onClick={() => setTab('io')}>İçe / dışa aktar</button> sekmesinden başlangıç kataloğunu yükleyin.</div>}
          <Section kind="brand" title="Markalar" rows={brandRows} searchable ctx={ctx} parentOk parentHint="" run={run} createExtra={{}} meta={(r) => ((r as Brand).categoryIds ?? []).map(catName).join(', ')} />
          <div className="grid gap-3 rounded-2xl bg-white p-5 sm:grid-cols-3">
            <Dropdown label="Marka" allLabel="Marka seçin" value={brandId} options={withState(c.brands)} onChange={(id) => { setBrandId(id); setModelId('') }} />
            <Dropdown label="Model" allLabel="Model seçin" value={modelId} options={withState(c.models.filter((m) => m.brandId === brandId))} disabled={!brandId} disabledHint="Önce marka seçin" emptyHint="Bu markada model yok" onChange={(id) => setModelId(id)} />
            <Dropdown label="Nesil / Şasi" allLabel="Nesil seçin" value={genId} options={withState(gens)} disabled={!modelId} disabledHint="Önce model seçin" emptyHint="Tanımlı nesil yok" onChange={(id) => setGenId(id)} />
          </div>
          <Section kind="model" title={`Modeller${brand ? ` – ${brand.name}` : ''}`} rows={c.models.filter((m) => m.brandId === brandId) as Rec[]} searchable ctx={ctx} parentOk={!!brandId} parentHint="Model eklemek için yukarıdan marka seçin." run={run} createExtra={{ brandId }} meta={(r) => ((r as Model).categoryIds ?? []).map(catName).join(', ')} />
          <Section kind="generation" title="Nesiller / şasi kodları" rows={gens as Rec[]} ctx={ctx} parentOk={!!modelId} parentHint="Nesil eklemek için model seçin." run={run} createExtra={{ brandId, modelId }} meta={(r) => [years(r), (r as Generation).bodyType].filter(Boolean).join(' · ')} />
          <Section kind="variant" title="Motor / sürümler" rows={vars as Rec[]} ctx={ctx} parentOk={!!genId} parentHint="Sürüm eklemek için nesil seçin." run={run} createExtra={{ brandId, modelId, generationId: genId }} meta={(r) => { const x = r as Variant; return [x.fuelType, x.powerKw ? `${x.powerKw} kW` : x.powerHp ? `${x.powerHp} HP` : x.powerPs ? `${x.powerPs} PS` : '', x.engineCc ? `${x.engineCc} cc` : '', x.batteryKwh ? `${x.batteryKwh} kWh` : '', x.drive].filter(Boolean).join(' · ') }} />
          <Section kind="package" title="Paketler / donanım seviyeleri" rows={pkgs as Rec[]} ctx={ctx} parentOk={!!modelId} parentHint="Paket eklemek için model seçin." run={run} createExtra={{ brandId, modelId }}
            meta={(r) => [(r as Pkg).generationId ? gens.find((g) => g.id === (r as Pkg).generationId)?.name : 'tüm nesiller', years(r), (r as Pkg).market].filter(Boolean).join(' · ')} />
        </div>
      )}

      {tab === 'cats' && <Section kind="category" title="Kategoriler" rows={c.categories as Rec[]} ctx={ctx} parentOk parentHint="" run={run} createExtra={{ order: Date.now() }} meta={() => ''} />}

      {tab === 'equip' && (
        <section className="rounded-2xl bg-white p-5"><p className="mb-3 text-sm text-neutral-600">Hazır donanımlara ek olarak kendi donanımlarınızı ekleyin; araç formunda görünür.</p>
          <ul className="divide-y divide-neutral-100">{equipment.map((x) => <li key={x.id} className="flex items-center justify-between py-2.5 text-sm"><span>{x.name} <span className="text-neutral-500">· {x.group}</span></span>
            <button className={`${btn} text-red-700`} onClick={() => run(() => deleteDoc(doc(db, 'vehicleEquipment', x.id)), 'Donanım silindi.')}>Sil</button></li>)}
            {equipment.length === 0 && <li className="py-3 text-sm text-neutral-500">Henüz özel donanım eklenmedi.</li>}</ul>
          <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; const n = (new FormData(f).get('n') as string).trim(); if (n) run(async () => { await addDoc(collection(db, 'vehicleEquipment'), { name: n, group }); f.reset() }, 'Donanım eklendi.') }}>
            <input name="n" className="input max-w-xs" placeholder="Yeni donanım adı" aria-label="Yeni donanım adı" />
            <select className="input max-w-[180px]" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Grup">{['Güvenlik', 'Konfor', 'Multimedya', 'Dış donanım', 'Diğer'].map((g) => <option key={g}>{g}</option>)}</select>
            <button className="btn btn-accent">Ekle</button></form>
        </section>
      )}

      {tab === 'io' && <ImportExport run={run} />}
    </div>
  )
}
