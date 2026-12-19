import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, type FieldPath, type UseFormRegister } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { deleteField, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { newVehicleId, saveVehicle, uploadPdf } from '../lib/vehicleOps'
import { bodyOptionsFor, colors, damageStatuses, driveTypes, equipmentGroups, fuels, panelNames, panelStates, transmissions } from '../data/options'
import { provinces } from '../data/provinces'
import type { Vehicle, VehicleImage } from '../types'
import PhotoManager from './PhotoManager'
import { useCatalogScoped, useEquipment } from '../hooks/useCatalog'
import Dropdown from '../components/Dropdown'
import { active, deriveVehicleCatalogFields, matchLegacy, packagesFor, variantsFor } from '../lib/catalogRefs'
import { Link } from 'react-router-dom'
import VehicleCard from '../components/VehicleCard'

const optNum = z.number().optional()
const schema = z.object({
  categoryId: z.string().min(1, 'Kategori seçin.'),
  brandId: z.string().min(1, 'Marka seçin.'),
  modelId: z.string().min(1, 'Model seçin.'),
  generationId: z.string().optional(), variantId: z.string().optional(), packageId: z.string().optional(), stockNo: z.string().optional(),
  year: z.number({ required_error: 'Model yılını girin.', invalid_type_error: 'Model yılını girin.' }).int().min(1950, 'Yıl geçersiz.').max(new Date().getFullYear() + 1, 'Yıl geçersiz.'),
  bodyType: z.string().optional(), color: z.string().optional(),
  cylinders: optNum, turbo: z.boolean(), firstOwner: z.boolean(), warranty: z.boolean(), authorizedService: z.boolean(),
  province: z.string().optional(), district: z.string().optional(),
  fuel: z.string().min(1, 'Yakıt türünü seçin.'), engineCc: optNum, enginePowerHp: optNum,
  transmission: z.string().min(1, 'Vites türünü seçin.'), driveType: z.string().optional(),
  mileage: z.number({ required_error: 'Kilometreyi girin.', invalid_type_error: 'Kilometreyi girin.' }).min(0, 'Kilometre geçersiz.'),
  damageStatus: z.string().optional(), panelsVerified: z.boolean(), tramerAmount: optNum, expertNotes: z.string().optional(),
  panels: z.record(z.string()), equipment: z.array(z.string()),
  title: z.string().trim().min(3, 'İlan başlığı yazın.'), description: z.string().optional(),
  price: z.number({ required_error: 'Fiyatı girin.', invalid_type_error: 'Fiyatı girin.' }).positive('Fiyatı girin.'),
  currency: z.enum(['TRY', 'EUR', 'USD']),
  negotiable: z.boolean(), exchange: z.boolean(), financing: z.boolean(), featured: z.boolean(),
  videoUrl: z.string().url('Geçerli bir bağlantı girin.').optional().or(z.literal('')),
})
type FormValues = z.infer<typeof schema>

const steps: { name: string; fields: FieldPath<FormValues>[] }[] = [
  { name: 'Kimlik', fields: ['categoryId', 'brandId', 'modelId', 'year'] },
  { name: 'Teknik', fields: ['fuel', 'transmission', 'mileage'] },
  { name: 'Hasar', fields: ['tramerAmount'] },
  { name: 'Donanım', fields: [] },
  { name: 'Fiyat', fields: ['title', 'price', 'videoUrl'] },
  { name: 'Fotoğraf', fields: [] },
  { name: 'Önizleme', fields: [] },
]
const empty: FormValues = {
  categoryId: '', brandId: '', modelId: '', generationId: '', variantId: '', packageId: '', year: new Date().getFullYear(), fuel: '', transmission: '', mileage: undefined as unknown as number,
  damageStatus: 'Belirtilmemiş', panelsVerified: false, turbo: false, firstOwner: false, warranty: false, authorizedService: false, panels: {}, equipment: [], title: '', price: undefined as unknown as number, currency: 'TRY',
  negotiable: false, exchange: false, financing: false, featured: false,
}
// valueAsNumber boş alanı NaN yapıp kutuya "NaN" yazdırıyordu; bunun yerine boş/geçersiz değer undefined olur.
const toNum = (v: unknown) => { const n = Number(v); return v === '' || v == null || Number.isNaN(n) ? undefined : n }
const opt = { setValueAs: toNum }
const req = { setValueAs: toNum }

// Bu yardımcı bileşenler form bileşeninin DIŞINDA tanımlı olmalı: içeride tanımlanırsa her çizimde yeni bileşen sayılır,
// alanlar sıfırlanır ve yazarken odak kaybolur.
type Reg = UseFormRegister<FormValues>
function F({ label, err, children }: { label: string; err?: string; children: React.ReactNode }) {
  return <label className="block text-sm font-medium">{label}{children}{err && <span role="alert" className="mt-1 block text-sm text-red-700">{err}</span>}</label>
}
function Check({ r, name, label }: { r: Reg; name: 'panelsVerified' | 'turbo' | 'firstOwner' | 'warranty' | 'authorizedService' | 'negotiable' | 'exchange' | 'financing' | 'featured'; label: string }) {
  return <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#ff6a13]" {...r(name)} />{label}</label>
}
function Select({ r, name, list, placeholder }: { r: Reg; name: 'fuel' | 'transmission' | 'driveType' | 'bodyType' | 'color' | 'damageStatus' | 'province'; list: string[]; placeholder?: string }) {
  return <select className="input mt-1.5" {...r(name)}><option value="">{placeholder ?? 'Seçin'}</option>{list.map((x) => <option key={x}>{x}</option>)}</select>
}

export default function VehicleForm() {
  const { id: param } = useParams(); const nav = useNavigate()
  const isNew = !param
  const [vid] = useState(() => param ?? newVehicleId())
  const [existing, setExisting] = useState<Vehicle | null>(null)
  const [ready, setReady] = useState(isNew)
  const [step, setStep] = useState(0)
  const [images, setImages] = useState<VehicleImage[]>([])
  const [pdf, setPdf] = useState<string | undefined>()
  const [eqSearch, setEqSearch] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const savedRef = useRef(!isNew)
  const [legacy, setLegacy] = useState<Partial<Record<'category' | 'brand' | 'model' | 'generation' | 'variant' | 'package', string>> | null>(null)

  const { register, handleSubmit, trigger, watch, setValue, getValues, reset, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: empty })

  useEffect(() => {
    if (isNew) return
    getDoc(doc(db, 'vehicles', vid)).then((s) => {
      if (!s.exists()) { setMsg({ ok: false, t: 'Araç bulunamadı.' }); return }
      const v = { id: s.id, images: [], ...s.data() } as unknown as Vehicle
      setExisting(v); setImages(v.images ?? []); setPdf(v.expertReportUrl)
      if (!v.brandId && v.brand) setLegacy({ category: v.category, brand: v.brand, model: v.model, generation: v.generation, variant: v.variant, package: v.package }) // eski ilan: adlar katalog kimliklerine eşlenecek
      reset({ ...empty, ...(Object.fromEntries(Object.keys(empty).map((k) => [k, (v as unknown as Record<string, unknown>)[k]]).filter(([, x]) => x !== undefined)) as Partial<FormValues>), videoUrl: v.videoUrl ?? '' })
      setReady(true)
    })
  }, [isNew, vid, reset])

  const w = watch()
  const eq = w.equipment ?? []
  const cat = useCatalogScoped(w.brandId, w.modelId)
  const equipment = useEquipment()
  const pick = (name: FieldPath<FormValues>, v: string, clear: FieldPath<FormValues>[] = []) => {
    setValue(name, v as never, { shouldDirty: true, shouldValidate: !!errors[name as keyof typeof errors] })
    clear.forEach((k) => setValue(k, '' as never, { shouldDirty: true }))
  }
  // Katalogdaki sürümün güç/hacim değeri biliniyorsa ve alan boşsa forma doldurulur (yönetici değiştirebilir).
  const prefillEngine = (v: { engineCc?: number; powerHp?: number; powerPs?: number; powerKw?: number }) => {
    const hp = v.powerHp ?? v.powerPs ?? (v.powerKw ? Math.round(v.powerKw * 1.3596) : undefined)
    if (v.engineCc && !getValues('engineCc')) setValue('engineCc', v.engineCc, { shouldDirty: true })
    if (hp && !getValues('enginePowerHp')) setValue('enginePowerHp', hp, { shouldDirty: true })
  }
  const categories = active(cat.categories)
  const categoryName = categories.find((x) => x.id === w.categoryId)?.name
  const brandOpts = active(cat.brands).filter((b) => !w.categoryId || !b.categoryIds?.length || b.categoryIds.includes(w.categoryId))
  const modelOpts = w.brandId ? active(cat.models).filter((m) => m.brandId === w.brandId && (!w.categoryId || !m.categoryIds?.length || m.categoryIds.includes(w.categoryId))) : []
  const genOpts = w.modelId ? active(cat.generations).filter((g) => g.modelId === w.modelId) : []
  const genObj = genOpts.find((g) => g.id === w.generationId)
  const varOpts = w.generationId ? variantsFor(cat.variants, w.generationId) : []
  const varObj = varOpts.find((v) => v.id === w.variantId)
  const genName = (id?: string | null) => cat.generations.find((g) => g.id === id)?.name
  const pkgOpts = w.modelId ? packagesFor(cat.packages, w.modelId, genObj, varObj).map((p) => ({ id: p.id, name: `${genObj ? p.name : `${p.name}${p.generationId ? ` · ${genName(p.generationId) ?? ''}` : ''}`}${p.verified ? '' : ' (doğrulanmamış)'}` })) : []
  const names = useMemo(() => deriveVehicleCatalogFields(w, cat), [w, cat])
  // Eski ilanlar: yüklenebilen katalog dilimleri geldikçe adları kimliklere eşle
  useEffect(() => {
    if (!legacy) return
    const m = matchLegacy(legacy, cat); const cur = getValues()
    ;(['categoryId', 'brandId', 'modelId', 'generationId', 'variantId', 'packageId'] as const).forEach((k) => { if (m[k] && !cur[k]) setValue(k, m[k]!, { shouldDirty: true }) })
  }, [legacy, cat, getValues, setValue])
  const eqGroups = useMemo(() => {
    const g: Record<string, string[]> = Object.fromEntries(Object.entries(equipmentGroups).map(([k, v]) => [k, [...v]]))
    equipment.forEach((e) => { g[e.group] ??= []; if (!Object.values(g).some((l) => l.includes(e.name))) g[e.group].push(e.name) })
    return g
  }, [equipment])

  const persist = async (values: FormValues, status: Vehicle['status']) => {
    setBusy(true); setMsg(null)
    try {
      const d = deriveVehicleCatalogFields(values, cat)
      if (d.errors.length) { setMsg({ ok: false, t: d.errors.join(' ') }); setBusy(false); return }
      const verified = values.panelsVerified
      const panels = verified ? Object.fromEntries(panelNames.map((p) => [p, values.panels?.[p] ?? 'Orijinal'])) : {}
      const count = (...st: string[]) => Object.values(panels).filter((x) => st.includes(x)).length
      const orDelete = (id?: string) => id || deleteField()
      const data: Record<string, unknown> = {
        ...values, panels, paintedCount: count('Boyalı', 'Lokal Boyalı'), replacedCount: count('Değişen'),
        category: d.category ?? deleteField(), brand: d.brand ?? '', model: d.model ?? '', generation: d.generation ?? deleteField(), variant: d.variant ?? deleteField(), package: d.package ?? deleteField(),
        categoryId: values.categoryId, brandId: values.brandId, modelId: values.modelId, generationId: orDelete(values.generationId), variantId: orDelete(values.variantId), packageId: orDelete(values.packageId),
        videoUrl: values.videoUrl || deleteField(), images, status, expertReportUrl: pdf ?? deleteField(),
      }
      if (status === 'published' && !existing?.listedAt) data.listedAt = serverTimestamp()
      await saveVehicle(vid, data, !savedRef.current)
      savedRef.current = true
      setMsg({ ok: true, t: status === 'published' ? 'Araç yayında.' : 'Kaydedildi.' })
      if (isNew) nav(`/admin/araclar/${vid}`, { replace: true })
      else setExisting((e) => e && { ...e, status })
    } catch { setMsg({ ok: false, t: 'Kaydedilemedi. Bağlantınızı ve yönetici yetkinizi kontrol edin.' }) }
    setBusy(false)
  }

  const saveDraft = () => persist(getValues(), existing?.status ?? 'draft')           // doğrulamasız: yarım bilgi kaybolmasın
  const publish = handleSubmit((v) => persist(v, 'published'), () => setMsg({ ok: false, t: 'Eksik veya hatalı alanlar var. İlgili adımlara dönüp düzeltin.' }))

  const next = async () => { if (await trigger(steps[step].fields)) setStep(step + 1) }
  const onImages = async (imgs: VehicleImage[]) => {
    setImages(imgs)
    if (savedRef.current) await updateDoc(doc(db, 'vehicles', vid), { images: imgs, updatedAt: serverTimestamp() }).catch(() => setMsg({ ok: false, t: 'Fotoğraf listesi kaydedilemedi.' }))
  }

  const preview = useMemo<Vehicle>(() => ({
    ...(w as unknown as Vehicle), category: names.category ?? '', brand: names.brand ?? '', model: names.model ?? '', generation: names.generation, package: names.package, id: vid, listingNo: existing?.listingNo ?? 'Otomatik', status: 'published', images, price: w.price || 0, mileage: w.mileage ?? 0,
  }), [w, vid, images, existing, names])

  if (!ready) return <p className="text-neutral-600">{msg?.t ?? 'Yükleniyor…'}</p>

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold">{isNew ? 'Yeni araç' : (existing?.title || 'Araç düzenle')}</h1>
      {existing && <p className="mt-1 text-sm text-neutral-600">{existing.listingNo}</p>}
      <ol className="mt-6 flex flex-wrap gap-2" aria-label="Adımlar">
        {steps.map((s, i) => <li key={s.name}><button type="button" onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}
          className={`rounded-full px-4 py-2 text-sm font-medium ${i === step ? 'bg-ink text-white' : 'bg-white'}`}>{i + 1}. {s.name}</button></li>)}
      </ol>

      <form onSubmit={(e) => e.preventDefault()} className="mt-6 rounded-2xl bg-white p-6" noValidate>
        {step === 0 && <div className="grid gap-4 sm:grid-cols-2">
          <Dropdown label="Kategori" allLabel="Seçiniz" value={w.categoryId} options={categories} emptyHint="Katalog boş" error={errors.categoryId?.message} onChange={(id) => pick('categoryId', id, ['brandId', 'modelId', 'generationId', 'variantId', 'packageId'])} />
          <F label="Stok no"><input className="input mt-1.5" {...register('stockNo')} /></F>
          <Dropdown label="Marka" allLabel="Seçiniz" value={w.brandId} options={brandOpts} emptyHint="Bu kategoride marka yok" error={errors.brandId?.message} onChange={(id) => pick('brandId', id, ['modelId', 'generationId', 'variantId', 'packageId'])} />
          <Dropdown label="Model" allLabel="Seçiniz" value={w.modelId} options={modelOpts} disabled={!w.brandId} disabledHint="Önce marka seçin" emptyHint="Bu markada model yok" error={errors.modelId?.message} onChange={(id) => pick('modelId', id, ['generationId', 'variantId', 'packageId'])} />
          <Dropdown label="Nesil / Şasi" allLabel="Seçilmedi" value={w.generationId ?? ''} options={genOpts.map((g) => ({ id: g.id, name: g.startYear ? `${g.name} (${g.startYear}–${g.endYear ?? ''})` : g.name }))} disabled={!w.modelId} disabledHint="Önce model seçin" emptyHint="Tanımlı nesil yok" onChange={(id) => pick('generationId', id, ['variantId', 'packageId'])} />
          <Dropdown label="Motor / Sürüm" allLabel="Seçilmedi" value={w.variantId ?? ''} options={varOpts} disabled={!w.generationId} disabledHint="Önce nesil seçin" emptyHint="Tanımlı sürüm yok" onChange={(id) => { pick('variantId', id, ['packageId']); const sv = varOpts.find((x) => x.id === id); if (sv) prefillEngine(sv) }} />
          <Dropdown label="Paket" allLabel="Seçilmedi" value={w.packageId ?? ''} options={pkgOpts} disabled={!w.modelId} disabledHint="Önce model seçin" emptyHint="Tanımlı paket yok" onChange={(id) => pick('packageId', id)} />
          <p className="text-sm text-neutral-600 sm:col-span-2">Listede olmayan bir marka, model, nesil, sürüm veya paket mi var? <Link className="underline" to="/admin/katalog" target="_blank">Katalogdan ekleyin</Link>, sonra bu sayfada yeniden seçin. Böylece ilan filtrelerde doğru görünür.</p>
          <F label="Model yılı" err={errors.year?.message}><input className="input mt-1.5" inputMode="numeric" {...register('year', req)} /></F>
          <F label="Kasa tipi / alt kategori"><Select r={register} name="bodyType" list={bodyOptionsFor(categoryName)} /></F>
          <F label="Renk"><Select r={register} name="color" list={colors} /></F>
        </div>}

        {step === 1 && <div className="grid gap-4 sm:grid-cols-2">
          <F label="Yakıt" err={errors.fuel?.message}><Select r={register} name="fuel" list={fuels} /></F>
          <F label="Vites" err={errors.transmission?.message}><Select r={register} name="transmission" list={transmissions} /></F>
          <F label="Çekiş"><Select r={register} name="driveType" list={driveTypes} /></F>
          <F label="Kilometre" err={errors.mileage?.message}><input className="input mt-1.5" inputMode="numeric" {...register('mileage', req)} /></F>
          <F label="Motor hacmi (cc)"><input className="input mt-1.5" inputMode="numeric" {...register('engineCc', opt)} /></F>
          <F label="Motor gücü (HP)"><input className="input mt-1.5" inputMode="numeric" {...register('enginePowerHp', opt)} /></F>
          <F label="Silindir sayısı"><input className="input mt-1.5" inputMode="numeric" {...register('cylinders', opt)} /></F>
          <div className="flex items-end"><Check r={register} name="turbo" label="Turbo" /></div>
        </div>}

        {step === 2 && <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Hasar durumu"><Select r={register} name="damageStatus" list={damageStatuses} /></F>
            <F label="TRAMER toplam tutarı (₺)" err={errors.tramerAmount?.message}><input className="input mt-1.5" inputMode="numeric" {...register('tramerAmount', opt)} /></F>
          </div>
          <div className="flex flex-wrap gap-x-6"><Check r={register} name="firstOwner" label="İlk sahibinden" /><Check r={register} name="warranty" label="Garantili" /><Check r={register} name="authorizedService" label="Yetkili servis bakımlı" /></div>
          <fieldset><legend className="mb-2 text-sm font-medium">Kaporta durumu</legend>
            <Check r={register} name="panelsVerified" label="Kaporta bilgilerini kontrol ettim ve doğruluyorum (işaretlenmezse sitede gösterilmez ve araç “hatasız” sayılmaz)" />
            <div className="grid gap-2 sm:grid-cols-2">{panelNames.map((p) => (
              <label key={p} className="flex items-center justify-between gap-3 rounded-xl bg-paper px-3 py-2 text-sm">{p}
                <select disabled={!w.panelsVerified} className="rounded-lg border border-neutral-300 bg-white px-2 py-1.5 disabled:opacity-50" value={w.panels?.[p] ?? 'Orijinal'} onChange={(e) => setValue('panels', { ...getValues('panels'), [p]: e.target.value }, { shouldDirty: true })}>
                  {panelStates.map((s) => <option key={s}>{s}</option>)}</select></label>))}</div></fieldset>
          <F label="Ekspertiz ve hasar notları"><textarea className="input mt-1.5 min-h-24 py-3" {...register('expertNotes')} /></F>
          <div className="text-sm"><span className="font-medium">Ekspertiz raporu (PDF)</span>
            <input type="file" accept="application/pdf" className="mt-1.5 block" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setPdf(await uploadPdf(vid, f)); setMsg({ ok: true, t: 'Rapor yüklendi. Kaydetmeyi unutmayın.' }) } catch { setMsg({ ok: false, t: 'Rapor yüklenemedi.' }) } }} />
            {pdf && <p className="mt-1"><a className="underline" href={pdf} target="_blank" rel="noreferrer">Yüklü raporu aç</a> · <button type="button" className="underline" onClick={() => setPdf(undefined)}>Kaldır</button></p>}</div>
        </div>}

        {step === 3 && <div>
          <input className="input mb-5" type="search" placeholder="Donanım ara…" value={eqSearch} onChange={(e) => setEqSearch(e.target.value)} aria-label="Donanım ara" />
          {Object.entries(eqGroups).map(([g, items]) => {
            const shown = items.filter((x) => x.toLocaleLowerCase('tr').includes(eqSearch.toLocaleLowerCase('tr')))
            return shown.length ? <fieldset key={g} className="mb-5"><legend className="mb-2 font-semibold">{g}</legend>
              <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">{shown.map((x) => (
                <label key={x} className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[#ff6a13]" checked={eq.includes(x)} onChange={() => setValue('equipment', eq.includes(x) ? eq.filter((y) => y !== x) : [...eq, x], { shouldDirty: true })} />{x}</label>))}</div></fieldset> : null
          })}
        </div>}

        {step === 4 && <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><F label="İlan başlığı" err={errors.title?.message}><input className="input mt-1.5" {...register('title')} onFocus={() => { if (!getValues('title')) setValue('title', [names.brand, names.model, names.variant ?? names.package].filter(Boolean).join(' ')) }} /></F></div>
          <F label="Fiyat" err={errors.price?.message}><input className="input mt-1.5" inputMode="numeric" {...register('price', req)} /></F>
          <F label="Para birimi"><select className="input mt-1.5" {...register('currency')}><option value="TRY">₺ TL</option><option value="EUR">€ Euro</option><option value="USD">$ Dolar</option></select></F>
          <F label="İl"><Select r={register} name="province" list={provinces} /></F>
          <F label="İlçe"><input className="input mt-1.5" {...register('district')} /></F>
          <div className="flex flex-wrap gap-x-6 sm:col-span-2"><Check r={register} name="negotiable" label="Pazarlık payı var" /><Check r={register} name="exchange" label="Takas olur" /><Check r={register} name="financing" label="Kredi uygun" /><Check r={register} name="featured" label="Öne çıkar" /></div>
          <div className="sm:col-span-2"><F label="Açıklama"><textarea className="input mt-1.5 min-h-36 py-3" {...register('description')} /></F></div>
          <div className="sm:col-span-2"><F label="YouTube video bağlantısı" err={errors.videoUrl?.message}><input className="input mt-1.5" {...register('videoUrl')} placeholder="https://www.youtube.com/watch?v=…" /></F></div>
        </div>}

        {step === 5 && <PhotoManager vehicleId={vid} images={images} onChange={onImages} />}

        {step === 6 && <div>
          <p className="mb-4 text-sm text-neutral-600">İlan sitede böyle görünecek. Eksik bir şey varsa ilgili adıma dönün.</p>
          <div className="max-w-sm"><VehicleCard v={preview} /></div>
        </div>}
      </form>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-outline-dark" disabled={step === 0} onClick={() => setStep(step - 1)}>Geri</button>
        {step < steps.length - 1 && <button type="button" className="btn btn-outline-dark" onClick={next}>İleri</button>}
        <span className="flex-1" />
        <button type="button" className="btn btn-outline-dark" disabled={busy} onClick={saveDraft}>{existing && existing.status !== 'draft' ? 'Kaydet' : 'Taslak olarak kaydet'}</button>
        {(!existing || !['published', 'sold'].includes(existing.status)) && <button type="button" className="btn btn-accent" disabled={busy} onClick={publish}>Kaydet ve yayınla</button>}
      </div>
      <p aria-live="polite" className={`mt-3 text-sm ${msg?.ok ? 'text-green-800' : 'text-red-700'}`}>{msg?.t}</p>
    </div>
  )
}
