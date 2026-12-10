// Food cards and the top-dishes checklist.
// Vietnamese wording is a draft until verified on the ground.

// Icons shown on the full-screen card: a picture works even when words don't.
export type FoodIcon = { emoji: string; ok: boolean; label: string }

export type FoodCard = { id: string; who: string; en: string[]; vi: string[]; icons: FoodIcon[] }

export const FOOD_CARDS: FoodCard[] = [
  {
    id: 'food-card-dia',
    who: 'Dia',
    en: [
      'I have a very sensitive stomach.',
      'I cannot eat spicy food.',
      'I cannot eat oily or fried food.',
      'Fresh ingredients only, please.',
      'Thank you!',
    ],
    vi: [
      'Tôi có dạ dày rất yếu.',
      'Tôi không ăn được đồ cay.',
      'Tôi không ăn được đồ chiên, nhiều dầu mỡ.',
      'Làm ơn dùng nguyên liệu tươi.',
      'Cảm ơn!',
    ],
    icons: [
      { emoji: '🌶️', ok: false, label: 'Spicy' },
      { emoji: '🍟', ok: false, label: 'Fried / oily' },
      { emoji: '🥬', ok: true, label: 'Fresh' },
    ],
  },
  {
    id: 'food-card-adi',
    who: 'Adi',
    en: [
      'I can eat spicy food.',
      'I cannot have milk or dairy.',
      'I don’t eat beef, lamb, goat or pork. Pork broth is OK.',
      'Chicken and seafood are fine.',
      'Thank you!',
    ],
    vi: [
      'Tôi ăn cay được.',
      'Tôi không ăn được sữa và các món có sữa.',
      'Tôi không ăn thịt bò, cừu, dê, lợn (heo). Nước dùng xương thì được.',
      'Tôi ăn được gà và hải sản.',
      'Cảm ơn!',
    ],
    icons: [
      { emoji: '🥛', ok: false, label: 'Milk' },
      { emoji: '🐄', ok: false, label: 'Beef' },
      { emoji: '🐖', ok: false, label: 'Pork' },
      { emoji: '🐔', ok: true, label: 'Chicken' },
      { emoji: '🦐', ok: true, label: 'Seafood' },
      { emoji: '🌶️', ok: true, label: 'Spicy' },
    ],
  },
]

export const FOOD_RULES = [
  'Eat where it’s busy with locals: high turnover means fresh food.',
  'Choose food cooked hot in front of you over food that has been sitting out.',
  'Bottled or boiled water only. Ice in cities is usually factory-made (cylinders with a hole); skip it in rural spots.',
  'Raw herbs and salads are where stomachs go wrong. Skip them if the place looks doubtful.',
  'Chilli often arrives on the side or is added at the table. Say “Đừng cho ớt” (don’t add chilli) when ordering.',
]

export type Safety = 'yes' | 'ask' | 'no'

export type Dish = {
  id: string
  vi: string
  en: string
  region: 'North' | 'Central' | 'South' | 'Everywhere'
  dia: Safety
  adi: Safety
  tip: string
}

export const DISHES: Dish[] = [
  { id: 'pho-ga', vi: 'Phở gà', en: 'Chicken noodle soup', region: 'North', dia: 'yes', adi: 'yes', tip: 'Clear broth. Leave out the chilli and sate on the table.' },
  { id: 'chao-ga', vi: 'Cháo gà', en: 'Chicken rice porridge', region: 'Everywhere', dia: 'yes', adi: 'yes', tip: 'The safest meal for an upset stomach.' },
  { id: 'com-ga', vi: 'Cơm gà', en: 'Chicken rice', region: 'Central', dia: 'yes', adi: 'yes', tip: 'Famous in Hội An. Chilli sauce is served on the side; skip it.' },
  { id: 'xoi-ga', vi: 'Xôi gà', en: 'Sticky rice with chicken', region: 'North', dia: 'ask', adi: 'yes', tip: 'Ask for no fried shallots: “không hành phi”.' },
  { id: 'banh-mi-ga', vi: 'Bánh mì gà / trứng', en: 'Baguette with chicken or egg', region: 'Everywhere', dia: 'ask', adi: 'ask', tip: 'Ask for chicken (gà) or egg (trứng), no pâté, no chilli: “không pa-tê, không ớt”.' },
  { id: 'banh-cuon', vi: 'Bánh cuốn', en: 'Steamed rice rolls', region: 'North', dia: 'yes', adi: 'no', tip: 'Soft and gentle, but usually filled with minced pork.' },
  { id: 'pho-bo', vi: 'Phở bò', en: 'Beef noodle soup', region: 'North', dia: 'yes', adi: 'no', tip: 'The classic. Adi: order phở gà instead.' },
  { id: 'bun-cha', vi: 'Bún chả', en: 'Grilled pork with noodles', region: 'North', dia: 'ask', adi: 'no', tip: 'Hanoi icon. Grilled pork can be fatty; keep the dipping sauce chilli-free.' },
  { id: 'goi-cuon', vi: 'Gỏi cuốn tôm', en: 'Fresh shrimp rolls', region: 'South', dia: 'ask', adi: 'ask', tip: 'Raw herbs inside. Ask for shrimp only (chỉ tôm, không thịt).' },
  { id: 'mi-quang', vi: 'Mì Quảng gà / tôm', en: 'Turmeric noodles', region: 'Central', dia: 'ask', adi: 'yes', tip: 'Order chicken or shrimp. Ask không cay.' },
  { id: 'canh-chua', vi: 'Canh chua cá', en: 'Sour fish soup', region: 'South', dia: 'ask', adi: 'yes', tip: 'Tamarind broth. Ask không cay.' },
  { id: 'hai-san', vi: 'Hải sản nướng', en: 'Grilled seafood', region: 'Central', dia: 'ask', adi: 'yes', tip: 'Pick it alive from the tank. Skip the chilli-salt dip.' },
  { id: 'cha-ca', vi: 'Chả cá Lã Vọng', en: 'Turmeric fish with dill', region: 'North', dia: 'no', adi: 'yes', tip: 'Fried at the table in lots of oil.' },
  { id: 'bun-bo-hue', vi: 'Bún bò Huế', en: 'Spicy beef noodle soup', region: 'Central', dia: 'no', adi: 'no', tip: 'Spicy and beef. Admire it from afar.' },
  { id: 'banh-xeo', vi: 'Bánh xèo', en: 'Crispy pancake', region: 'South', dia: 'no', adi: 'ask', tip: 'Deep-pan fried. Adi: ask for shrimp only.' },
  { id: 'ca-phe-trung', vi: 'Cà phê trứng', en: 'Egg coffee', region: 'North', dia: 'yes', adi: 'no', tip: 'Hanoi’s famous coffee, made with condensed milk.' },
  { id: 'ca-phe-den', vi: 'Cà phê đen đá', en: 'Black iced coffee', region: 'Everywhere', dia: 'yes', adi: 'yes', tip: 'Strong! Adi’s safe coffee (no milk).' },
  { id: 'che', vi: 'Chè', en: 'Sweet dessert soup', region: 'Everywhere', dia: 'yes', adi: 'ask', tip: 'Usually coconut milk (fine), sometimes condensed milk. Ask: “có sữa không?”' },
]
