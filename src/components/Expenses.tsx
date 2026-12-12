import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { TRAVELLERS } from '../config'
import { db, newId, type Expense } from '../db'
import { getOwner } from '../owner'
import { daysLeft } from '../trip'
import { Section } from './ui'

export const CATEGORIES = [
  { id: 'food', icon: '🍜', label: 'Food' },
  { id: 'transport', icon: '🚌', label: 'Transport' },
  { id: 'stay', icon: '🏨', label: 'Stay' },
  { id: 'activity', icon: '🏞️', label: 'Activities' },
  { id: 'shopping', icon: '🛍️', label: 'Shopping' },
  { id: 'other', icon: '✨', label: 'Other' },
]
const catOf = (id?: string) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[5]

const today = () => new Date().toISOString().slice(0, 10)
const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`
const vnd = (n: number) => `${Math.round(n).toLocaleString('en-US')} ₫`
const num = (s: string) => parseFloat(s.replace(/[^\d.]/g, ''))

// Works out the totals.
// Cash spending is converted at the rate we actually got when taking cash out (INR paid ÷ VND received),
// so ATM and exchange fees are counted. Card spending in VND uses the converter rate.
function summarise(items: Expense[], setRate: number) {
  const cashIns = items.filter((e) => e.kind === 'cash-in')
  const expenses = items.filter((e) => e.kind === 'expense')
  const vndIn = cashIns.reduce((s, e) => s + e.amount, 0)
  const inrForCash = cashIns.reduce((s, e) => s + (e.inrCost ?? e.amount / setRate), 0)
  const cashRate = vndIn > 0 ? vndIn / inrForCash : setRate // VND per INR

  const toInr = (e: Expense) =>
    e.currency === 'INR' ? e.amount : e.amount / (e.method === 'cash' ? cashRate : setRate)

  const cashSpentVnd = expenses.filter((e) => e.method === 'cash' && e.currency === 'VND').reduce((s, e) => s + e.amount, 0)
  const spentInr = expenses.reduce((s, e) => s + toInr(e), 0)
  const byCat = CATEGORIES.map((c) => ({ ...c, inr: expenses.filter((e) => catOf(e.category).id === c.id).reduce((s, e) => s + toInr(e), 0) }))
  const byPerson = TRAVELLERS.map((t) => ({ who: t, inr: expenses.filter((e) => e.by === t).reduce((s, e) => s + toInr(e), 0) }))

  return { cashOnHand: vndIn - cashSpentVnd, spentInr, cashRate, byCat, byPerson, toInr, hasCashIns: cashIns.length > 0 }
}

function AddEntry({ onDone }: { onDone: () => void }) {
  const [kind, setKind] = useState<'expense' | 'cash-in'>('expense')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState<'VND' | 'INR'>('VND')
  const [method, setMethod] = useState<'cash' | 'card'>('cash')
  const [category, setCategory] = useState('food')
  const [inrCost, setInrCost] = useState('')
  const [note, setNote] = useState('')
  const [by, setBy] = useState<string>(getOwner() ?? 'Dia')
  const [date, setDate] = useState(today())

  const ok = num(amount) > 0 && (kind === 'expense' || num(inrCost) > 0)

  const save = async () => {
    await db.expenses.put({
      id: newId(),
      kind,
      amount: num(amount),
      currency: kind === 'cash-in' ? 'VND' : currency,
      inrCost: kind === 'cash-in' ? num(inrCost) : undefined,
      method: kind === 'expense' ? method : undefined,
      category: kind === 'expense' ? category : undefined,
      note: note || undefined,
      by,
      date,
      updatedAt: Date.now(),
    })
    onDone()
  }

  return (
    <div className="card form">
      <div className="seg">
        <button className={kind === 'expense' ? 'on' : ''} onClick={() => setKind('expense')}>
          Spent
        </button>
        <button className={kind === 'cash-in' ? 'on' : ''} onClick={() => setKind('cash-in')}>
          Took out cash
        </button>
      </div>

      {kind === 'expense' ? (
        <>
          <div className="amount-row">
            <input className="big-input" inputMode="decimal" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <div className="seg small">
              {(['VND', 'INR'] as const).map((c) => (
                <button key={c} className={currency === c ? 'on' : ''} onClick={() => setCurrency(c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="type-row">
            {CATEGORIES.map((c) => (
              <button key={c.id} className={`chip ${category === c.id ? 'on' : ''}`} onClick={() => setCategory(c.id)}>
                {c.icon} {c.label}
              </button>
            ))}
          </div>
          <div className="seg">
            <button className={method === 'cash' ? 'on' : ''} onClick={() => setMethod('cash')}>
              💵 Cash
            </button>
            <button className={method === 'card' ? 'on' : ''} onClick={() => setMethod('card')}>
              💳 Card
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="muted">VND received</label>
          <input className="big-input" inputMode="numeric" placeholder="e.g. 3,000,000" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <label className="muted">What it cost in INR (from the bank SMS, fees included)</label>
          <input inputMode="decimal" placeholder="e.g. 10,250" value={inrCost} onChange={(e) => setInrCost(e.target.value)} />
        </>
      )}

      <input placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="row" style={{ marginTop: 0 }}>
        {TRAVELLERS.map((t) => (
          <button key={t} className={`chip ${by === t ? 'on' : ''}`} onClick={() => setBy(t)}>
            {kind === 'expense' ? `${t} paid` : t}
          </button>
        ))}
      </div>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="row">
        <button className="btn" onClick={save} disabled={!ok}>
          Save
        </button>
        <button className="btn ghost" onClick={onDone}>
          Cancel
        </button>
      </div>
    </div>
  )
}

export default function Expenses({ rate }: { rate: number }) {
  const items = useLiveQuery(() => db.expenses.toArray().then((a) => a.filter((e) => !e.deleted).sort((x, y) => y.date.localeCompare(x.date) || y.updatedAt - x.updatedAt)), []) ?? []
  const budgetRec = useLiveQuery(() => db.settings.get('budgetInr'), [])
  const budget = (budgetRec?.value as number | undefined) ?? 0
  const [adding, setAdding] = useState(false)
  const s = summarise(items, rate)
  const left = budget - s.spentInr
  const perDay = daysLeft() > 0 ? left / daysLeft() : 0
  const pct = budget > 0 ? Math.min(100, (s.spentInr / budget) * 100) : 0

  const editBudget = async () => {
    const v = window.prompt('Total trip budget for both of you, in INR', budget ? String(budget) : '')
    const n = v ? num(v) : NaN
    if (!isNaN(n) && n > 0) await db.settings.put({ id: 'budgetInr', value: n, updatedAt: Date.now() })
  }
  const remove = async (e: Expense) => {
    if (window.confirm('Delete this entry?')) await db.expenses.put({ ...e, deleted: true, updatedAt: Date.now() })
  }

  return (
    <>
      <div className="budget-card">
        <div className="budget-top">
          <div>
            <div className="budget-label">Left to spend</div>
            <div className="budget-left">{budget ? inr(left) : '—'}</div>
          </div>
          <button className="link light" onClick={editBudget}>
            {budget ? `Budget ${inr(budget)} · edit` : 'Set budget'}
          </button>
        </div>
        <div className="bar">
          <div className="bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="budget-stats">
          <span>Spent {inr(s.spentInr)}</span>
          {budget > 0 && <span>{inr(Math.max(0, perDay))}/day for {daysLeft()} days</span>}
        </div>
      </div>

      <div className="stat-row">
        <div className="card stat">
          <div className="muted">Cash on hand</div>
          <div className="stat-num">{vnd(s.cashOnHand)}</div>
          <div className="muted">≈ {inr(s.cashOnHand / s.cashRate)}</div>
        </div>
        <div className="card stat">
          <div className="muted">Our cash rate</div>
          <div className="stat-num">{s.hasCashIns ? Math.round(s.cashRate) : '—'}</div>
          <div className="muted">VND per ₹1, fees in</div>
        </div>
      </div>

      {adding ? (
        <div style={{ marginTop: 12 }}>
          <AddEntry onDone={() => setAdding(false)} />
        </div>
      ) : (
        <button className="btn wide" style={{ marginTop: 12 }} onClick={() => setAdding(true)}>
          ＋ Add expense or cash
        </button>
      )}

      {s.spentInr > 0 && (
        <Section title="Where it went">
          <div className="card">
            {s.byCat
              .filter((c) => c.inr > 0)
              .sort((a, b) => b.inr - a.inr)
              .map((c) => (
                <div key={c.id} className="cat-row">
                  <span className="cat-name">
                    {c.icon} {c.label}
                  </span>
                  <div className="cat-bar">
                    <div style={{ width: `${(c.inr / s.spentInr) * 100}%` }} />
                  </div>
                  <span className="price">{inr(c.inr)}</span>
                </div>
              ))}
            <div className="who-paid">
              {s.byPerson.map((p) => (
                <span key={p.who}>
                  {p.who} paid {inr(p.inr)}
                </span>
              ))}
            </div>
          </div>
        </Section>
      )}

      <Section title={`Entries (${items.length})`}>
        {items.map((e) => (
          <div key={e.id} className="card entry" onClick={() => remove(e)}>
            <span className="entry-icon">{e.kind === 'cash-in' ? '🏧' : catOf(e.category).icon}</span>
            <div className="entry-main">
              <div className="entry-title">{e.kind === 'cash-in' ? 'Cash taken out' : e.note || catOf(e.category).label}</div>
              <div className="muted">
                {e.date} · {e.by}
                {e.kind === 'expense' ? ` · ${e.method}` : ''}
              </div>
            </div>
            <div className="entry-amt">
              <div className={e.kind === 'cash-in' ? 'in' : ''}>{e.currency === 'INR' ? inr(e.amount) : vnd(e.amount)}</div>
              <div className="muted">{e.kind === 'cash-in' ? inr(e.inrCost ?? 0) : e.currency === 'VND' ? `≈ ${inr(s.toInr(e))}` : ''}</div>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="muted">Set your budget, then add cash withdrawals and spending as you go.</p>}
        {items.length > 0 && <p className="muted">Tap an entry to delete it.</p>}
      </Section>
    </>
  )
}
