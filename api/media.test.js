// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'
import { createHash } from 'node:crypto'
import { SignJWT, generateKeyPair, createLocalJWKSet, exportJWK } from 'jose'
import { signCloudinary, verifyAdmin, handleSign, handleDelete, PUBLIC_ID, newPublicId } from './_lib.js'

const PROJECT = 'berat-bbd35'
const env = { CLOUDINARY_CLOUD_NAME: 'demo-cloud', CLOUDINARY_API_KEY: '123456', CLOUDINARY_API_SECRET: 'sekret', VITE_FIREBASE_PROJECT_ID: PROJECT }
const { publicKey, privateKey } = await generateKeyPair('RS256')
const jwk = { ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }
const jwks = createLocalJWKSet({ keys: [jwk] })
const token = (claims = {}, o = {}) => new SignJWT({ admin: true, ...claims }).setProtectedHeader({ alg: 'RS256', kid: 'k1' })
  .setIssuer(o.iss ?? `https://securetoken.google.com/${PROJECT}`).setAudience(o.aud ?? PROJECT).setIssuedAt().setExpirationTime(o.exp ?? '1h').sign(privateKey)
const res = () => { const r = { code: 0, headers: {}, body: null, status(c) { r.code = c; return r }, setHeader(k, v) { r.headers[k] = v; return r }, json(b) { r.body = b; return r } }; return r }
const req = (body, auth, method = 'POST') => ({ method, headers: { authorization: auth }, body })

describe('imza', () => {
  it('Cloudinary imzası alfabetik sıralı parametreler + gizli anahtar üzerinden SHA-1', () => {
    const expected = createHash('sha1').update('public_id=bepcar/x&timestamp=1700000000sekret').digest('hex')
    expect(signCloudinary({ timestamp: 1700000000, public_id: 'bepcar/x' }, 'sekret')).toBe(expected)
  })
  it('üretilen kimlikler doğrulama kalıbına uyar; keyfi yollar uymaz', () => {
    expect(PUBLIC_ID.test(newPublicId('abcDEF123456', 'image'))).toBe(true)
    expect(PUBLIC_ID.test(newPublicId('abcDEF123456', 'document'))).toBe(true)
    for (const bad of ['../../etc/passwd', 'bepcar/vehicles/../x/img-aaaaaaaaaaaa', 'baska/klasor/img-aaaaaaaaaaaa', 'bepcar/vehicles/abc/img-aaaaaaaaaaaa']) expect(PUBLIC_ID.test(bad)).toBe(false)
  })
})

