import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage'
import { auth, storage } from './firebase'
import type { VehicleImage } from '../types'

/**
 * Fotoğraf/belge depolama: varsayılan Cloudinary (ücretsiz plan, kart gerekmez; imzayı Vercel fonksiyonları verir).
 * VITE_MEDIA_PROVIDER=firebase yapılırsa Firebase Storage kullanılır (Blaze plan gerekebilir).
 */
export const mediaProvider: 'cloudinary' | 'firebase' = import.meta.env.VITE_MEDIA_PROVIDER === 'firebase' ? 'firebase' : 'cloudinary'

export class MediaError extends Error { constructor(message: string, public code: string) { super(message) } }

/** Yüklemeden önce 1920px'e küçültüp WebP'ye çevirir (depolama ve trafik kotasını korur). */
export async function compress(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file)
    const k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas')
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', 0.82))
    return blob && blob.size < file.size ? blob : file
  } catch { return file }
}

/** Cloudinary görsel adresine ölçek ve otomatik biçim/kalite ekler; diğer adreslere dokunmaz. */
export function imgUrl(url: string | undefined, width: number): string {
  if (!url) return ''
  const m = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!f_auto|q_auto|w_)(.+)$/.exec(url)
  return m ? `${m[1]}f_auto,q_auto,w_${width}/${m[2]}` : url
}

async function api<T>(path: string, body: unknown): Promise<T> {
  const user = auth.currentUser
  if (!user) throw new MediaError('Oturum açık değil.', 'media/unauthorized')
  let res: Response
  try { res = await fetch(`/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify(body) }) }
  catch { throw new MediaError('Sunucuya ulaşılamadı.', 'media/network') }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new MediaError(data?.error ?? 'İstek başarısız.', res.status === 401 || res.status === 403 ? 'media/unauthorized' : data?.code === 'not-configured' ? 'media/not-configured' : 'media/server')
  return data as T
}

interface Signed { cloudName: string; apiKey: string; timestamp: number; signature: string; publicId: string; resourceType: 'image' | 'raw' }

function postToCloudinary(s: Signed, file: Blob, onProgress?: (pct: number) => void): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    form.append('file', file); form.append('api_key', s.apiKey); form.append('timestamp', String(s.timestamp)); form.append('signature', s.signature); form.append('public_id', s.publicId)
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${s.cloudName}/${s.resourceType}/upload`)
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100)) }
    xhr.onerror = () => reject(new MediaError('Yükleme sırasında bağlantı kesildi.', 'media/network'))
    xhr.onload = () => {
      let out: { secure_url?: string; public_id?: string; error?: { message?: string } } = {}
      try { out = JSON.parse(xhr.responseText) } catch { /* boş yanıt */ }
      if (xhr.status >= 200 && xhr.status < 300 && out.secure_url && out.public_id) resolve({ secure_url: out.secure_url, public_id: out.public_id })
      else reject(new MediaError(out.error?.message ?? 'Cloudinary yüklemeyi reddetti.', 'media/upload-failed'))
    }
    xhr.send(form)
  })
}

export async function uploadImage(vehicleId: string, file: File, onProgress: (pct: number) => void): Promise<VehicleImage> {
  const blob = await compress(file)
  if (mediaProvider === 'cloudinary') {
    const s = await api<Signed>('media-sign', { vehicleId, kind: 'image' })
    const r = await postToCloudinary(s, blob, onProgress)
    return { url: r.secure_url, path: r.public_id, provider: 'cloudinary' }
  }
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg'
  const path = `vehicles/${vehicleId}/images/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const task = uploadBytesResumable(ref(storage, path), blob, { contentType: blob.type })
  await new Promise<void>((res, rej) => task.on('state_changed', (s) => onProgress(Math.round((s.bytesTransferred / s.totalBytes) * 100)), rej, () => res()))
  return { url: await getDownloadURL(task.snapshot.ref), path, provider: 'firebase' }
}

export async function uploadPdf(vehicleId: string, file: File): Promise<string> {
  if (mediaProvider === 'cloudinary') {
    const s = await api<Signed>('media-sign', { vehicleId, kind: 'document' })
    return (await postToCloudinary(s, file)).secure_url
  }
  const path = `vehicles/${vehicleId}/documents/${Date.now()}-expert.pdf`
  const task = uploadBytesResumable(ref(storage, path), file, { contentType: 'application/pdf' })
  await new Promise<void>((res, rej) => task.on('state_changed', undefined, rej, () => res()))
  return getDownloadURL(task.snapshot.ref)
}

/** Fotoğrafı kaydedildiği sağlayıcıdan siler (eski kayıtlar provider alanı olmadığı için Firebase sayılır). */
export async function deleteImage(img: VehicleImage): Promise<void> {
  if (img.provider === 'cloudinary') { await api('media-delete', { publicId: img.path, resourceType: 'image' }); return }
  await deleteObject(ref(storage, img.path)).catch(() => {})
}
