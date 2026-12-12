// Trip dates (Vietnam time). Return is approximate.
export const TRIP_START = new Date('2026-12-20T00:00:00+07:00')
export const TRIP_END = new Date('2027-01-16T00:00:00+07:00')
export const TRIP_DAYS = Math.round((TRIP_END.getTime() - TRIP_START.getTime()) / 86_400_000) + 1

// 0-based day index (negative before the trip).
export const tripDayIndex = () => Math.floor((Date.now() - TRIP_START.getTime()) / 86_400_000)

// Days left including today (whole trip if it hasn't started).
export const daysLeft = () => {
  const d = tripDayIndex()
  if (d < 0) return TRIP_DAYS
  return Math.max(0, TRIP_DAYS - d)
}
