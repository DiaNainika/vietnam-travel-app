import Dexie, { type Table } from 'dexie'

// The on-phone database (IndexedDB, via Dexie).
// Every record carries updatedAt so that, when sync arrives, the newest edit wins.

export type Verification = {
  id: string // the item being verified, e.g. "num-police"
  verified: boolean
  by?: string // who confirmed it on the ground
  updatedAt: number
}

export type DishTick = {
  id: string // dish id
  dia: boolean
  partner: boolean
  updatedAt: number
}

class TravelDB extends Dexie {
  verifications!: Table<Verification, string>
  dishes!: Table<DishTick, string>

  constructor() {
    super('vietnam-travel')
    this.version(1).stores({
      verifications: 'id, updatedAt',
      dishes: 'id, updatedAt',
    })
  }
}

export const db = new TravelDB()

// Ask Safari to keep our data even when the phone is low on space.
if (navigator.storage?.persist) {
  navigator.storage.persist().catch(() => {})
}
