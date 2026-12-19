// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest'

const h = vi.hoisted(() => ({ user: { getIdToken: async () => 'TOKEN' } as { getIdToken: () => Promise<string> } | null, deleteObject: vi.fn(async () => {}) }))
vi.mock('./lib/firebase', () => ({ auth: { get currentUser() { return h.user } }, storage: {} }))
vi.mock('firebase/storage', () => ({ ref: (_s: unknown, p: string) => ({ p }), uploadBytesResumable: () => ({}), getDownloadURL: async () => '', deleteObject: h.deleteObject }))
import { deleteImage, imgUrl, MediaError, uploadImage, uploadPdf } from './lib/media'

const SIGNED = { cloudName: 'demo', apiKey: '123', timestamp: 1700000000, signature: 'abc', publicId: 'bepcar/vehicles/veh12345/img-aaaaaaaaaaaa', resourceType: 'image' }
let xhrs: FakeXhr[] = []
class FakeXhr {
  static mode: 'ok' | 'reject' | 'network' = 'ok'
  url = ''; form: FormData | null = null; status = 200; responseText = ''
  upload: { onprogress: ((e: { lengthComputable: boolean; loaded: number; total: number }) => void) | null } = { onprogress: null }
  onload: (() => void) | null = null; onerror: (() => void) | null = null
  constructor() { xhrs.push(this) }
  open(_m: string, url: string) { this.url = url }
  send(f: FormData) {
    this.form = f
    queueMicrotask(() => {
      if (FakeXhr.mode === 'network') return this.onerror?.()
      this.upload.onprogress?.({ lengthComputable: true, loaded: 50, total: 100 }); this.upload.onprogress?.({ lengthComputable: true, loaded: 100, total: 100 })
      if (FakeXhr.mode === 'reject') { this.status = 400; this.responseText = JSON.stringify({ error: { message: 'File size too large' } }) }
      else this.responseText = JSON.stringify({ secure_url: `https://res.cloudinary.com/demo/image/upload/v1/${SIGNED.publicId}.webp`, public_id: SIGNED.publicId })
      this.onload?.()
    })
  }
}
const file = () => new File([new Uint8Array(10)], 'araba.jpg', { type: 'image/jpeg' })
let fetchMock: ReturnType<typeof vi.fn>
beforeEach(() => {
  xhrs = []; FakeXhr.mode = 'ok'; h.user = { getIdToken: async () => 'TOKEN' }; h.deleteObject.mockClear()
  fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => SIGNED }))
  vi.stubGlobal('fetch', fetchMock); vi.stubGlobal('XMLHttpRequest', FakeXhr)
})

describe('imgUrl', () => {
  it('Cloudinary adreslerine ölçek ve otomatik biçim/kalite ekler, başkalarına dokunmaz, ikinci kez uygulamaz', () => {
    const u = 'https://res.cloudinary.com/demo/image/upload/v1700/bepcar/vehicles/x/img-1.webp'
    expect(imgUrl(u, 640)).toBe('https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_640/v1700/bepcar/vehicles/x/img-1.webp')
    expect(imgUrl(imgUrl(u, 640), 1600)).toBe(imgUrl(u, 640))
    const fb = 'https://firebasestorage.googleapis.com/v0/b/x/o/a.webp?alt=media'
    expect(imgUrl(fb, 640)).toBe(fb); expect(imgUrl(undefined, 640)).toBe('')
  })
})

describe('Cloudinary yükleme', () => {
  it('imzayı yönetici belirteciyle ister, dosyayı imzalı olarak doğrudan Cloudinary\'ye gönderir ve ilerleme bildirir', async () => {
    const progress: number[] = []
    const img = await uploadImage('veh12345', file(), (p) => progress.push(p))
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/media-sign'); expect(init.headers.Authorization).toBe('Bearer TOKEN'); expect(JSON.parse(init.body)).toEqual({ vehicleId: 'veh12345', kind: 'image' })
    expect(xhrs[0].url).toBe('https://api.cloudinary.com/v1_1/demo/image/upload')
    const f = xhrs[0].form!; expect([f.get('api_key'), f.get('timestamp'), f.get('signature'), f.get('public_id')]).toEqual(['123', '1700000000', 'abc', SIGNED.publicId])
    expect(f.get('file')).toBeInstanceOf(Blob); expect(f.get('api_secret')).toBeNull()     // gizli anahtar istemciye hiç gelmez
    expect(progress).toEqual([50, 100])
    expect(img).toEqual({ url: expect.stringContaining('res.cloudinary.com/demo/image/upload'), path: SIGNED.publicId, provider: 'cloudinary' })
  })
  it('PDF ekspertiz raporu raw olarak yüklenir', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ...SIGNED, resourceType: 'raw', publicId: 'bepcar/vehicles/veh12345/doc-aaaaaaaaaaaa.pdf' }) })
    await uploadPdf('veh12345', new File(['%PDF'], 'rapor.pdf', { type: 'application/pdf' }))
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).kind).toBe('document'); expect(xhrs[0].url).toBe('https://api.cloudinary.com/v1_1/demo/raw/upload')
  })
  it('hata durumları anlaşılır kodlarla bildirilir', async () => {
    h.user = null
    await expect(uploadImage('veh12345', file(), () => {})).rejects.toMatchObject({ code: 'media/unauthorized' })
    h.user = { getIdToken: async () => 'TOKEN' }
    fetchMock.mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({ error: 'Yönetici yetkisi yok.', code: 'forbidden' }) })
    await expect(uploadImage('veh12345', file(), () => {})).rejects.toMatchObject({ code: 'media/unauthorized' })
    fetchMock.mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({ error: 'Cloudinary ayarları eksik.', code: 'not-configured' }) })
    await expect(uploadImage('veh12345', file(), () => {})).rejects.toMatchObject({ code: 'media/not-configured' })
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(uploadImage('veh12345', file(), () => {})).rejects.toMatchObject({ code: 'media/network' })
    FakeXhr.mode = 'reject'; await expect(uploadImage('veh12345', file(), () => {})).rejects.toMatchObject({ code: 'media/upload-failed', message: 'File size too large' })
    FakeXhr.mode = 'network'; await expect(uploadImage('veh12345', file(), () => {})).rejects.toBeInstanceOf(MediaError)
  })
})

describe('silme', () => {
  it('Cloudinary fotoğrafı sunucu fonksiyonuyla, eski Firebase kayıtları Firebase Storage\'dan silinir', async () => {
    await deleteImage({ url: 'u', path: SIGNED.publicId, provider: 'cloudinary' })
    expect(fetchMock.mock.calls[0][0]).toBe('/api/media-delete'); expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ publicId: SIGNED.publicId, resourceType: 'image' }); expect(h.deleteObject).not.toHaveBeenCalled()
    fetchMock.mockClear()
    await deleteImage({ url: 'u', path: 'vehicles/v/images/a.webp' })               // provider alanı olmayan eski kayıt
    expect(h.deleteObject).toHaveBeenCalledTimes(1); expect(fetchMock).not.toHaveBeenCalled()
  })
})
