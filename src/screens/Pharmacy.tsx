import { Header, PhraseCard, Section } from '../components/ui'
import { PHARMACY_CARDS, PHARMACY_WHERE, SEE_A_DOCTOR } from '../data/pharmacy'

export default function Pharmacy() {
  return (
    <>
      <Header title="Pharmacy" back />
      <main className="page">
        <PhraseCard id="ph-where" title="Find one" en={[PHARMACY_WHERE.en]} vi={[PHARMACY_WHERE.vi]} />
        <p className="note">Pharmacies are signed “Nhà thuốc” or “Quầy thuốc”. Follow the pack or the pharmacist for doses.</p>

        <Section title="Symptom → what to ask for">
          {PHARMACY_CARDS.map((c) => (
            <PhraseCard
              key={c.id}
              id={c.id}
              title={c.symptom}
              en={[`Ask for: ${c.askFor}`]}
              vi={[c.vi]}
            />
          ))}
        </Section>

        <Section title="See a doctor instead if…">
          <ul className="rules warn">
            {SEE_A_DOCTOR.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Section>
      </main>
    </>
  )
}
