export interface SignatureCoffee {
  id: string;
  name: string;
  origin: string;
  elevation: string;
  process: string;
  roast: "Light" | "Medium" | "Medium-Dark" | "Dark";
  roastLevel: number; // 1–5
  body: number; // 1–5
  acidity: number; // 1–5
  sweetness: number; // 1–5
  notes: string[];
  harvest: string;
  varietal: string;
  priceInr: number;
  image: string;
  summary: string;
  story: string;
  brewTip: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: "Single Estate" | "Reserve Lot" | "Brewing Vessel" | "Gift Edition";
  subtitle: string;
  description: string;
  priceInr: number;
  weightOptions: string[];
  grindOptions: string[];
  badge?: string;
  image: string;
  notes: string[];
}

export interface StoryChapter {
  id: string;
  index: string;
  label: string;
  title: string;
  metric: string;
  metricLabel: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface TimelineMilestone {
  year: string;
  title: string;
  detail: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "elevation",
    index: "01",
    label: "THE ALTITUDE",
    title: "Born Above the Clouds",
    metric: "1,150 m",
    metricLabel: "Eastern Ghats Elevation",
    description:
      "Along the mist-veiled ridges of Deomali and Putsil in southern Odisha, cool nocturnal fog slows cherry maturation. Each Arabica bean draws dense sugars from mineral-rich red laterite soil before the morning sun parts the valley.",
    image: "/images/hero-hills.jpg",
    imageAlt: "Misty dawn over terraced Koraput coffee hills",
  },
  {
    id: "canopy",
    index: "02",
    label: "THE CANOPY",
    title: "Wild Shade, Unhurried Flavor",
    metric: "100%",
    metricLabel: "Forest Shade-Grown",
    description:
      "Our coffee grows beneath native silver oak, black pepper vines, jackfruit, and wild cardamom. Dappled forest light replaces monoculture heat, nurturing bright floral aromatics and a quiet spice note unique to Koraput.",
    image: "/images/coffee-cherries.jpg",
    imageAlt: "Dew-kissed ripe crimson Arabica coffee cherries under forest shade",
  },
  {
    id: "harvest",
    index: "03",
    label: "THE HARVEST",
    title: "Selected by Hand at Dawn",
    metric: "3 Passes",
    metricLabel: "Peak-Ripeness Picking",
    description:
      "From December through February, indigenous farming families walk steep terraces at first light, lifting only deep-crimson cherries into handwoven bamboo baskets. Every lot is washed in spring water and turned gently on raised bamboo beds.",
    image: "/images/harvest-baskets.jpg",
    imageAlt: "Bamboo baskets of freshly picked crimson coffee cherries on Koraput laterite soil",
  },
  {
    id: "roast",
    index: "04",
    label: "THE ROAST",
    title: "Small-Batch Fire & Patience",
    metric: "14 kg",
    metricLabel: "Micro-Batch Drum Capacity",
    description:
      "Each micro-lot is profiled individually to protect its mountain delicacy. We roast to clarity rather than smoke — unlocking velvety dark cacao, wild forest honey, toasted almond, and lingering Bergamot warmth.",
    image: "/images/product-carafe.jpg",
    imageAlt: "Slow pour-over extraction into matte ceramic espresso cup with rising steam",
  },
];

