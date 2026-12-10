// End-to-end encryption with the browser's built-in Web Crypto.
// The passphrase never leaves the phone. From it we derive an AES-256 key (PBKDF2, 310k rounds),
// and store only the key object, marked non-extractable, in the phone's database.

import { db } from './db'

const SALT = new TextEncoder().encode('vietnam-travel-app/v1') // fixed: both phones must derive the same key
const enc = new TextEncoder()
const dec = new TextDecoder()

export async function deriveKey(passphrase: string): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: SALT, iterations: 310_000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function saveKey(key: CryptoKey) {
  await db.meta.put({ id: 'cryptoKey', value: key })
}

export async function loadKey(): Promise<CryptoKey | undefined> {
  return (await db.meta.get('cryptoKey'))?.value as CryptoKey | undefined
}

const toB64 = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

// Output format: base64(iv) + "." + base64(ciphertext)
export async function encryptBytes(key: CryptoKey, data: Uint8Array): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data as BufferSource)
  return `${toB64(iv)}.${toB64(ct)}`
}

export async function decryptBytes(key: CryptoKey, payload: string): Promise<Uint8Array> {
  const [iv, ct] = payload.split('.')
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(iv) as BufferSource }, key, fromB64(ct) as BufferSource)
  return new Uint8Array(pt)
}

export const encryptJSON = (key: CryptoKey, obj: unknown) => encryptBytes(key, enc.encode(JSON.stringify(obj)))
export const decryptJSON = async <T>(key: CryptoKey, payload: string): Promise<T> =>
  JSON.parse(dec.decode(await decryptBytes(key, payload))) as T