describe('yönetici doğrulama', () => {
  it('geçerli yönetici belirteci kabul edilir', async () => { expect((await verifyAdmin(`Bearer ${await token()}`, { projectId: PROJECT, jwks })).admin).toBe(true) })
  it('yönetici olmayan, yanlış proje, süresi dolmuş, imzasız veya başlıksız istek reddedilir', async () => {
    const bad = async (h) => verifyAdmin(h, { projectId: PROJECT, jwks }).then(() => 'kabul', (e) => e.status)
    expect(await bad(`Bearer ${await token({ admin: false })}`)).toBe(403)
    expect(await bad(`Bearer ${await new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(`https://securetoken.google.com/${PROJECT}`).setAudience(PROJECT).setExpirationTime('1h').sign(privateKey)}`)).toBe(403)
    expect(await bad(`Bearer ${await token({}, { aud: 'baska-proje' })}`)).toBe(401)
    expect(await bad(`Bearer ${await token({}, { iss: 'https://sahte.example/x' })}`)).toBe(401)
    expect(await bad(`Bearer ${await token({}, { exp: Math.floor(Date.now() / 1000) - 60 })}`)).toBe(401)
    const other = await generateKeyPair('RS256')
    const forged = await new SignJWT({ admin: true }).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(`https://securetoken.google.com/${PROJECT}`).setAudience(PROJECT).setExpirationTime('1h').sign(other.privateKey)
    expect(await bad(`Bearer ${forged}`)).toBe(401)
    expect(await bad(undefined)).toBe(401)
  })
})

describe('/api/media-sign', () => {
  it('yönetici için geçerli imza döner ve gizli anahtar yanıtta bulunmaz', async () => {
    const r = res(); await handleSign(req({ vehicleId: 'veh12345', kind: 'image' }, `Bearer ${await token()}`), r, { env, jwks, now: () => 1700000000000 })
    expect(r.code).toBe(200)
    expect(r.body).toMatchObject({ cloudName: 'demo-cloud', apiKey: '123456', timestamp: 1700000000, resourceType: 'image' })
    expect(PUBLIC_ID.test(r.body.publicId)).toBe(true); expect(r.body.publicId.startsWith('bepcar/vehicles/veh12345/img-')).toBe(true)
    expect(r.body.signature).toBe(signCloudinary({ public_id: r.body.publicId, timestamp: 1700000000 }, 'sekret'))
    expect(JSON.stringify(r.body)).not.toContain('sekret')
    const d = res(); await handleSign(req({ vehicleId: 'veh12345', kind: 'document' }, `Bearer ${await token()}`), d, { env, jwks })
    expect(d.body.resourceType).toBe('raw'); expect(d.body.publicId.endsWith('.pdf')).toBe(true)
  })
  it('yetkisiz, hatalı girdi ve eksik yapılandırma reddedilir', async () => {
    const t = await token()
    const run = async (body, auth, e = env, method) => { const r = res(); await handleSign(req(body, auth, method), r, { env: e, jwks }); return r }
    expect((await run({ vehicleId: 'veh12345', kind: 'image' }, undefined)).code).toBe(401)
    expect((await run({ vehicleId: 'veh12345', kind: 'image' }, `Bearer ${await token({ admin: false })}`)).code).toBe(403)
    expect((await run({ vehicleId: '../../x', kind: 'image' }, `Bearer ${t}`)).code).toBe(400)
    expect((await run({ vehicleId: 'veh12345', kind: 'video' }, `Bearer ${t}`)).code).toBe(400)
    expect((await run({ vehicleId: 'veh12345', kind: 'image' }, `Bearer ${t}`, { ...env, CLOUDINARY_API_SECRET: '' })).code).toBe(500)
    expect((await run({ vehicleId: 'veh12345', kind: 'image' }, `Bearer ${t}`, env, 'GET')).code).toBe(405)
  })
})

describe('/api/media-delete', () => {
  it('yalnızca kendi biçimimizdeki kimlikleri, imzalı istekle siler', async () => {
    const t = await token(); const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ result: 'ok' }) }))
    const pid = newPublicId('veh12345', 'image'); const r = res()
    await handleDelete(req({ publicId: pid, resourceType: 'image' }, `Bearer ${t}`), r, { env, jwks, fetch, now: () => 1700000000000 })
    expect(r.code).toBe(200); expect(fetch).toHaveBeenCalledTimes(1)
    const [url, init] = fetch.mock.calls[0]; const sent = Object.fromEntries(init.body)
    expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/image/destroy')
    expect(sent).toMatchObject({ public_id: pid, api_key: '123456', invalidate: 'true', timestamp: '1700000000' })
    expect(sent.signature).toBe(signCloudinary({ invalidate: 'true', public_id: pid, timestamp: 1700000000 }, 'sekret'))
    const evil = res(); await handleDelete(req({ publicId: 'baska/hesap/dosya', resourceType: 'image' }, `Bearer ${t}`), evil, { env, jwks, fetch })
    expect(evil.code).toBe(400); expect(fetch).toHaveBeenCalledTimes(1)                      // keyfi dosya için Cloudinary'ye istek gitmedi
    const anon = res(); await handleDelete(req({ publicId: pid, resourceType: 'image' }, undefined), anon, { env, jwks, fetch })
    expect(anon.code).toBe(401); expect(fetch).toHaveBeenCalledTimes(1)
  })
})
