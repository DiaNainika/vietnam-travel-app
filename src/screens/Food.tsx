import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Header, Section, ShowCard, VerifyTick } from '../components/ui'
import { db } from '../db'
import { DISHES, FOOD_CARDS, FOOD_RULES, type Dish, type FoodCard, type Safety } from '../data/food'

// Standard traffic-light dots: green = safe, yellow = ask first, red = avoid.
const Dot = ({ s }: { s: Safety }) => <span className={`dot ${s}`} aria-label={s} />

function CookTile({ card }: { card: FoodCard }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="card cook-tile" onClick={() => setOpen(true)}>
        <div className="cook-name">{card.who}</div>
        <div className="cook-icons">
          {card.icons.map((ic) => (
            <span key={ic.label} className={`food-icon small ${ic.ok ? 'ok' : 'no'}`}>
              {ic.emoji}
            </span>
          ))}
        </div>
        <div className="muted">Tap to show</div>
        <VerifyTick id={card.id} />
      </div>
      {open && <ShowCard vi={card.vi} en={card.en} icons={card.icons} onClose={() => setOpen(false)} />}
    </>
  )
}

function DishRow({ dish, tick }: { dish: Dish; tick?: { dia: boolean; adi: boolean } }) {
  const [open, setOpen] = useState(false)
  const toggle = async (who: 'dia' | 'adi') => {
    const cur = tick ?? { dia: false, adi: false }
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
          <span>Dia <Dot s={dish.dia} /></span>
          <span>Adi <Dot s={dish.adi} /></span>
        </div>
      </div>
      {open && <p className="dish-tip">{dish.tip}</p>}
      <div className="row">
        <button className={`chip ${tick?.dia ? 'on' : ''}`} onClick={() => toggle('dia')}>
          {tick?.dia ? '✓ ' : ''}Dia tried it
        </button>
        <button className={`chip ${tick?.adi ? 'on' : ''}`} onClick={() => toggle('adi')}>
          {tick?.adi ? '✓ ' : ''}Adi tried it
        </button>
      </div>
    </div>
  )
}

export default function Food() {
  const ticks = useLiveQuery(() => db.dishes.toArray(), []) ?? []
  const byId = Object.fromEntries(ticks.map((t) => [t.id, t]))
  const diaCount = ticks.filter((t) => t.dia).length
  const adiCount = ticks.filter((t) => t.adi).length
  const total = DISHES.length

  return (
    <>
      <Header title="Food" back />
      <main className="page">
        <Section title="Show the cook">
          <div className="cook-grid">
            {FOOD_CARDS.map((c) => (
              <CookTile key={c.id} card={c} />
            ))}
          </div>
        </Section>

        <Section title="Top dishes checklist">
          <div className="score">
            <div>
              <span className="score-num">{diaCount}</span>/{total} Dia
            </div>
            <div>
              <span className="score-num">{adiCount}</span>/{total} Adi
            </div>
          </div>
          <p className="muted legend">
            <Dot s="yes" /> safe <Dot s="ask" /> ask first <Dot s="no" /> avoid · Tap a dish for how to order it.
          </p>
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
