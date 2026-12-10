// Sights & Adventures, one entry per place. Prices are approximate (checked online Dec 2026)
// and change often, so each place has a Verified tick for on-the-ground confirmation.

export type Activity = { id: string; name: string; note: string; cost?: string }

export type Place = {
  id: string
  name: string
  region: string
  lat: number
  lng: number
  intro: string
  getThere: string
  december: string
  sights: Activity[]
  adventure: Activity[]
  water: Activity[]
  safety: string[]
}

export const PLACES: Place[] = [
  {
    id: 'hanoi',
    name: 'Hà Nội',
    region: 'North · capital',
    lat: 21.0285,
    lng: 105.8542,
    intro: 'Where we land. Old Quarter streets, lakes, coffee culture and the best street food in the north.',
    getThere: 'Nội Bài airport → Old Quarter: Grab car ~45 min, or airport bus 86 (cheap, about 1 hr).',
    december: 'Cool (around 15–20°C), often grey and drizzly. Bring a light jacket.',
    sights: [
      { id: 'hn-oldquarter', name: 'Old Quarter & Hoàn Kiếm Lake', note: 'Walk the lake at dawn. Streets around it close to traffic on Fri–Sun evenings.', cost: 'Free' },
      { id: 'hn-temple', name: 'Temple of Literature (Văn Miếu)', note: 'Vietnam’s first university (1070). Cover shoulders and knees. Cash only at the gate.', cost: '~70,000 VND' },
      { id: 'hn-puppets', name: 'Water puppet show', note: 'Thăng Long theatre by the lake. Book a day ahead.', cost: '~100,000–200,000 VND' },
      { id: 'hn-coffee', name: 'Egg coffee crawl', note: 'Dia only: Adi has black coffee (cà phê đen) instead.', cost: '~35,000 VND a cup' },
    ],
    adventure: [
      { id: 'hn-westlake', name: 'Cycle around West Lake (Hồ Tây)', note: '~15 km loop, flat, quieter than the Old Quarter.' },
      { id: 'hn-longbien', name: 'Walk Long Biên Bridge at sunset', note: 'Century-old iron bridge; trains and scooters pass beside you.' },
    ],
    water: [],
    safety: ['Traffic: walk at a steady pace when crossing and don’t step back suddenly. Bikes flow around you.'],
  },
  {
    id: 'ninhbinh',
    name: 'Ninh Bình',
    region: 'North · ~100 km south of Hà Nội',
    lat: 20.2506,
    lng: 105.9745,
    intro: '“Ha Long Bay on land”: limestone peaks, rice fields and caves you go through by rowing boat.',
    getThere: 'Bus or limousine van from Hà Nội ~2–2.5 hrs, or train to Ninh Bình station. Stay in Tam Cốc.',
    december: 'Cool and misty. Rice fields are harvested by now, but the karst scenery is still spectacular.',
    sights: [
      { id: 'nb-trangan', name: 'Tràng An boat trip (UNESCO)', note: 'Rowed 2.5–3.5 hrs through caves and temples. 3 routes, same price. Ticket office 7:00–16:00.', cost: '250,000–300,000 VND (price rose in 2026)' },
      { id: 'nb-hangmua', name: 'Hang Múa viewpoint', note: '~500 stone steps to the dragon statue; best at sunrise or late afternoon.', cost: '~100,000 VND' },
      { id: 'nb-tamcoc', name: 'Tam Cốc boat & Bích Động pagoda', note: 'Shorter, smaller-scale cousin of Tràng An.', cost: '~150,000 VND' },
      { id: 'nb-baidinh', name: 'Bái Đính pagoda', note: 'Huge temple complex. Electric cart from the gate.', cost: 'Free entry; cart extra' },
    ],
    adventure: [
      { id: 'nb-cycle', name: 'Cycle the Tam Cốc back roads', note: 'Rent a bicycle for the day and loop the villages and paddies.', cost: '~50,000–100,000 VND/day' },
      { id: 'nb-hike', name: 'Hike to Hang Múa’s second peak', note: 'Rougher, quieter trail beyond the main viewpoint. Good shoes.' },
    ],
    water: [
      { id: 'nb-kayak', name: 'Kayak at Tràng An / Hoa Lư', note: 'Self-paddle double kayaks are offered at some wharves in place of the rowing boat. Ask at the ticket office.', cost: '~350,000 VND per 2-person kayak (2 hrs)' },
    ],
    safety: ['Tip the boat rower 50,000–100,000 VND per boat; it isn’t included.'],
  },
  {
    id: 'halong',
    name: 'Hạ Long & Lan Hạ Bay',
    region: 'North-east coast · ~2.5–3 hrs from Hà Nội',
    lat: 20.9101,
    lng: 107.1839,
    intro: 'Thousands of limestone islands. Lan Hạ Bay (from Cát Bà) is quieter, with cleaner water for kayaking.',
    getThere: 'Most cruises include a shuttle from Hà Nội Old Quarter. Day trip possible; 2-day cruise is better.',
    december: 'Cool, often hazy. Sea around 20°C: swimming is bracing, kayaking is great.',
    sights: [
      { id: 'hl-cruise', name: 'Overnight cruise', note: 'Check whether the bay entrance fees are included. Hạ Long and Lan Hạ charge separately.', cost: 'Entrance ~260,000–310,000 VND per route' },
      { id: 'hl-sungsot', name: 'Sửng Sốt cave', note: 'Largest cave on the main route; usually part of the cruise.' },
      { id: 'hl-titop', name: 'Ti Tốp island viewpoint', note: 'Short steep climb for the classic bay view.' },
    ],
    adventure: [
      { id: 'hl-catba', name: 'Hike Cát Bà National Park', note: 'Ngự Lâm peak trail; 1–2 hrs, muddy after rain.', cost: '~80,000 VND park fee' },
    ],
    water: [
      { id: 'hl-kayak', name: 'Kayak the lagoons', note: 'Only through cruise operators, in approved zones. Kayaking near Cát Bà has been suspended before; confirm when booking.', cost: 'Often included (~50,000 VND)' },
      { id: 'hl-swim', name: 'Swim at a beach stop', note: 'Ba Trái Đào or Ti Tốp beaches on many routes. Cold in December!' },
    ],
    safety: [
      'Book cruises with a licensed operator and check life jackets are provided for kayaking.',
      'Ask for written confirmation of what the cruise price includes (fees, kayaks, meals).',
    ],
  },
]
