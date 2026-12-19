import { collection, deleteDoc, deleteField, doc, runTransaction, serverTimestamp, setDoc, Timestamp, updateDoc } from 'firebase/firestore'
import { deleteImage } from './media'
import { db } from './firebase'
import type { Vehicle, VehicleStatus } from '../types'

export const newVehicleId = () => doc(collection(db, 'vehicles')).id

async function nextListingNo() {
  const r = doc(db, 'siteSettings', 'counters')
  const n = await runTransaction(db, async (tx) => {
    const next = ((await tx.get(r)).data()?.vehicleSeq ?? 0) + 1
    tx.set(r, { vehicleSeq: next }, { merge: true })
    return next
  })
  return `BEP-${String(n).padStart(4, '0')}`
}

const clean = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))

export async function saveVehicle(id: string, data: Record<string, unknown>, isNew: boolean) {
  const payload: Record<string, unknown> = { ...clean(data), updatedAt: serverTimestamp() }
  if (isNew) { payload.createdAt = serverTimestamp(); payload.listingNo = await nextListingNo() }
  await setDoc(doc(db, 'vehicles', id), payload, { merge: true })
}

/** Tek belge, tek kaynak: durum değişince araç ilgili listeye otomatik geçer. */
export async function changeStatus(v: Pick<Vehicle, 'id' | 'listedAt'>, status: VehicleStatus, opts?: { soldAt?: Date; soldPrice?: number }) {
  const p: Record<string, any> = { status, updatedAt: serverTimestamp() }  // eslint-disable-line @typescript-eslint/no-explicit-any
  if (status === 'published' && !v.listedAt) p.listedAt = serverTimestamp()
  if (status === 'sold') {
    p.soldAt = opts?.soldAt ? Timestamp.fromDate(opts.soldAt) : serverTimestamp()
    p.soldPrice = opts?.soldPrice ? opts.soldPrice : deleteField()
  } else if (status !== 'archived') {
    p.soldAt = deleteField(); p.soldPrice = deleteField()
  }
  await updateDoc(doc(db, 'vehicles', v.id), p)
}

export const setFeatured = (id: string, featured: boolean) => updateDoc(doc(db, 'vehicles', id), { featured, updatedAt: serverTimestamp() })

export async function editSale(id: string, soldAt: Date, soldPrice?: number) {
  await updateDoc(doc(db, 'vehicles', id), { soldAt: Timestamp.fromDate(soldAt), soldPrice: soldPrice || deleteField(), updatedAt: serverTimestamp() })
}

export async function duplicateVehicle(v: Vehicle) {
  const { id: _id, listingNo: _n, createdAt: _c, updatedAt: _u, listedAt: _l, soldAt: _s, soldPrice: _p, images: _i, expertReportUrl: _e, ...rest } = v
  const id = newVehicleId()
  // Fotoğraflar kopyalanmaz: aynı dosyayı iki ilan paylaşırsa birini silmek diğerini bozar.
  await saveVehicle(id, { ...rest, title: `${v.title} (Kopya)`, status: 'draft', featured: false, images: [] }, true)
  return id
}

export async function removeVehicle(v: Vehicle) {
  await Promise.all((v.images ?? []).map((i) => deleteImage(i).catch(() => {})))
  await deleteDoc(doc(db, 'vehicles', v.id))
}

export { uploadImage, uploadPdf, deleteImage } from './media'
