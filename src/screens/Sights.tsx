import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Header, Section, VerifyTick } from '../components/ui'
import { PLACES, type Activity, type Place } from '../data/sights'
import { db } from '../db'
import { openMapAt } from '../openApp'

// Tick an activity once we've done it (syncs between phones).
function DoneTick({ id }: { id: string }) {
  const t = useLiveQuery(() => db.ticks.get(`done-${id}`), [id])
  const toggle = () => db.ticks.put({ id: `done-${id}`, on: !t?.on, updatedAt: Date.now() })
  return (
    <button className={`chip done ${t?.on ? 'on' : ''}`} onClick={toggle}>
      {t?.on ? '✓ Done' : 'Done?'}
    </button>
  )
}

function ActivityList({ items }: { items: Activity[] }) {
  if (items.length === 0) return <p className="muted">Nothing notable here; save it for the coast.</p>
  return (
    <>
      {items.map((a) => (
        <div key={a.id} className="card activity">
          <div className="activity-head">
            <div className="activity-name">{a.name}</div>
            <DoneTick id={a.id} />
          </div>
          <div className="activity-note">{a.note}</div>
          {a.cost && <div className="activity-cost">{a.cost}</div>}
        </div>
      ))}
    </>
  )
}

function PlaceDetail({ place, onBack }: { place: Place; onBack: () => void }) {
  return (
    <main className="page">
      <button className="btn ghost" onClick={onBack}>
        ‹ All places
      </button>
      <h2 className="place-title">{place.name}</h2>
      <p className="muted">{place.region}</p>
      <p>{place.intro}</p>
      <div className="card">
        <p>
          <strong>Getting there:</strong> {place.getThere}
        </p>
        <p>
          <strong>In December:</strong> {place.december}
        </p>
        <div className="row">
          <button className="btn" onClick={() => openMapAt(place, 12)}>
            Open in Google Maps
          </button>
          <VerifyTick id={`place-${place.id}`} />
        </div>
      </div>
      <Section title="Sights">
        <ActivityList items={place.sights} />
      </Section>
      <Section title="Adventure">
        <ActivityList items={place.adventure} />
      </Section>
      <Section title="Water sports">
        <ActivityList items={place.water} />
      </Section>
      {place.safety.length > 0 && (
        <Section title="Safety">
          <ul className="rules warn">
            {place.safety.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Section>
      )}
    </main>
  )
}

export default function Sights() {
  const [open, setOpen] = useState<string | null>(null)
  const ticks = useLiveQuery(() => db.ticks.toArray(), []) ?? []
  const done = new Set(ticks.filter((t) => t.on).map((t) => t.id))
  const place = PLACES.find((p) => p.id === open)

  return (
    <>
      <Header title="Sights & Adventures" back />
      {place ? (
        <PlaceDetail place={place} onBack={() => setOpen(null)} />
      ) : (
        <main className="page">
          {PLACES.map((p) => {
            const all = [...p.sights, ...p.adventure, ...p.water]
            const n = all.filter((a) => done.has(`done-${a.id}`)).length
            return (
              <button key={p.id} className="card place-card" onClick={() => setOpen(p.id)}>
                <div className="place-name">{p.name}</div>
                <div className="muted">{p.region}</div>
                <div className="place-counts">
                  {p.sights.length} sights · {p.adventure.length} adventure · {p.water.length} water · {n}/{all.length} done
                </div>
              </button>
            )
          })}
          <p className="note">More places will be added as the route firms up.</p>
        </main>
      )}
    </>
  )
}
