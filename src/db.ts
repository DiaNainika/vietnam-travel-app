import Dexie, { type Table } from 'dexie'

// The on-phone database (IndexedDB, via Dexie).
// Every synced record carries updatedAt so that, when both phones edit the same thing, the newest edit wins.

export type Verification = {
  id: string // the item being verified, e.g. "num-police"
  verified: boolean
  by?: string // who confirmed it on the ground
  updatedAt: number
}

export type DishTick = {
  id: string // dish id
  dia: boolean
  adi: boolean
  updatedAt: number
}

export type PinType = 'parked' | 'stay' | 'food' | 'cafe' | 'fuel' | 'sight' | 'note'

export type Pin = {
  id: string
  label: string
  type: PinType
  lat: number
  lng: number
  note?: string
  by?: string
  createdAt: number
  updatedAt: number
  deleted?: boolean // deletions are kept as "tombstones" so they sync to the other phone
}

export type Stay = {
  id: string
  name: string
  address: string // as written locally, in Vietnamese if possible
  phone?: string
  checkIn?: string // YYYY-MM-DD
  checkOut?: string
  lat?: number
  lng?: number
  note?: string
  updatedAt: number
  deleted?: boolean
}

// A generic on/off tick that syncs (e.g. "we've done this activity").
export type Tick = { id: string; on: boolean; updatedAt: number }

// Documents wallet. Metadata syncs as a record; the file itself syncs separately (encrypted) via Supabase Storage.
export type Doc = {
  id: string
  owner: string // 'Dia' | 'Adi' | 'Both'
  label: string
  expiry?: string // YYYY-MM-DD
  fileType: 'image' | 'pdf'
  fileName: string
  updatedAt: number
  deleted?: boolean
}

// The file bytes, kept only on the phone. pages = JPEG renders for fast offline viewing.
export type DocFile = { id: string; original: Blob; pages: Blob[]; uploaded: boolean }

// Medical details per traveller (blood group etc.).
export type Medical = {
  id: string // traveller name
  bloodGroup?: string
  allergies?: string
  conditions?: string
  medicines?: string
  emergencyContact?: string
  insurer?: string
  policyNo?: string
  insuranceHelpline?: string
  updatedAt: number
}

// Money: an expense, or cash taken out / exchanged ("cash-in").
export type Expense = {
  id: string
  kind: 'expense' | 'cash-in'
  amount: number // expense: in `currency`; cash-in: VND received
  currency: 'VND' | 'INR'
  inrCost?: number // cash-in only: what it cost in INR, fees included
  method?: 'cash' | 'card' // expense only
  category?: string
  note?: string
  by?: string
  date: string // YYYY-MM-DD
  updatedAt: number
  deleted?: boolean
}

// Shared settings that sync (e.g. the trip budget).
export type Setting = { id: string; value: unknown; updatedAt: number }

export type Meta = { id: string; value: unknown }

class TravelDB extends Dexie {
  verifications!: Table<Verification, string>
  dishes!: Table<DishTick, string>
  pins!: Table<Pin, string>
  meta!: Table<Meta, string>
  stays!: Table<Stay, string>
  ticks!: Table<Tick, string>
  docs!: Table<Doc, string>
  docFiles!: Table<DocFile, string>
  medical!: Table<Medical, string>
  expenses!: Table<Expense, string>
  settings!: Table<Setting, string>

  constructor() {
    super('vietnam-travel')
    this.version(2).stores({
      verifications: 'id, updatedAt',
      dishes: 'id, updatedAt',
    })
    this.version(3).stores({
      verifications: 'id, updatedAt',
      dishes: 'id, updatedAt',
      pins: 'id, updatedAt, createdAt',
      meta: 'id',
    })
    this.version(4).stores({
      verifications: 'id, updatedAt',
      dishes: 'id, updatedAt',
      pins: 'id, updatedAt, createdAt',
      meta: 'id',
      stays: 'id, updatedAt, checkIn',
      ticks: 'id, updatedAt',
    })
    this.version(5).stores({
      verifications: 'id, updatedAt',
      dishes: 'id, updatedAt',
      pins: 'id, updatedAt, createdAt',
      meta: 'id',
      stays: 'id, updatedAt, checkIn',
      ticks: 'id, updatedAt',
      docs: 'id, updatedAt',
      docFiles: 'id',
      medical: 'id, updatedAt',
    })
    this.version(6).stores({
      verifications: 'id, updatedAt',
      dishes: 'id, updatedAt',
      pins: 'id, updatedAt, createdAt',
      meta: 'id',
      stays: 'id, updatedAt, checkIn',
      ticks: 'id, updatedAt',
      docs: 'id, updatedAt',
      docFiles: 'id',
      medical: 'id, updatedAt',
      expenses: 'id, updatedAt, date',
      settings: 'id, updatedAt',
    })
  }
}

export const db = new TravelDB()

// The tables that sync between phones, by the "kind" name used on the relay.
export const SYNCED = {
  verification: db.verifications,
  dish: db.dishes,
  pin: db.pins,
  stay: db.stays,
  tick: db.ticks,
  doc: db.docs,
  medical: db.medical,
  expense: db.expenses,
  setting: db.settings,
} as const
export type SyncKind = keyof typeof SYNCED

// Ask Safari to keep our data even when the phone is low on space.
if (navigator.storage?.persist) {
  navigator.storage.persist().catch(() => {})
}

export const newId = () => crypto.randomUUID()
