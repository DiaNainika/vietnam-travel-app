import type { PinType } from '../db'

export const PIN_TYPES: Record<PinType, { icon: string; label: string }> = {
  parked: { icon: '🏍️', label: 'Parked here' },
  stay: { icon: '🏨', label: 'Stay' },
  food: { icon: '🍜', label: 'Food' },
  cafe: { icon: '☕', label: 'Café' },
  fuel: { icon: '⛽', label: 'Fuel' },
  sight: { icon: '🏞️', label: 'Sight' },
  note: { icon: '📝', label: 'Note' },
}
