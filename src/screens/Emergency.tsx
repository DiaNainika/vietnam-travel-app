import { Header, PhraseCard, Section, VerifyTick } from '../components/ui'
import { CONTACTS, EMERGENCY_NOTES, HELP_CARDS } from '../data/emergency'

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
