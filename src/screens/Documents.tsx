import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Header, Section } from '../components/ui'
import { db, newId, type Doc } from '../db'
import { renderPages, shrinkImage } from '../docFiles'
import { faceIdSupported, getLock, setupFaceId, setupPin, unlockWithFaceId, unlockWithPin } from '../lock'
import { getOwner } from '../owner'

const OWNERS = ['Dia', 'Adi', 'Both']
const SUGGESTED = ['Passport', 'eVisa', 'Travel insurance', 'Flight ticket', 'Driving licence', 'Scuba certificate', 'Hotel booking']

// Unlock lasts until the app goes to the background.
let unlocked = false
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') unlocked = false
})

function LockGate({ onUnlock }: { onUnlock: () => void }) {
  const [cfg, setCfg] = useState<{ faceIdCredential?: string; pinHash?: string } | null>(null)
  const [pin, setPin] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    getLock().then(setCfg)
  }, [])
  if (!cfg) return null
  const hasLock = !!(cfg.faceIdCredential || cfg.pinHash)

  const faceId = async () => {
    if (await unlockWithFaceId()) onUnlock()
    else setMsg('Face ID didn’t unlock. Try again or use your PIN.')
  }
  const tryPin = async () => {
    if (await unlockWithPin(pin)) onUnlock()
    else setMsg('Wrong PIN.')
    setPin('')
  }
  const createLock = async () => {
    if (!/^\d{4,8}$/.test(pin)) return setMsg('Choose a PIN of 4–8 digits (backup for when Face ID fails).')
    await setupPin(pin)
    setPin('')
    if (faceIdSupported()) {
      try {
        await setupFaceId()
      } catch {
        setMsg('PIN saved. Face ID setup was skipped; you can still use the PIN.')
      }
    }
    onUnlock()
  }

  return (
    <main className="page">
      <div className="card form lock">
        <div className="lock-icon">🔒</div>
        {hasLock ? (
          <>
            <p>Documents are locked.</p>
            {cfg.faceIdCredential && (
              <button className="btn" onClick={faceId}>
                Unlock with Face ID
              </button>
            )}
            <input type="password" inputMode="numeric" placeholder="PIN" value={pin} onChange={(e) => setPin(e.target.value)} />
            <button className="btn ghost" onClick={tryPin} disabled={!pin}>
              Unlock with PIN
            </button>
          </>
        ) : (
          <>
            <p>Set up a lock for your documents on this phone: a PIN, then Face ID.</p>
            <input type="password" inputMode="numeric" placeholder="Choose a 4–8 digit PIN" value={pin} onChange={(e) => setPin(e.target.value)} />
            <button className="btn" onClick={createLock} disabled={!pin}>
              Set up lock
            </button>
          </>
        )}
        {msg && <p className="muted">{msg}</p>}
      </div>
    </main>
  )
}

function AddDoc({ onDone }: { onDone: () => void }) {
  const [owner, setOwner] = useState<string>(getOwner() ?? 'Dia')
  const [label, setLabel] = useState('')
  const [expiry, setExpiry] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [msg, setMsg] = useState('')

  const save = async () => {
    if (!file) return
    setMsg('Preparing file…')
    try {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      const fileType = isPdf ? 'pdf' : 'image'
      const original = isPdf ? file : await shrinkImage(file)
      const pages = await renderPages(original, fileType)
      const id = newId()
      await db.docFiles.put({ id, original, pages, uploaded: false })
      await db.docs.put({ id, owner, label: label || file.name, expiry: expiry || undefined, fileType, fileName: file.name, updatedAt: Date.now() })
      onDone()
    } catch (e) {
      setMsg(`Couldn’t read that file: ${(e as Error).message}`)
    }
  }

  return (
    <div className="card form">
      <div className="row">
        {OWNERS.map((o) => (
          <button key={o} className={`chip ${owner === o ? 'on' : ''}`} onClick={() => setOwner(o)}>
            {o}
          </button>
        ))}
      </div>
      <input list="doc-labels" placeholder="What is it? e.g. Passport" value={label} onChange={(e) => setLabel(e.target.value)} />
      <datalist id="doc-labels">
        {SUGGESTED.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <label className="muted">Expiry date (optional)</label>
      <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} />
      <input type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <div className="row">
        <button className="btn" onClick={save} disabled={!file}>
          Save document
        </button>
        <button className="btn ghost" onClick={onDone}>
          Cancel
        </button>
      </div>
      {msg && <p className="muted">{msg}</p>}
    </div>
  )
}

