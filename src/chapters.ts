// One entry per chapter. The home screen and the router both read this list,
// so adding a chapter later is a one-line change here.
export type Chapter = {
  id: string
  icon: string
  title: string
  subtitle: string
  wip?: boolean
  urgent?: boolean
}

export const CHAPTERS: Chapter[] = [
  { id: 'emergency', icon: '🆘', title: 'Emergency', subtitle: 'Numbers, help cards, our details', urgent: true },
  { id: 'food', icon: '🍜', title: 'Food', subtitle: 'Our two food cards, safe dishes' },
  { id: 'pharmacy', icon: '💊', title: 'Pharmacy', subtitle: 'Symptom → what to ask for' },
  { id: 'sights', icon: '🗺️', title: 'Sights & Adventures', subtitle: 'Places, activities, water sports' },
  { id: 'pins', icon: '📍', title: 'Pins', subtitle: 'Drop, view, navigate' },
  { id: 'stays', icon: '🏨', title: 'Where we’re staying', subtitle: 'Address cards for drivers' },
  { id: 'money', icon: '💸', title: 'Money', subtitle: 'VND ⇄ INR, price phrases' },
  { id: 'bike', icon: '🏍️', title: 'Bike', subtitle: 'Breakdowns, fuel, riders', wip: true },
]
