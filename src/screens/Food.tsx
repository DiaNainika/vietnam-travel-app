import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Header, PhraseCard, Section } from '../components/ui'
import { db } from '../db'
import { DISHES, FOOD_CARDS, FOOD_RULES, type Dish, type Safety } from '../data/food'

const SAFETY_LABEL: Record<Safety, string> = { yes: '✅', ask: '⚠️', no: '❌' }

function DishRow({ dish, tick }: { dish: Dish; tick?: { dia: boolean; partner: boolean } }) {
  const [open, setOpen] = useState(false)
  const toggle = async (who: 'dia' | 'partner') => {
    const cur = tick ?? { dia: false, partner: false }
    await db.dishes.put({ id: dish.id, ...cur, [who]: !cur[who], updatedAt: Date.now() })
  }
  return (
    <div className="card dish">
      <div className="dish-head" onClick={() => setOpen(!open)}>
        <div>
          <div className="dish-vi">{dish.vi}</div>
          <div className="muted">
            {dish.en} · {dish.region}
          </div>
        </div>
        <div className="dish-safety">
          <span>Dia {SAFETY_LABEL[dish.dia]}</span>
          <span>Partner {SAFETY_LABEL[dish.partner]}</span>
        </div>
      </div>
      {open && <p className="dish-tip">{dish.tip}</p>}
      <div className="row">
        <button className={`chip ${tick?.dia ? 'on' : ''}`} onClick={() => toggle('dia')}>
          {tick?.dia ? '✓ ' : ''}Dia tried it
        </button>
        <button className={`chip ${tick?.partner ? 'on' : ''}`} onClick={() => toggle('partner')}>
          {tick?.partner ? '✓ ' : ''}Partner tried it
        </button>
      </div>
    </div>
  )
}

export default function Food() {
  const ticks = useLiveQuery(() => db.dishes.toArray(), []) ?? []
  const byId = Object.fromEntries(ticks.map((t) => [t.id, t]))
  const diaCount = ticks.filter((t) => t.dia).length
  const partnerCount = ticks.filter((t) => t.partner).length
  const total = DISHES.length

  return (
    <>
      <Header title="Food" back />
      <main className="page">
        <Section title="Show the cook">
          {FOOD_CARDS.map((c) => (
            <PhraseCard key={c.id} id={c.id} title={`${c.who}’s card`} en={c.en} vi={c.vi} />
          ))}
          <PhraseCard id="food-nochilli" title="Quick: don’t add chilli" en={['Don’t add chilli, please']} vi={['Đừng cho ớt, làm ơn']} />
          <PhraseCard id="food-notfried" title="Quick: not fried" en={['Not fried, not oily']} vi={['Không chiên, không dầu mỡ']} />
        </Section>

        <Section title="Top dishes checklist">
          <div className="score">
            <div>
              <span className="score-num">{diaCount}</span>/{total} Dia
            </div>
            <div>
              <span className="score-num">{partnerCount}</span>/{total} Partner
            </div>
          </div>
          <p className="muted">✅ safe · ⚠️ ask first · ❌ avoid. Tap a dish for how to order it.</p>
          {DISHES.map((d) => (
            <DishRow key={d.id} dish={d} tick={byId[d.id]} />
          ))}
        </Section>

        <Section title="Street-food rules">
          <ul className="rules">
            {FOOD_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Section>
      </main>
    </>
  )
}
