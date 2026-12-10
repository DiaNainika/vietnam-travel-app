// Sync engine: phone ⇄ Supabase relay ⇄ other phone.
//
// How it works (the "postbox" model):
//  1. Every change is saved on the phone first (so the app works offline).
//  2. PUSH: records changed since our last push are encrypted and upserted into public.records.
//  3. PULL: rows changed on the relay since our last pull are decrypted and merged.
//     If both phones changed the same record, the one with the newer updatedAt wins.
// It runs when the app opens, when signal returns, every minute while open, and shortly after any edit.

import { createClient, type Session } from '@supabase/supabase-js'
import { SUPABASE_KEY, SUPABASE_URL } from './config'
import { decryptBytes, decryptJSON, encryptBytes, encryptJSON, loadKey } from './crypto'
import { renderPages } from './docFiles'
import { db, SYNCED, type SyncKind } from './db'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
})

type Row = { id: string; kind: string; payload: string; updated_at: number; deleted: boolean }
type Rec = { id: string; updatedAt: number; deleted?: boolean }

const CLOCK_MARGIN = 10 * 60 * 1000 // tolerate phones whose clocks differ by up to 10 minutes

async function getMeta(id: string, fallback = 0): Promise<number> {
  return ((await db.meta.get(id))?.value as number | undefined) ?? fallback
}
const setMeta = (id: string, value: unknown) => db.meta.put({ id, value })

export type SyncStatus = { state: 'idle' | 'syncing' | 'error' | 'needs-setup'; message?: string; lastSync?: number }
let status: SyncStatus = { state: 'idle' }
const listeners = new Set<(s: SyncStatus) => void>()
const setStatus = (s: SyncStatus) => {
  status = s
  listeners.forEach((l) => l(s))
}
export const getStatus = () => status
export const onStatus = (l: (s: SyncStatus) => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

let running = false

export async function syncNow(): Promise<void> {
  if (running || !navigator.onLine) return
  const key = await loadKey()
  const { data } = await supabase.auth.getSession()
  if (!key || !data.session) {
    setStatus({ state: 'needs-setup', message: 'Sign in and set the passphrase in Profile to sync.' })
    return
  }
  running = true
  setStatus({ ...status, state: 'syncing' })
  try {
    // PUSH
    const lastPush = await getMeta('lastPush')
    const pushStart = Date.now()
    const rows: Row[] = []
    for (const [kind, table] of Object.entries(SYNCED) as [SyncKind, (typeof SYNCED)[SyncKind]][]) {
      const changed = (await table.where('updatedAt').above(lastPush).toArray()) as Rec[]
      for (const rec of changed) {
        rows.push({
          id: `${kind}:${rec.id}`,
          kind,
          payload: await encryptJSON(key, rec),
          updated_at: rec.updatedAt,
          deleted: !!rec.deleted,
        })
      }
    }
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await supabase.from('records').upsert(rows.slice(i, i + 200))
      if (error) throw error
    }
    await setMeta('lastPush', pushStart)

    // PULL
    const lastPull = await getMeta('lastPull')
    const { data: remote, error } = await supabase
      .from('records')
      .select('*')
      .gt('updated_at', Math.max(0, lastPull - CLOCK_MARGIN))
      .order('updated_at')
      .limit(5000)
    if (error) throw error
    let maxSeen = lastPull
    for (const row of (remote ?? []) as Row[]) {
      maxSeen = Math.max(maxSeen, row.updated_at)
      const table = SYNCED[row.kind as SyncKind]
      if (!table) continue
      let rec: Rec
      try {
        rec = await decryptJSON<Rec>(key, row.payload)
      } catch {
        throw new Error('Could not unlock synced data. Check that both phones use the same passphrase.')
      }
      const local = (await table.get(rec.id)) as Rec | undefined
      if (!local || rec.updatedAt > local.updatedAt) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (table as any).put(rec)
      }
    }
    await setMeta('lastPull', maxSeen)
    await syncFiles(key)
    setStatus({ state: 'idle', lastSync: Date.now() })
  } catch (e) {
    setStatus({ state: 'error', message: e instanceof Error ? e.message : String(e), lastSync: status.lastSync })
  } finally {
    running = false
  }
}

// Document files: upload ours that haven't been uploaded; download ones we're missing.
// Stored in the private "docs" bucket as encrypted text, so Supabase only ever sees scrambled bytes.
async function syncFiles(key: CryptoKey) {
  const bucket = supabase.storage.from('docs')
  const docs = await db.docs.toArray()
  for (const doc of docs) {
    const path = `${doc.id}.enc`
    const file = await db.docFiles.get(doc.id)
    if (doc.deleted) {
      if (file) await db.docFiles.delete(doc.id)
      await bucket.remove([path]).catch(() => {})
      continue
    }
    if (file && !file.uploaded) {
      const payload = await encryptBytes(key, new Uint8Array(await file.original.arrayBuffer()))
      const { error } = await bucket.upload(path, new Blob([payload], { type: 'text/plain' }), { upsert: true })
      if (error) throw new Error(`Document upload failed: ${error.message}`)
      await db.docFiles.update(doc.id, { uploaded: true })
    } else if (!file) {
      const { data, error } = await bucket.download(path)
      if (error || !data) continue // not uploaded yet by the other phone
      const bytes = await decryptBytes(key, await data.text())
      const mime = doc.fileType === 'pdf' ? 'application/pdf' : 'image/jpeg'
      const original = new Blob([bytes as BlobPart], { type: mime })
      await db.docFiles.put({ id: doc.id, original, pages: await renderPages(original, doc.fileType), uploaded: true })
    }
  }
}

let timer: number | undefined
// Call after any local edit: syncs a couple of seconds later (batches quick edits together).
export function scheduleSync() {
  window.clearTimeout(timer)
  timer = window.setTimeout(syncNow, 2000)
}

export function startSync() {
  syncNow()
  window.addEventListener('online', () => syncNow())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncNow()
  })
  window.setInterval(() => {
    if (document.visibilityState === 'visible') syncNow()
  }, 60_000)
  // Any write to a synced table triggers a sync shortly after.
  for (const table of Object.values(SYNCED)) {
    table.hook('creating', () => scheduleSync())
    table.hook('updating', () => scheduleSync())
  }
}

export async function getSession(): Promise<Session | null> {
  return (await supabase.auth.getSession()).data.session
}
