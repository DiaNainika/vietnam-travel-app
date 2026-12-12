import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { db } from '../db'

// Generic checkout checklist (a detailed one will replace this later).
// Ticks sync between phones; "Reset" clears them for the next stay.
export const CHECKOUT_ITEMS = [
  { id: 'docs', icon: '🛂', label: 'Passports & documents' },
  { id: 'wallet', icon: '👛', label: 'Wallet & cards' },
  { id: 'cash', icon: '💵', label: 'Cash' },
  { id: 'phones', icon: '📱', label: 'Phones, chargers & power bank' },
  { id: 'fanny', icon: '👝', label: 'Fanny pack' },
  { id: 'clothes', icon: '👕', label: 'Clothes (check the wardrobe & bathroom)' },
  { id: 'shoes', icon: '👟', label: 'Shoes & slippers' },
  { id: 'jackets', icon: '🧥', label: 'Jackets' },
  { id: 'caps', icon: '🧢', label: 'Caps' },
  { id: 'sunglasses', icon: '🕶️', label: 'Sunglasses' },
  { id: 'meds', icon: '💊', label: 'Medicines & toiletries' },
  { id: 'safe', icon: '🔐', label: 'Room safe emptied' },
  { id: 'deposit', icon: '🧾', label: 'Deposit / passport collected from reception' },
]

export default function Checkout() {
  const [open, setOpen] = useState(false)
  const ticks = useLiveQuery(() => db.ticks.where('id').startsWith('checkout-').toArray(), []) ?? []
  const done = new Set(ticks.filter((t) => t.on).map((t) => t.id))
  const count = CHECKOUT_ITEMS.filter((i) => done.has(`checkout-${i.id}`)).length

  const toggle = (id: string) => db.ticks.put({ id: `checkout-${id}`, on: !done.has(`checkout-${id}`), updatedAt: Date.now() })
  const reset = async () => {
    const now = Date.now()
    await db.ticks.bulkPut(CHECKOUT_ITEMS.map((i) => ({ id: `checkout-${i.id}`, on: false, updatedAt: now })))
  }

  return (
    <div className="card checkout">
      <button className="checkout-head" onClick={() => setOpen(!open)}>
        <span className="pin-icon">🧳</span>
        <span className="checkout-title">
          <span className="pin-label">Checkout checklist</span>
          <span className="muted">
            {count}/{CHECKOUT_ITEMS.length} packed
          </span>
        </span>
        <span className="chev">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <>
          <div className="bar small">
            <div className="bar-fill" style={{ width: `${(count / CHECKOUT_ITEMS.length) * 100}%` }} />
          </div>
          <ul className="checklist">
            {CHECKOUT_ITEMS.map((i) => {
              const on = done.has(`checkout-${i.id}`)
              return (
                <li key={i.id}>
                  <button className={`check ${on ? 'on' : ''}`} onClick={() => toggle(i.id)}>
                    <span className="box">{on ? '✓' : ''}</span>
                    <span>
                      {i.icon} {i.label}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <button className="link" onClick={reset}>
            Reset for the next stay
          </button>
        </>
      )}
    </div>
  )
}
