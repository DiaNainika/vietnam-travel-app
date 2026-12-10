import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { TRAVELLERS } from '../config'
import { db, type Medical } from '../db'

const FIELDS: [keyof Omit<Medical, 'id' | 'updatedAt'>, string][] = [
  ['bloodGroup', 'Blood group'],
  ['allergies', 'Allergies'],
  ['conditions', 'Conditions'],
  ['medicines', 'Regular medicines'],
  ['emergencyContact', 'Emergency contact (name & number)'],
  ['insurer', 'Insurer'],
  ['policyNo', 'Policy number'],
  ['insuranceHelpline', 'Insurance helpline'],
]

// Read-only view, used in Emergency.
export function MedicalSummary() {
  const recs = useLiveQuery(() => db.medical.toArray(), []) ?? []
  return (
    <>
      {TRAVELLERS.map((t) => {
        const m = recs.find((r) => r.id === t)
        const filled = m && FIELDS.some(([k]) => m[k])
        return (
          <div key={t} className="card">
            <div className="pin-label">{t}</div>
            {!filled && <p className="muted">Not filled in yet. Add it in Profile.</p>}
            {filled &&
              FIELDS.filter(([k]) => m[k]).map(([k, label]) => (
                <div key={k} className="price-row">
                  <span>{label}</span>
                  {k === 'insuranceHelpline' || k === 'emergencyContact' ? (
                    <a className="price" href={`tel:${String(m[k]).replace(/[^\d+]/g, '')}`}>
                      {m[k]}
                    </a>
                  ) : (
                    <span className="price">{m[k]}</span>
                  )}
                </div>
              ))}
          </div>
        )
      })}
    </>
  )
}

// Editable form, used in Profile.
export function MedicalEditor() {
  const recs = useLiveQuery(() => db.medical.toArray(), []) ?? []
  const [who, setWho] = useState<string>(TRAVELLERS[0])
  const current = recs.find((r) => r.id === who)
  const [draft, setDraft] = useState<Partial<Medical>>({})
  const value = (k: keyof Medical) => (draft[k] as string | undefined) ?? (current?.[k] as string | undefined) ?? ''
  const save = async () => {
    await db.medical.put({ ...(current ?? {}), ...draft, id: who, updatedAt: Date.now() } as Medical)
    setDraft({})
  }
  return (
    <div className="card form">
      <div className="row">
        {TRAVELLERS.map((t) => (
          <button
            key={t}
            className={`chip ${who === t ? 'on' : ''}`}
            onClick={() => {
              setWho(t)
              setDraft({})
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {FIELDS.map(([k, label]) => (
        <input key={k} placeholder={label} value={value(k)} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
      ))}
      <button className="btn" onClick={save} disabled={Object.keys(draft).length === 0}>
        Save {who}’s details
      </button>
    </div>
  )
}
