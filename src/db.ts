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

export type Meta = { id: string; value: unknown }

class TravelDB extends Dexie {
  verifications!: Table<Verification, string>
  dishes!: Table<DishTick, string>
  pins!: Table<Pin, string>
  meta!: Table<Meta, string>
  stays!: Table<Stay, string>
  ticks!: Table<Tick, string>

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
} as const
export type SyncKind = keyof typeof SYNCED

// Ask Safari to keep our data even when the phone is low on space.
if (navigator.storage?.persist) {
  navigator.storage.persist().catch(() => {})
}

export const newId = () => crypto.randomUUID()