export const SIGNATURE_COFFEES: SignatureCoffee[] = [
  {
    id: "deomali-reserve",
    name: "Deomali Reserve",
    origin: "Deomali Foothills, Koraput",
    elevation: "1,150 – 1,240 m",
    process: "Washed Mountain Spring",
    roast: "Medium",
    roastLevel: 3,
    body: 4,
    acidity: 4,
    sweetness: 5,
    notes: ["Dark Cacao", "Wild Honey", "Bergamot"],
    harvest: "January Micro-Lot",
    varietal: "SLN 9 & Cauvery",
    priceInr: 1290,
    image: "/images/coffee-cherries.jpg",
    summary:
      "Our flagship high-altitude expression — luminous citrus lift giving way to warm cacao nibs and raw forest honey.",
    story:
      "Harvested from wind-swept eastern slopes overlooking Odisha's highest peak, Deomali Reserve rests for 18 days on raised shade-mesh tables before resting in cedar-lined jute.",
    brewTip: "V60 Pour-Over · 15g : 245g water at 93°C · 2:55 total draw.",
  },
  {
    id: "machkund-mist",
    name: "Machkund Mist",
    origin: "Machkund River Valley",
    elevation: "980 – 1,080 m",
    process: "Honey Processed",
    roast: "Light",
    roastLevel: 2,
    body: 3,
    acidity: 5,
    sweetness: 4,
    notes: ["White Jasmine", "Apricot", "Cardamom"],
    harvest: "December First Pick",
    varietal: "Selection 795",
    priceInr: 1150,
    image: "/images/hero-hills.jpg",
    summary:
      "Delicate, fragrant, and misty as the river canyon at sunrise — silky stone fruit layered with soft green spice.",
    story:
      "Mucilage-coated parchment is dried slowly beneath valley fog, trapping tropical apricot sweetness and an unmistakable floral finish reminiscent of wild hill jasmine.",
    brewTip: "Chemex · 22g : 360g water at 92°C · gentle spiral bloom.",
  },
  {
    id: "putsil-valley-natural",
    name: "Putsil Valley Natural",
    origin: "Putsil Terrace Collective",
    elevation: "1,020 – 1,120 m",
    process: "Sun-Dried Natural",
    roast: "Medium-Dark",
    roastLevel: 4,
    body: 5,
    acidity: 3,
    sweetness: 5,
    notes: ["Black Fig", "Roasted Hazelnut", "Molasses"],
    harvest: "February Late Harvest",
    varietal: "Kent Arabica",
    priceInr: 1350,
    image: "/images/harvest-baskets.jpg",
    summary:
      "Deep, syrupy, and unhurried. Sun-ripened cherries dried whole create lush dried-fig richness and velvet crema.",
    story:
      "Partnering with 34 smallholder households in Putsil, each whole cherry is turned by hand every two hours for 24 days until its sugars crystallize into pure velvet intensity.",
    brewTip: "Espresso · 18g in / 36g out · 28–31 seconds at 92°C.",
  },
  {
    id: "duduma-dark",
    name: "Duduma Midnight Roast",
    origin: "Duduma Highlands",
    elevation: "940 – 1,050 m",
    process: "Double Washed",
    roast: "Dark",
    roastLevel: 5,
    body: 5,
    acidity: 2,
    sweetness: 3,
    notes: ["70% Chocolate", "Smoked Cedar", "Clove"],
    harvest: "January Estate Lot",
    varietal: "SLN 9",
    priceInr: 1090,
    image: "/images/product-carafe.jpg",
    summary:
      "Sculpted for lingering evenings and bold espresso rituals — dense dark chocolate framed by subtle Eastern Ghats spice.",
    story:
      "Taken patiently into second crack without scorching, Duduma Midnight balances bold crema structure with clean, spice-kissed clarity.",
    brewTip: "Moka Pot or South Indian Brass Filter · rich slow extraction.",
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: "obsidian-canister",
    name: "Deomali Reserve Canister",
    category: "Reserve Lot",
    subtitle: "Numbered Obsidian Tin · 2026 Harvest",
    description:
      "Our highest-scoring single-estate lot sealed inside a matte obsidian-black airtight steel canister with brushed brass lid.",
    priceInr: 1650,
    weightOptions: ["250 g", "500 g"],
    grindOptions: ["Whole Bean", "Pour-Over", "Espresso", "French Press"],
    badge: "Limited Lot",
    image: "/images/product-obsidian.jpg",
    notes: ["Dark Cacao", "Wild Honey", "Bergamot"],
  },
  {
    id: "forest-tin",
    name: "Koraput Heritage Blend",
    category: "Single Estate",
    subtitle: "Signature House Roast · Shade-Grown",
    description:
      "A harmonious marriage of Machkund brightness and Putsil velvet sweetness, presented in our deep forest-green keepsake tin.",
    priceInr: 1190,
    weightOptions: ["250 g", "500 g", "1 kg"],
    grindOptions: ["Whole Bean", "Pour-Over", "Espresso", "Moka Pot"],
    badge: "Bestseller",
    image: "/images/product-forest.jpg",
    notes: ["Toasted Almond", "Cardamom", "Caramel"],
  },
  {
    id: "basalt-carafe-set",
    name: "Smoked Glass Pour-Over Set",
    category: "Brewing Vessel",
    subtitle: "Hand-Blown Carafe & Matte Dripper",
    description:
      "Designed for quiet morning rituals. A thick-walled smoked borosilicate server paired with a heat-retaining matte stoneware cone.",
    priceInr: 3490,
    weightOptions: ["600 ml Set"],
    grindOptions: ["No Grind (Hardware)"],
    badge: "Atelier Piece",
    image: "/images/product-carafe.jpg",
    notes: ["Heat Retention", "Slow Flow", "Stoneware"],
  },
  {
    id: "tasting-flight",
    name: "The Eastern Ghats Flight",
    category: "Gift Edition",
    subtitle: "Three 100g Single-Estate Micro-Lots",
    description:
      "Experience Koraput's elevation gradient side by side — Deomali Reserve, Machkund Mist, and Putsil Valley Natural in one collector box.",
    priceInr: 1950,
    weightOptions: ["3 × 100 g"],
    grindOptions: ["Whole Bean", "Pour-Over", "Espresso"],
    badge: "Gift Ready",
    image: "/images/product-carafe.jpg",
    notes: ["3 Elevations", "Tasting Cards", "Gift Box"],
  },
];

export const HERITAGE_TIMELINE: TimelineMilestone[] = [
  {
    year: "1930s",
    title: "First Arabica Roots in Koraput",
    detail:
      "Early shade-grown Arabica saplings take hold across Koraput's cool red-laterite plateaus, discovering an ideal Himalayan-like microclimate inside the Eastern Ghats.",
  },
  {
    year: "1974",
    title: "Stewardship of the Forest Canopy",
    detail:
      "Community forest cooperatives expand wild shade cultivation alongside black pepper, turmeric, and indigenous fruit trees — keeping biodiversity intact.",
  },
  {
    year: "2018",
    title: "Global Specialty Recognition",
    detail:
      "Koraput single-origin lots earn international cupping acclaim for their silky honeyed sweetness and crisp floral mountain clarity.",
  },
  {
    year: "Today",
    title: "Direct From Hills to Soul",
    detail:
      "KORAPUT COFFEE partners directly with over 180 smallholder families across Deomali, Putsil, and Machkund — paying above fair-trade premiums for every hand-picked lot.",
  },
];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
