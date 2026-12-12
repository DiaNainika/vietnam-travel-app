// One entry per chapter. The home screen and the router both read this list,
// so adding a chapter later is a one-line change here.
export type Chapter = {
  id: string
  icon: string
  title: string
  short: string
  subtitle: string
  wip?: boolean
  urgent?: boolean
}

export const CHAPTERS: Chapter[] = [
  { id: 'emergency', short: 'Emergency', icon: '🆘', title: 'Emergency', subtitle: 'Numbers, help cards, our details', urgent: true },
  { id: 'food', short: 'Food', icon: '🍜', title: 'Food', subtitle: 'Our two food cards, safe dishes' },
  { id: 'pharmacy', short: 'Pharmacy', icon: '💊', title: 'Pharmacy', subtitle: 'Symptom → what to ask for' },
  { id: 'sights', short: 'Sights', icon: '🗺️', title: 'Sights & Adventures', subtitle: 'Places, activities, water sports' },
  { id: 'pins', short: 'Pins', icon: '📍', title: 'Pins', subtitle: 'Drop, view, navigate' },
  { id: 'stays', short: 'Stays', icon: '🏨', title: 'Where we’re staying', subtitle: 'Address cards, checkout list' },
  { id: 'money', short: 'Money', icon: '💸', title: 'Money', subtitle: 'Budget, expenses, VND ⇄ INR' },
  { id: 'bike', short: 'Bike', icon: '🏍️', title: 'Bike', subtitle: 'Breakdowns, fuel, riders', wip: true },
]
