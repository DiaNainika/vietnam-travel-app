// App lock for the Documents wallet: Face ID (via a passkey) or a PIN.
//
// Face ID: we create a passkey for this site on the phone (WebAuthn). Unlocking asks iOS to use it,
// which triggers Face ID. There is no server involved: a successful Face ID check is the unlock.
// PIN: we store only a salted hash (PBKDF2), never the PIN itself.
// This keeps documents away from someone who picks up an unlocked phone; the phone's own passcode
// is still the main protection.

import { db } from './db'

type LockConfig = { faceIdCredential?: string; pinHash?: string; pinSalt?: string }

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b))))
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

export async function getLock(): Promise<LockConfig> {
  return ((await db.meta.get('lock'))?.value as LockConfig) ?? {}
}
const saveLock = (c: LockConfig) => db.meta.put({ id: 'lock', value: c })

export const faceIdSupported = () => !!window.PublicKeyCredential

export async function setupFaceId(): Promise<void> {
  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: 'Vietnam Travel', id: location.hostname },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'documents', displayName: 'Documents wallet' },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 },
      ],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000,
    },
  })) as PublicKeyCredential | null
  if (!cred) throw new Error('Face ID setup was cancelled')
  await saveLock({ ...(await getLock()), faceIdCredential: b64(cred.rawId) })
}

export async function unlockWithFaceId(): Promise<boolean> {
  const { faceIdCredential } = await getLock()
  if (!faceIdCredential) return false
  try {
    const res = await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [{ type: 'public-key', id: unb64(faceIdCredential) }],
        userVerification: 'required',
        timeout: 60000,
      },
    })
    return !!res
  } catch {
    return false
  }
}

async function hashPin(pin: string, salt: Uint8Array) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 200_000, hash: 'SHA-256' }, base, 256)
  return b64(bits)
}

export async function setupPin(pin: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  await saveLock({ ...(await getLock()), pinHash: await hashPin(pin, salt), pinSalt: b64(salt) })
}

export async function unlockWithPin(pin: string): Promise<boolean> {
  const { pinHash, pinSalt } = await getLock()
  if (!pinHash || !pinSalt) return false
  return (await hashPin(pin, unb64(pinSalt))) === pinHash
}
