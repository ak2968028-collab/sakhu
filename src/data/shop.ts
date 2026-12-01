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
  tags: string[];
  calculatorTab: "draw" | "single";
  defaultSection: string;
}

export const SHOP_INFO = {
  name: "M/S MOHD. ILIYAS SUHAIL ALAM",
  gstin: "09AAPFM7234D1Z3",
  tagline: "Original Desi Sakhu (Sal) • Doors, Windows & Chaukhat",
  ratePerUnit: 4500,
  mapsShortUrl: "https://maps.app.goo.gl/n9UnLWR11tFPXLCMA",
  mapsEmbedUrl: "",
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
      "Opposite U-shape Desi Sakhu door frame or custom design. Draw your exact door layout and enter each wood piece size.",
    tags: ["Custom Draw", "Common 5\" × 3\"", "Desi Sakhu"],
    calculatorTab: "draw",
    defaultSection: "Door Frame",
  },
  {
    id: "window-frame",
    title: "Sakhu Window Frames (Khidki)",
    subtitle: "Box Frame + Mullions / Bars",
    description:
      "Heavy-duty Desi Sakhu window chaukhat. Sketch your window with as many bars or dividers as needed and price it instantly.",
    tags: ["Any Bars / Design", "4\" × 3\" / 5\" × 3\"", "Desi Sakhu"],
    calculatorTab: "draw",
    defaultSection: "Window Frame",
  },
  {
    id: "sakhu-beams",
    title: "Desi Sakhu Beams & Battens",
    subtitle: "Custom Cut Timber Logs & Patti",
    description:
      "Seasoned Desi Sakhu (Sal) wood cut to exact length, width, and thickness at ₹4,500 rate.",
    tags: ["₹4,500 Rate", "7 ft / 8 ft / Custom", "Heartwood"],
    calculatorTab: "single",
    defaultSection: "Single Wood",
  },
  {
    id: "shutters",
    title: "Door & Window Shutters (Palla)",
    subtitle: "Solid Wood Panels & Planks",
    description:
      "Matching Desi Sakhu door shutters, window panels, and custom joinery crafted in our workshop to fit your frame.",
    tags: ["Solid Sakhu", "Custom Joinery", "Termite Resistant"],
    calculatorTab: "draw",
    defaultSection: "Custom Frame",
  },
];

// Photos imported from Google Maps will be placed in public/photos/ and listed here
export const SHOP_PHOTOS: ShopPhoto[] = [];
