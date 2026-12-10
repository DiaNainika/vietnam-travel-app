import { useEffect, useState } from 'react'
import type { Traveller } from './config'

// Whose phone is this? Stored only on this phone (not synced).
const KEY = 'owner'

export const getOwner = (): Traveller | null => (localStorage.getItem(KEY) as Traveller | null) ?? null

export function useOwner(): [Traveller | null, (t: Traveller) => void] {
  const [owner, setOwnerState] = useState(getOwner)
  useEffect(() => {
    const on = () => setOwnerState(getOwner())
    window.addEventListener('owner-changed', on)
    return () => window.removeEventListener('owner-changed', on)
  }, [])
  const setOwner = (t: Traveller) => {
    localStorage.setItem(KEY, t)
    window.dispatchEvent(new Event('owner-changed'))
  }
  return [owner, setOwner]
}
