import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Header, Section, ShowCard } from '../components/ui'
import { db, newId, type Stay } from '../db'
import { openDirections, openMapAt } from '../openApp'
import Checkout from '../components/Checkout'

const today = () => new Date().toISOString().slice(0, 10)

function parseCoords(text: string) {
  const m = text.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{2,3}\.\d+)/)
  return m ? { lat: parseFloat(m[1]), lng: parseFloat(m[2]) } : null
}

function StayForm({ stay, onDone }: { stay?: Stay; onDone: () => void }) {
  const [f, setF] = useState({
    name: stay?.name ?? '',
    address: stay?.address ?? '',
    phone: stay?.phone ?? '',
    checkIn: stay?.checkIn ?? '',
    checkOut: stay?.checkOut ?? '',
    coords: stay?.lat ? `${stay.lat}, ${stay.lng}` : '',
    note: stay?.note ?? '',
  })
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  const save = async () => {
    const pos = parseCoords(f.coords)
    await db.stays.put({
      id: stay?.id ?? newId(),
      name: f.name,
      address: f.address,
      phone: f.phone || undefined,
      checkIn: f.checkIn || undefined,
      checkOut: f.checkOut || undefined,
      lat: pos?.lat,
      lng: pos?.lng,
      note: f.note || undefined,
      updatedAt: Date.now(),
    })
    onDone()
  }

  return (
    <div className="card form">
      <input placeholder="Hotel / homestay name" value={f.name} onChange={set('name')} />
      <textarea placeholder="Address, copied from the booking (Vietnamese is best)" rows={3} value={f.address} onChange={set('address')} />
      <input placeholder="Phone" type="tel" value={f.phone} onChange={set('phone')} />
      <label className="muted">Check-in</label>
      <input type="date" value={f.checkIn} onChange={set('checkIn')} />
      <label className="muted">Check-out</label>
      <input type="date" value={f.checkOut} onChange={set('checkOut')} />
      <input placeholder="Coordinates or Google Maps link (optional)" value={f.coords} onChange={set('coords')} />
      <input placeholder="Note, e.g. booking ref (optional)" value={f.note} onChange={set('note')} />
      <div className="row">
        <button className="btn" onClick={save} disabled={!f.name || !f.address}>
          Save
        </button>
        <button className="btn ghost" onClick={onDone}>
          Cancel
        </button>
      </div>
    </div>
  )
}

function StayCard({ stay, current }: { stay: Stay; current: boolean }) {
  const [show, setShow] = useState(false)
  const [edit, setEdit] = useState(false)
  if (edit) return <StayForm stay={stay} onDone={() => setEdit(false)} />
  const pos = stay.lat != null && stay.lng != null ? { lat: stay.lat, lng: stay.lng } : null
  const remove = async () => {
    if (window.confirm(`Delete ${stay.name}?`)) await db.stays.put({ ...stay, deleted: true, updatedAt: Date.now() })
  }
  return (
    <div className={`card stay ${current ? 'current' : ''}`}>
      {current && <div className="badge static">Tonight</div>}
      <div className="pin-label">{stay.name}</div>
      <div className="muted">
        {stay.checkIn ?? '?'} → {stay.checkOut ?? '?'}
      </div>
      <div className="stay-address">{stay.address}</div>
      {stay.note && <div className="muted">{stay.note}</div>}
      <div className="row">
        <button className="btn" onClick={() => setShow(true)}>
          🚕 Show driver
        </button>
        {pos && (
          <button className="btn ghost" onClick={() => openDirections(pos)}>
            Navigate
          </button>
        )}
        {stay.phone && (
          <a className="btn ghost" href={`tel:${stay.phone}`}>
            Call
          </a>
        )}
      </div>
      <div className="row small-actions">
        {pos && (
          <button className="link" onClick={() => openMapAt(pos, 16)}>
            Map
          </button>
        )}
        <button className="link" onClick={() => setEdit(true)}>
          Edit
        </button>
        <button className="link" onClick={remove}>
          Delete
        </button>
      </div>
      {show && (
        <ShowCard
          vi={['Làm ơn đưa tôi đến địa chỉ này:', stay.name, stay.address]}
          en={['Please take me to this address:', stay.name]}
          onClose={() => setShow(false)}
        />
      )}
    </div>
  )
}

export default function Stays() {
  const stays =
    useLiveQuery(() => db.stays.toArray().then((a) => a.filter((s) => !s.deleted).sort((x, y) => (x.checkIn ?? '').localeCompare(y.checkIn ?? ''))), []) ?? []
  const [adding, setAdding] = useState(false)
  const t = today()
  const isCurrent = (s: Stay) => !!s.checkIn && s.checkIn <= t && (!s.checkOut || s.checkOut > t)

  return (
    <>
      <Header title="Where we’re staying" back />
      <main className="page">
        <Checkout />
        <div style={{ height: 12 }} />
        {adding ? (
          <StayForm onDone={() => setAdding(false)} />
        ) : (
          <button className="btn wide" onClick={() => setAdding(true)}>
            ＋ Add a stay
          </button>
        )}
        <Section title={`Stays (${stays.length})`}>
          {stays.map((s) => (
            <StayCard key={s.id} stay={s} current={isCurrent(s)} />
          ))}
          {stays.length === 0 && <p className="muted">Add each booking here. Tip: copy the address from the booking app in Vietnamese.</p>}
        </Section>
      </main>
    </>
  )
}
