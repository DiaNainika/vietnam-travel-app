// Pharmacy cards: symptom → what to ask for → card to show.
// Generic medicine names only; follow the pack or the pharmacist for doses.
// Vietnamese wording is a draft until verified on the ground.

export type PharmacyCard = {
  id: string
  symptom: string
  askFor: string
  vi: string
}

export const PHARMACY_CARDS: PharmacyCard[] = [
  { id: 'ph-diarrhoea', symptom: 'Diarrhoea', askFor: 'Oral rehydration salts (Oresol)', vi: 'Tôi bị tiêu chảy. Làm ơn bán cho tôi Oresol (muối bù nước).' },
  { id: 'ph-nausea', symptom: 'Nausea / vomiting', askFor: 'Anti-nausea medicine', vi: 'Tôi bị buồn nôn. Làm ơn bán cho tôi thuốc chống nôn.' },
  { id: 'ph-stomach', symptom: 'Stomach ache / acidity', askFor: 'Antacid', vi: 'Tôi bị đau bụng, ợ chua. Làm ơn bán cho tôi thuốc dạ dày.' },
  { id: 'ph-bloating', symptom: 'Bloating / gas (lactose)', askFor: 'Simethicone or activated charcoal', vi: 'Tôi bị đầy hơi. Làm ơn bán cho tôi thuốc chống đầy hơi hoặc than hoạt tính.' },
  { id: 'ph-fever', symptom: 'Fever / headache', askFor: 'Paracetamol', vi: 'Tôi bị sốt và đau đầu. Làm ơn bán cho tôi Paracetamol.' },
  { id: 'ph-cut', symptom: 'Cuts / scrapes', askFor: 'Antiseptic and plasters', vi: 'Tôi bị trầy xước. Làm ơn bán cho tôi nước sát trùng và băng cá nhân.' },
  { id: 'ph-bites', symptom: 'Insect bites', askFor: 'Anti-itch cream', vi: 'Tôi bị côn trùng cắn. Làm ơn bán cho tôi kem bôi chống ngứa.' },
  { id: 'ph-allergy', symptom: 'Mild allergy / itching', askFor: 'Antihistamine', vi: 'Tôi bị dị ứng, ngứa. Làm ơn bán cho tôi thuốc chống dị ứng.' },
  { id: 'ph-motion', symptom: 'Motion sickness', askFor: 'Motion-sickness tablets', vi: 'Tôi bị say xe. Làm ơn bán cho tôi thuốc chống say xe.' },
  { id: 'ph-lactose', symptom: 'Lactose intolerance (Partner)', askFor: 'Show when ordering drinks or desserts', vi: 'Tôi không dung nạp lactose. Không sữa, không sữa đặc, không kem, không sữa chua.' },
]

export const PHARMACY_WHERE = { en: 'Where is the nearest pharmacy?', vi: 'Nhà thuốc gần nhất ở đâu?' }

export const SEE_A_DOCTOR = [
  'Blood in stool or vomit',
  'Fever above 39°C, or any fever lasting over 2 days',
  'Can’t keep water down for 12 hours, or signs of dehydration (dizzy, very little urine)',
  'Severe or worsening pain',
  'Any head injury after a fall',
]
