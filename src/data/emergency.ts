// Emergency contacts and help cards.
// Sources: Dia's research (10 Dec 2026) – gov.uk, Indian Embassy Hanoi, city tourism sites.
// Vietnamese wording is a draft until a bilingual person verifies it on the ground.

export type Contact = { id: string; label: string; number: string; note?: string }

export const CONTACTS: Contact[] = [
  { id: 'num-ambulance', label: 'Ambulance', number: '115' },
  { id: 'num-police', label: 'Police', number: '113' },
  { id: 'num-fire', label: 'Fire', number: '114' },
  { id: 'num-rescue', label: 'Search & rescue', number: '112' },
  {
    id: 'num-embassy',
    label: 'Indian Embassy, Hanoi (emergency)',
    number: '+84913089165',
    note: 'Also on WhatsApp',
  },
  { id: 'num-consulate', label: 'Indian Consulate, HCMC (emergency)', number: '+84917180776' },
  { id: 'num-danang', label: 'Da Nang tourist hotline', number: '+842363550111' },
  { id: 'num-hue', label: 'Huế tourist hotline', number: '02343828288' },
]

export const EMERGENCY_NOTES = [
  'Emergency lines answer in Vietnamese only. Ask someone nearby to call while you show them a card.',
  'If you report a crime, take a translator and always get a police report. Insurance will need it.',
]

export type HelpCard = { id: string; en: string; vi: string }

export const HELP_CARDS: HelpCard[] = [
  { id: 'card-ambulance', en: 'Please help me, I need an ambulance', vi: 'Làm ơn giúp tôi, tôi cần xe cấp cứu' },
  { id: 'card-accident', en: 'There’s been a motorbike accident', vi: 'Có tai nạn xe máy' },
  { id: 'card-hospital', en: 'Take me to the nearest hospital', vi: 'Làm ơn đưa tôi đến bệnh viện gần nhất' },
  { id: 'card-police', en: 'Please call the police for me', vi: 'Làm ơn gọi công an giúp tôi' },
  { id: 'card-report', en: 'I need a police report for insurance', vi: 'Tôi cần biên bản công an để làm bảo hiểm' },
  { id: 'card-nospeak', en: 'I don’t speak Vietnamese', vi: 'Tôi không nói được tiếng Việt' },
  { id: 'card-embassy', en: 'Indian Embassy', vi: 'Đại sứ quán Ấn Độ' },
  { id: 'card-allergy', en: 'I’m allergic to…', vi: 'Tôi bị dị ứng với…' },
]
