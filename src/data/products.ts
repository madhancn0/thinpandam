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
  image: string;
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
    image: "/images/ribbon-pakkoda.jpg",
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
    image: "/images/coconut-milk-murukku.jpg",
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
    image: "/images/achu-murukku.jpg",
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
    image: "/images/athirasam.jpg",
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
    image: "/images/idli-podi.jpg",
  },
];