function Viewer({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const file = useLiveQuery(() => db.docFiles.get(doc.id), [doc.id])
  const [urls, setUrls] = useState<string[]>([])
  useEffect(() => {
    if (!file) return
    const u = file.pages.map((p) => URL.createObjectURL(p))
    setUrls(u)
    return () => u.forEach(URL.revokeObjectURL)
  }, [file])

  const share = async () => {
    if (!file) return
    const f = new File([file.original], doc.fileName, { type: file.original.type })
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: doc.label }).catch(() => {})
    else alert('Sharing isn’t supported here.')
  }

  return (
    <div className="viewer">
      <div className="viewer-bar">
        <button className="btn ghost" onClick={onClose}>
          ‹ Back
        </button>
        <span className="viewer-title">{doc.label}</span>
        <button className="btn ghost" onClick={share}>
          Share
        </button>
      </div>
      <div className="viewer-pages">
        {!file && <p className="muted">This file hasn’t downloaded to this phone yet. Open the app with signal to sync.</p>}
        {urls.map((u, i) => (
          <img key={u} src={u} alt={`${doc.label} page ${i + 1}`} />
        ))}
      </div>
    </div>
  )
}

const monthsUntil = (d: string) => (new Date(d).getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30.4)

function DocRow({ doc, onOpen }: { doc: Doc; onOpen: () => void }) {
  const hasFile = useLiveQuery(() => db.docFiles.get(doc.id).then((f) => !!f), [doc.id])
  const remove = async () => {
    if (window.confirm(`Delete ${doc.label} from both phones?`)) await db.docs.put({ ...doc, deleted: true, updatedAt: Date.now() })
  }
  const m = doc.expiry ? monthsUntil(doc.expiry) : null
  return (
    <div className="card doc">
      <button className="doc-main" onClick={onOpen}>
        <span className="doc-icon">{doc.fileType === 'pdf' ? '📄' : '🖼️'}</span>
        <span>
          <span className="pin-label">{doc.label}</span>
          <span className="muted doc-meta">
            {doc.expiry ? `Expires ${doc.expiry}` : 'No expiry'}
            {hasFile === false ? ' · not on this phone yet' : ''}
          </span>
          {m !== null && m < 6 && <span className="doc-warn">{m < 0 ? 'Expired!' : 'Expires within 6 months'}</span>}
        </span>
      </button>
      <button className="link" onClick={remove}>
        Delete
      </button>
    </div>
  )
}

export default function Documents() {
  const [isUnlocked, setUnlocked] = useState(unlocked)
  const [adding, setAdding] = useState(false)
  const [viewing, setViewing] = useState<Doc | null>(null)
  const docs = useLiveQuery(() => db.docs.toArray().then((d) => d.filter((x) => !x.deleted)), []) ?? []

  useEffect(() => {
    const relock = () => {
      if (document.visibilityState === 'hidden') {
        setUnlocked(false)
        setViewing(null)
      }
    }
    document.addEventListener('visibilitychange', relock)
    return () => document.removeEventListener('visibilitychange', relock)
  }, [])

  if (!isUnlocked)
    return (
      <>
        <Header title="Documents" back />
        <LockGate
          onUnlock={() => {
            unlocked = true
            setUnlocked(true)
          }}
        />
      </>
    )

  if (viewing) return <Viewer doc={viewing} onClose={() => setViewing(null)} />

  return (
    <>
      <Header title="Documents" back />
      <main className="page">
        {adding ? (
          <AddDoc onDone={() => setAdding(false)} />
        ) : (
          <button className="btn wide" onClick={() => setAdding(true)}>
            ＋ Add a document
          </button>
        )}
        {OWNERS.map((o) => {
          const mine = docs.filter((d) => d.owner === o)
          if (mine.length === 0) return null
          return (
            <Section key={o} title={o}>
              {mine.map((d) => (
                <DocRow key={d.id} doc={d} onOpen={() => setViewing(d)} />
              ))}
            </Section>
          )
        })}
        {docs.length === 0 && !adding && (
          <p className="muted" style={{ marginTop: 16 }}>
            Add photos or PDFs of passports, eVisas, insurance and bookings. They stay on your phones and sync between you, encrypted.
          </p>
        )}
      </main>
    </>
  )
}
