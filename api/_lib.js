// Cloudinary imzalı yükleme için ortak sunucu kodu (Vercel fonksiyonları). Alt çizgiyle başlayan dosya yol olarak yayınlanmaz.
import { createHash, randomBytes } from 'node:crypto'
import { createRemoteJWKSet, jwtVerify } from 'jose'

export const defaultJwks = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'))

/** Cloudinary imzası: parametreler alfabetik sıralanır, API gizli anahtarı eklenir, SHA-1. */
export function signCloudinary(params, secret) {
  const base = Object.keys(params).filter((k) => params[k] !== undefined && params[k] !== '').sort().map((k) => `${k}=${params[k]}`).join('&')
  return createHash('sha1').update(base + secret).digest('hex')
}

/** Authorization: Bearer <Firebase ID token>. İmza, süre, yayıncı, hedef kitle ve `admin` yetkisi doğrulanır. */
export async function verifyAdmin(authHeader, { projectId, jwks = defaultJwks }) {
  const m = /^Bearer (.+)$/.exec(authHeader ?? '')
  if (!m) throw httpError(401, 'unauthorized', 'Oturum bilgisi yok.')
  let payload
  try { ({ payload } = await jwtVerify(m[1], jwks, { issuer: `https://securetoken.google.com/${projectId}`, audience: projectId })) }
  catch { throw httpError(401, 'unauthorized', 'Oturum doğrulanamadı.') }
  if (payload.admin !== true) throw httpError(403, 'forbidden', 'Yönetici yetkisi yok.')
  return payload
}

export const httpError = (status, code, message) => Object.assign(new Error(message), { status, code })
export const validVehicleId = (s) => typeof s === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(s)
// Sunucu yalnızca kendi ürettiği biçimdeki kimliklere dokunur; istemci keyfi yol gönderemez.
export const PUBLIC_ID = /^bepcar\/vehicles\/[A-Za-z0-9_-]{6,64}\/(img|doc)-[a-f0-9]{12}(\.pdf)?$/
export const newPublicId = (vehicleId, kind) => `bepcar/vehicles/${vehicleId}/${kind === 'document' ? 'doc' : 'img'}-${randomBytes(6).toString('hex')}${kind === 'document' ? '.pdf' : ''}`

function config(env) {
  const cloudName = env.CLOUDINARY_CLOUD_NAME, apiKey = env.CLOUDINARY_API_KEY, secret = env.CLOUDINARY_API_SECRET
  const projectId = env.FIREBASE_PROJECT_ID || env.VITE_FIREBASE_PROJECT_ID
  if (!cloudName || !apiKey || !secret || !projectId) throw httpError(500, 'not-configured', 'Cloudinary ayarları eksik.')
  return { cloudName, apiKey, secret, projectId }
}

const send = (res, status, body) => { res.status(status).setHeader('Cache-Control', 'no-store'); res.json(body) }
const fail = (res, e) => send(res, e.status ?? 500, { error: e.message, code: e.code ?? 'error' })

/** POST {vehicleId, kind:'image'|'document'} → yükleme imzası. */
export async function handleSign(req, res, deps = {}) {
  try {
    if (req.method !== 'POST') throw httpError(405, 'method', 'Yalnızca POST.')
    const env = deps.env ?? process.env; const c = config(env)
    await verifyAdmin(req.headers?.authorization, { projectId: c.projectId, jwks: deps.jwks })
    const { vehicleId, kind } = req.body ?? {}
    if (!validVehicleId(vehicleId)) throw httpError(400, 'bad-request', 'Geçersiz araç kimliği.')
    if (kind !== 'image' && kind !== 'document') throw httpError(400, 'bad-request', 'Geçersiz tür.')
    const publicId = newPublicId(vehicleId, kind); const timestamp = Math.floor((deps.now?.() ?? Date.now()) / 1000)
    const signature = signCloudinary({ public_id: publicId, timestamp }, c.secret)
    send(res, 200, { cloudName: c.cloudName, apiKey: c.apiKey, timestamp, signature, publicId, resourceType: kind === 'document' ? 'raw' : 'image' })
  } catch (e) { fail(res, e) }
}

/** POST {publicId, resourceType} → Cloudinary'den siler (CDN önbelleği de geçersiz kılınır). */
export async function handleDelete(req, res, deps = {}) {
  try {
    if (req.method !== 'POST') throw httpError(405, 'method', 'Yalnızca POST.')
    const env = deps.env ?? process.env; const c = config(env)
    await verifyAdmin(req.headers?.authorization, { projectId: c.projectId, jwks: deps.jwks })
    const { publicId, resourceType } = req.body ?? {}
    if (typeof publicId !== 'string' || !PUBLIC_ID.test(publicId)) throw httpError(400, 'bad-request', 'Geçersiz dosya kimliği.')
    if (resourceType !== 'image' && resourceType !== 'raw') throw httpError(400, 'bad-request', 'Geçersiz tür.')
    const timestamp = Math.floor((deps.now?.() ?? Date.now()) / 1000)
    const params = { invalidate: 'true', public_id: publicId, timestamp }
    const body = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), api_key: c.apiKey, signature: signCloudinary(params, c.secret) })
    const r = await (deps.fetch ?? fetch)(`https://api.cloudinary.com/v1_1/${c.cloudName}/${resourceType}/destroy`, { method: 'POST', body })
    const out = await r.json().catch(() => ({}))
    if (!r.ok) throw httpError(502, 'upstream', out?.error?.message ?? 'Cloudinary silme isteği başarısız.')
    send(res, 200, { ok: true, result: out.result })
  } catch (e) { fail(res, e) }
}
