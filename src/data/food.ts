// Food cards and the top-dishes checklist.
// Vietnamese wording is a draft until verified on the ground.

export type FoodCard = { id: string; who: string; en: string[]; vi: string[] }

export const FOOD_CARDS: FoodCard[] = [
  {
    id: 'food-card-dia',
    who: 'Dia',
    en: [
      'I have a very sensitive stomach.',
      'NOT spicy, please. No chilli, no pepper, no spicy sauce.',
      'Not fried, not oily.',
      'Fresh ingredients only, please.',
      'Meat and dairy are fine.',
      'Thank you!',
    ],
    vi: [
      'Tôi có dạ dày rất yếu.',
      'Làm ơn KHÔNG cay. Đừng cho ớt, không tiêu, không tương ớt.',
      'Không chiên, không rán, không nhiều dầu mỡ.',
      'Làm ơn dùng đồ ăn tươi.',
      'Tôi ăn được thịt và sữa.',
      'Cảm ơn!',
    ],
  },
  {
    id: 'food-card-partner',
    who: 'Partner',
    en: [
      'Spicy is fine for me.',
      'I can’t have milk (lactose intolerant): no milk, condensed milk, cream or yogurt.',
      'I don’t eat beef, lamb, goat or pork meat. Pork broth is OK.',
      'Chicken and seafood are fine.',
      'Thank you!',
    ],
    vi: [
      'Tôi ăn cay được.',
      'Tôi không dung nạp lactose: không sữa, không sữa đặc, không kem, không sữa chua.',
      'Tôi không ăn thịt bò, thịt cừu, thịt dê, thịt lợn (heo). Nước dùng xương thì được.',
      'Tôi ăn được gà và hải sản.',
      'Cảm ơn!',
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
  partner: Safety
  tip: string
}

export const DISHES: Dish[] = [
  { id: 'pho-ga', vi: 'Phở gà', en: 'Chicken noodle soup', region: 'North', dia: 'yes', partner: 'yes', tip: 'Clear broth. Leave out the chilli and sate on the table.' },
  { id: 'chao-ga', vi: 'Cháo gà', en: 'Chicken rice porridge', region: 'Everywhere', dia: 'yes', partner: 'yes', tip: 'The safest meal for an upset stomach.' },
  { id: 'com-ga', vi: 'Cơm gà', en: 'Chicken rice', region: 'Central', dia: 'yes', partner: 'yes', tip: 'Famous in Hội An. Chilli sauce is served on the side; skip it.' },
  { id: 'xoi-ga', vi: 'Xôi gà', en: 'Sticky rice with chicken', region: 'North', dia: 'ask', partner: 'yes', tip: 'Ask for no fried shallots: “không hành phi”.' },
  { id: 'banh-mi-ga', vi: 'Bánh mì gà / trứng', en: 'Baguette with chicken or egg', region: 'Everywhere', dia: 'ask', partner: 'ask', tip: 'Ask for chicken (gà) or egg (trứng), no pâté, no chilli: “không pa-tê, không ớt”.' },
  { id: 'banh-cuon', vi: 'Bánh cuốn', en: 'Steamed rice rolls', region: 'North', dia: 'yes', partner: 'no', tip: 'Soft and gentle, but usually filled with minced pork.' },
  { id: 'pho-bo', vi: 'Phở bò', en: 'Beef noodle soup', region: 'North', dia: 'yes', partner: 'no', tip: 'The classic. Partner: order phở gà instead.' },
  { id: 'bun-cha', vi: 'Bún chả', en: 'Grilled pork with noodles', region: 'North', dia: 'ask', partner: 'no', tip: 'Hanoi icon. Grilled pork can be fatty; keep the dipping sauce chilli-free.' },
  { id: 'goi-cuon', vi: 'Gỏi cuốn tôm', en: 'Fresh shrimp rolls', region: 'South', dia: 'ask', partner: 'ask', tip: 'Raw herbs inside. Ask for shrimp only (chỉ tôm, không thịt).' },
  { id: 'mi-quang', vi: 'Mì Quảng gà / tôm', en: 'Turmeric noodles', region: 'Central', dia: 'ask', partner: 'yes', tip: 'Order chicken or shrimp. Ask không cay.' },
  { id: 'canh-chua', vi: 'Canh chua cá', en: 'Sour fish soup', region: 'South', dia: 'ask', partner: 'yes', tip: 'Tamarind broth. Ask không cay.' },
  { id: 'hai-san', vi: 'Hải sản nướng', en: 'Grilled seafood', region: 'Central', dia: 'ask', partner: 'yes', tip: 'Pick it alive from the tank. Skip the chilli-salt dip.' },
  { id: 'cha-ca', vi: 'Chả cá Lã Vọng', en: 'Turmeric fish with dill', region: 'North', dia: 'no', partner: 'yes', tip: 'Fried at the table in lots of oil.' },
  { id: 'bun-bo-hue', vi: 'Bún bò Huế', en: 'Spicy beef noodle soup', region: 'Central', dia: 'no', partner: 'no', tip: 'Spicy and beef. Admire it from afar.' },
  { id: 'banh-xeo', vi: 'Bánh xèo', en: 'Crispy pancake', region: 'South', dia: 'no', partner: 'ask', tip: 'Deep-pan fried. Partner: ask for shrimp only.' },
  { id: 'ca-phe-trung', vi: 'Cà phê trứng', en: 'Egg coffee', region: 'North', dia: 'yes', partner: 'no', tip: 'Hanoi’s famous coffee, made with condensed milk.' },
  { id: 'ca-phe-den', vi: 'Cà phê đen đá', en: 'Black iced coffee', region: 'Everywhere', dia: 'yes', partner: 'yes', tip: 'Strong! Partner’s safe coffee (no milk).' },
  { id: 'che', vi: 'Chè', en: 'Sweet dessert soup', region: 'Everywhere', dia: 'yes', partner: 'ask', tip: 'Usually coconut milk (fine), sometimes condensed milk. Ask: “có sữa không?”' },
]
