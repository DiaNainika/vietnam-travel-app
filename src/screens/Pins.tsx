import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import PinMap from '../components/PinMap'
import { Header, Section } from '../components/ui'
import { PIN_TYPES } from '../data/pinTypes'
import { db, newId, type Pin, type PinType } from '../db'
import { getOwner } from '../owner'
import { openDirections, openMapAt } from '../openApp'

type Pos = { lat: number; lng: number }

// Distance (Haversine formula) and compass direction between two GPS points.
function distanceKm(a: Pos, b: Pos) {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
function bearing(a: Pos, b: Pos) {
  const φ1 = (a.lat * Math.PI) / 180
  const φ2 = (b.lat * Math.PI) / 180
  const Δλ = ((b.lng - a.lng) * Math.PI) / 180
  const θ = Math.atan2(Math.sin(Δλ) * Math.cos(φ2), Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ))
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((θ * 180) / Math.PI + 360) / 45) % 8]
}
const fmtKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`)

const getPosition = () =>
  new Promise<Pos>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(new Error(e.message || 'Location unavailable')),
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 15000 },
    ),
  )

// Accepts "21.0285, 105.8542" or a Google Maps link containing coordinates.
function parseCoords(text: string): Pos | null {
  const m = text.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{2,3}\.\d+)/)
  return m ? { lat: parseFloat(m[1]), lng: parseFloat(m[2]) } : null
}

function AddPin({ onDone }: { onDone: () => void }) {
  const [label, setLabel] = useState('')
  const [type, setType] = useState<PinType>('parked')
  const [note, setNote] = useState('')
  const [coords, setCoords] = useState('')
  const [msg, setMsg] = useState('')

  const save = async (pos: Pos) => {
    const now = Date.now()
    await db.pins.put({
      id: newId(),
      label: label || PIN_TYPES[type].label,
      type,
      note: note || undefined,
      ...pos,
      by: getOwner() ?? undefined,
      createdAt: now,
      updatedAt: now,
    })
    onDone()
  }

  const here = async () => {
    setMsg('Getting GPS fix…')
    try {
      await save(await getPosition())
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  const fromCoords = async () => {
    const pos = parseCoords(coords)
    if (!pos) return setMsg('Couldn’t read coordinates. Paste like: 21.0285, 105.8542')
    await save(pos)
  }

  return (
    <div className="card form">
      <div className="type-row">
        {(Object.keys(PIN_TYPES) as PinType[]).map((t) => (
          <button key={t} className={`chip ${type === t ? 'on' : ''}`} onClick={() => setType(t)}>
            {PIN_TYPES[t].icon} {PIN_TYPES[t].label}
          </button>
        ))}
      </div>
      <input placeholder="Name (optional)" value={label} onChange={(e) => setLabel(e.target.value)} />
      <input placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <button className="btn" onClick={here}>
        📍 Pin where I am now
      </button>
      <p className="muted">…or paste coordinates or a Google Maps link:</p>
      <input placeholder="21.0285, 105.8542" value={coords} onChange={(e) => setCoords(e.target.value)} />
      <button className="btn ghost" onClick={fromCoords} disabled={!coords}>
        Save from coordinates
      </button>
      {msg && <p className="muted">{msg}</p>}
    </div>
  )
}

function PinRow({ pin, me }: { pin: Pin; me: Pos | null }) {
  const remove = async () => {
    if (!window.confirm(`Delete “${pin.label}”?`)) return
    await db.pins.put({ ...pin, deleted: true, updatedAt: Date.now() })
  }
  return (
    <div className="card pin" id={`pin-${pin.id}`}>
      <div className="pin-head">
        <span className="pin-icon">{PIN_TYPES[pin.type].icon}</span>
        <div className="pin-main">
          <div className="pin-label">{pin.label}</div>
          <div className="muted">
            {new Date(pin.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
            {pin.by ? ` · ${pin.by}` : ''}
            {me ? ` · ${fmtKm(distanceKm(me, pin))} ${bearing(me, pin)}` : ''}
          </div>
          {pin.note && <div className="pin-note">{pin.note}</div>}
        </div>
      </div>
      <div className="row">
        <button className="btn" onClick={() => openDirections(pin)}>
          Navigate
        </button>
        <button className="btn ghost" onClick={() => openMapAt(pin, 16)}>
          Show in Maps
        </button>
        <button className="btn ghost" onClick={remove}>
          Delete
        </button>
      </div>
    </div>
  )
}

export default function Pins() {
  const pins = useLiveQuery(() => db.pins.orderBy('createdAt').reverse().filter((p) => !p.deleted).toArray(), []) ?? []
  const [adding, setAdding] = useState(false)
  const [me, setMe] = useState<Pos | null>(null)
  const [locMsg, setLocMsg] = useState('')

  const refreshMe = async () => {
    setLocMsg('Getting GPS fix…')
    try {
      setMe(await getPosition())
      setLocMsg('')
    } catch (e) {
      setLocMsg((e as Error).message)
    }
  }

  const [selected, setSelected] = useState<Pin | null>(null)

  return (
    <>
      <Header title="Pins" back />
      <main className="page">
        {adding ? (
          <AddPin onDone={() => setAdding(false)} />
        ) : (
          <button className="btn wide" onClick={() => setAdding(true)}>
            ＋ Drop a pin
          </button>
        )}

        <Section title="Map">
          <PinMap pins={pins} onSelect={setSelected} />
          {selected ? (
            <div className="card selected-pin">
              <div className="pin-label">
                {PIN_TYPES[selected.type].icon} {selected.label}
              </div>
              <div className="row">
                <button className="btn" onClick={() => openDirections(selected)}>
                  Navigate in Google Maps
                </button>
                <button className="btn ghost" onClick={() => setSelected(null)}>
                  ✕
                </button>
              </div>
            </div>
          ) : (
            <button className="btn ghost wide" style={{ marginTop: 10 }} onClick={() => openMapAt({ lat: 16.0, lng: 106.5 }, 5)}>
              Open Google Maps
            </button>
          )}
        </Section>

        <Section title={`Our pins (${pins.length})`}>
          <button className="btn ghost" onClick={refreshMe}>
            Show distances from me
          </button>
          {locMsg && <p className="muted">{locMsg}</p>}
          <div style={{ marginTop: 10 }}>
            {pins.map((p) => (
              <PinRow key={p.id} pin={p} me={me} />
            ))}
          </div>
          {pins.length === 0 && <p className="muted">No pins yet.</p>}
        </Section>
      </main>
    </>
  )
}
