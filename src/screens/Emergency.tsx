import { useState } from 'react'
import { Header, PhraseCard, Section, ShowCard, VerifyTick } from '../components/ui'
import { CONTACTS, EMERGENCY_NOTES, HELP_CARDS } from '../data/emergency'

type Fix = { lat: number; lng: number; acc: number }

// GPS works from satellites, so this works without mobile data.
function MyLocation() {
  const [fix, setFix] = useState<Fix | null>(null)
  const [err, setErr] = useState('')
  const [show, setShow] = useState(false)

  const locate = () => {
    setErr('Finding you…')
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setFix({ lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.round(p.coords.accuracy) })
        setErr('')
      },
      (e) => setErr(e.message || 'Could not get location'),
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 },
    )
  }

  const coords = fix ? `${fix.lat.toFixed(5)}, ${fix.lng.toFixed(5)}` : ''
  const mapsLink = fix ? `https://www.google.com/maps/search/?api=1&query=${fix.lat},${fix.lng}` : ''

  const share = async () => {
    if (!fix) return
    const text = `We are here: ${coords} ${mapsLink}`
    if (navigator.share) await navigator.share({ text }).catch(() => {})
    else window.location.href = `sms:?&body=${encodeURIComponent(text)}`
  }

  return (
    <div className="card">
      <button className="btn" onClick={locate}>
        📍 Get my location
      </button>
      {err && <p className="muted">{err}</p>}
      {fix && (
        <>
          <p className="coords">{coords}</p>
          <p className="muted">Accuracy ±{fix.acc} m</p>
          <div className="row">
            <button className="btn ghost" onClick={() => setShow(true)}>
              Show to someone
            </button>
            <button className="btn ghost" onClick={share}>
              Share (needs signal)
            </button>
          </div>
        </>
      )}
      {show && fix && (
        <ShowCard vi={['Tôi đang ở đây:', coords]} en={['I am here:', coords]} onClose={() => setShow(false)} />
      )}
    </div>
  )
}

export default function Emergency() {
  return (
    <>
      <Header title="Emergency" back />
      <main className="page">
        <Section title="Call">
          {CONTACTS.map((c) => (
            <div key={c.id} className="card contact">
              <a className="contact-main" href={`tel:${c.number}`}>
                <span className="contact-label">{c.label}</span>
                <span className="contact-num">{c.number}</span>
                {c.note && <span className="muted">{c.note}</span>}
              </a>
              <VerifyTick id={c.id} />
            </div>
          ))}
          {EMERGENCY_NOTES.map((n) => (
            <p key={n} className="note">
              {n}
            </p>
          ))}
        </Section>

        <Section title="Where are we?">
          <MyLocation />
        </Section>

        <Section title="Help cards">
          {HELP_CARDS.map((c) => (
            <PhraseCard key={c.id} id={c.id} en={[c.en]} vi={[c.vi]} />
          ))}
        </Section>

        <Section title="Our medical details">
          <div className="card">
            <p className="muted">Blood group, allergies and medicines for each of us will live in Profile (coming soon).</p>
          </div>
        </Section>
      </main>
    </>
  )
}
