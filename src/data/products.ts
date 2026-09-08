export interface WeightOption {
  weight: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  tamilName: string;
  description: string;
  badge?: string;
  tags: string[];
  options: WeightOption[];
  images: string[];
}

export const PRODUCTS: Product[] = [
  {
    id: "ribbon-pakkoda",
    name: "Ribbon Pakkoda",
    tamilName: "ரிப்பன் பக்கோடா",
    description:
      "Crispy, golden, melt-in-mouth ribbon strips infused with freshly ground garlic, red chillies, and cumin seeds.",
    badge: "Bestseller",
    tags: ["Crispy", "Savory", "Tea Time Favorite"],
    options: [
      { weight: "200 Gms", price: 150 },
      { weight: "400 Gms", price: 280 },
    ],
    images: [
      "images/ribbon-pakkoda.jpg",
      "images/ribbon-pakkoda-2.jpg",
      "images/ribbon-pakkoda-3.jpg",
      "images/ribbon-pakkoda-4.jpg",
    ],
  },
  {
    id: "coconut-milk-murukku",
    name: "Coconut Milk Murukku",
    tamilName: "தேங்காய்ப்பால் முறுக்கு",
    description:
      "Delicately crunchy spiral murukku made with first-press fresh coconut milk, roasted gram flour, and fragrant butter.",
    badge: "Special",
    tags: ["Melt-in-mouth", "Traditional", "Subtle Sweet & Salty"],
    options: [
      { weight: "200 Gms", price: 150 },
      { weight: "400 Gms", price: 280 },
    ],
    images: [
      "images/coconut-milk-murukku.jpg",
      "images/coconut-milk-murukku-2.jpg",
      "images/coconut-milk-murukku-3.jpg",
    ],
  },
  {
    id: "achu-murukku",
    name: "Achu Murukku",
    tamilName: "அச்சு முறுக்கு (Rose Cookies)",
    description:
      "Classic sweet rose cookies made with pure rice batter and coconut milk, fried to crunchy perfection using brass molds.",
    badge: "Authentic",
    tags: ["Sweet", "Crispy", "Festival Classic"],
    options: [
      { weight: "150 Gms", price: 110 },
      { weight: "300 Gms", price: 210 },
    ],
    images: [
      "images/achu-murukku.jpg",
      "images/achu-murukku-2.jpg",
      "images/achu-murukku-3.jpg",
      "images/achu-murukku-4.jpg",
    ],
  },
  {
    id: "athirasam",
    name: "Athirasam",
    tamilName: "அதிரசம்",
    description:
      "Ancient festive delicacy crafted from aged organic jaggery syrup, soaked raw rice, cardamoms, and aromatic ghee.",
    badge: "Traditional",
    tags: ["Jaggery Sweet", "Soft & Chewy", "Heritage"],
    options: [{ weight: "250 Gms", price: 200 }],
    images: [
      "images/athirasam.jpg",
      "images/athirasam-2.jpg",
      "images/athirasam-3.jpg",
    ],
  },
  {
    id: "idli-podi",
    name: "Idli Podi (Gunpowder)",
    tamilName: "இட்லி பொடி",
    description:
      "Aromatic coarse spice blend of slow-roasted lentils, Guntur red chillies, curry leaves, and asafoetida. Best paired with gingelly oil / ghee.",
    badge: "Kitchen Staple",
    tags: ["Spicy", "Authentic Recipe", "No Preservatives"],
    options: [{ weight: "125 Gms", price: 90 }],
    images: ["images/idli-podi.jpg"],
  },
  {
    id: "sillu-karupatti",
    name: "Sillu Karupatti",
    tamilName: "சில்லு கருப்பட்டி",
    description:
      "Crystal shards of pure palm jaggery, naturally rich in iron and minerals. A wholesome traditional sweetener that adds old-school warmth to your tea and sweets.",
    badge: "Pure & Natural",
    tags: ["Organic", "Rich in Iron", "No Additives"],
    options: [{ weight: "200 Gms", price: 130 }],
    images: ["images/sillu-karupatti.jpg"],
  },
  {
    id: "panai-karupatti",
    name: "Panai Karupatti",
    tamilName: "பனை கருப்பட்டி",
    description:
      "Traditional palm jaggery pressed into earthy blocks, rich in natural iron and minerals with a deep caramel sweetness.",
    badge: "Pure & Natural",
    tags: ["Organic", "Rich in Iron", "No Additives"],
    options: [{ weight: "500 Gms", price: 300 }],
    images: ["images/panai-karupatti.jpg"],
  },
  {
    id: "puttu-karupatti",
    name: "Puttu Karupatti",
    tamilName: "புட்டு கருப்பட்டி",
    description:
      "Crumbly raw-manga style palm jaggery with a soft smooth texture, packed with earthy sweetness and natural minerals.",
    badge: "Pure & Natural",
    tags: ["Organic", "Raw Manga", "No Additives"],
    options: [{ weight: "200 Gms", price: 130 }],
    images: ["images/puttu-karupatti.jpg"],
  },
];
