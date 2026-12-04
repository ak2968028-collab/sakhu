export interface ShopPhoto {
  src: string;
  caption: string;
  category?: "Timber" | "Doors" | "Windows" | "Shop";
}

export interface WoodProduct {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  calculatorTab: "draw" | "single";
  defaultSection: string;
  widthIn: number;
  breadthIn: number;
}

export interface WoodSectionPreset {
  label: string;
  widthIn: number;
  breadthIn: number;
}

export const COMMON_WOOD_SECTIONS: WoodSectionPreset[] = [
  { label: '5" × 3" — Standard Door Frame', widthIn: 5, breadthIn: 3 },
  { label: '4" × 3" — Room Door / Window Frame', widthIn: 4, breadthIn: 3 },
  { label: '6" × 3" — Heavy Main Door Frame', widthIn: 6, breadthIn: 3 },
  { label: '9" × 6" — Heavy Chaukhat / Beam', widthIn: 9, breadthIn: 6 },
  { label: '5" × 2.5" — Window / Partition', widthIn: 5, breadthIn: 2.5 },
  { label: '4" × 2.5" — Light Window / Ventilator', widthIn: 4, breadthIn: 2.5 },
];

export const SHOP_INFO = {
  name: "M/S MOHD. ILIYAS SUHAIL ALAM",
  gstin: "09AAPFM7234D1Z3",
  tagline: "Original Desi Sakhu (Sal) • Doors, Windows & Chaukhat",
  ratePerUnit: 4500,
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=Bahramghat%20Ganeshpur%2C%20Ramnagar%2C%20Barabanki%2C%20Uttar%20Pradesh%20225201&t=&z=15&ie=UTF8&iwloc=&output=embed",
  address: "Bahramghat Ganeshpur, Ramnagar, Barabanki, Uttar Pradesh - 225201",
  phone: "",
  hours: "Open Daily • Timber Yard & Frame Workshop",
  bankDetails: {
    accountNumber: "750220110000019",
    ifscCode: "BKID0007502",
    accountName: "Mohd Ilayas Suhail Alam",
    branchAddress: "Bahramghat Branch Distt Barabanki UP 225201",
  },
};

export const WOOD_CATALOG: WoodProduct[] = [
  {
    id: "u-door",
    title: "U-Type Door Frame (Chaukhat)",
    subtitle: "3-Piece or Custom Drawn Frame",
    description:
      "Opposite U-shape Desi Sakhu door frame. Draw your door layout and choose your common wood size (e.g. 5\" × 3\" or 6\" × 3\").",
    calculatorTab: "draw",
    defaultSection: '5" × 3"',
    widthIn: 5,
    breadthIn: 3,
  },
  {
    id: "window-frame",
    title: "Sakhu Window Frames (Khidki)",
    subtitle: "Box Frame + Mullions / Bars",
    description:
      "Heavy-duty Desi Sakhu window chaukhat. Sketch your window with center bars and set its common wood size (e.g. 4\" × 3\").",
    calculatorTab: "draw",
    defaultSection: '4" × 3"',
    widthIn: 4,
    breadthIn: 3,
  },
  {
    id: "sakhu-beams",
    title: "Desi Sakhu Beams & Battens",
    subtitle: "Custom Cut Timber Logs & Patti",
    description:
      "Seasoned Desi Sakhu (Sal) wood cut to exact length, width, and thickness at ₹4,500 rate.",
    calculatorTab: "single",
    defaultSection: '5" × 3"',
    widthIn: 5,
    breadthIn: 3,
  },
  {
    id: "shutters",
    title: "Door & Window Shutters (Palla)",
    subtitle: "Solid Wood Panels & Planks",
    description:
      "Matching Desi Sakhu door shutters, window panels, and custom joinery crafted in our workshop.",
    calculatorTab: "draw",
    defaultSection: '6" × 3"',
    widthIn: 6,
    breadthIn: 3,
  },
];

// Photos in public/photos/
export const SHOP_PHOTOS: ShopPhoto[] = [
  {
    src: "/photos/shop-signboard.jpg",
    caption: "M/S MOHD. ILIYAS SUHAIL ALAM — Bahramghat Ganeshpur, Barabanki",
    category: "Shop",
  },
];
