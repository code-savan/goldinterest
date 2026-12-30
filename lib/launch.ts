import { GARMENTS, type GarmentKey } from "@/lib/garments";
import type { CollectionSlug } from "@/lib/collections";
import type { Category, Product, ProductColor } from "@/lib/products";

/**
 * The prepared launch pieces for the Unisex and Women's collections.
 * They show locally with SHOW_DRAFTS=1 and are stored for real by
 * `npm run launch:fashion` once names, prices and mockups are approved.
 */

const range = (g: GarmentKey, from: string, to: string) => {
  const all = GARMENTS[g].sizes;
  return all.slice(all.indexOf(from), all.indexOf(to) + 1);
};

/** Colour, swatch and the sizes the garment is really made in for that colour. */
const PALETTE: Record<GarmentKey, Record<string, [hex: string, from: string, to: string]>> = {
  "classic-tee": {
    Black: ["#0c0c0c", "XS", "5XL"],
    White: ["#ffffff", "XS", "5XL"],
    Navy: ["#212642", "XS", "5XL"],
    Brown: ["#322622", "XS", "4XL"],
    Natural: ["#fef1d1", "XS", "4XL"],
    "Soft Cream": ["#e7d4c0", "XS", "4XL"],
    Tan: ["#ddb792", "XS", "4XL"],
  },
  "premium-hoodie": {
    Black: ["#080808", "XS", "4XL"],
    White: ["#ffffff", "XS", "4XL"],
    "Navy Blazer": ["#171f2c", "XS", "4XL"],
    "Charcoal Heather": ["#463e3d", "XS", "4XL"],
    Bone: ["#f5e8ce", "S", "3XL"],
    "Dusty Rose": ["#d27e6f", "S", "3XL"],
    "Light Pink": ["#ffd0cc", "S", "3XL"],
  },
  "essential-sweatshirt": {
    Black: ["#101010", "S", "3XL"],
    White: ["#ffffff", "S", "3XL"],
    Bone: ["#f5e8ce", "S", "3XL"],
    "Light Pink": ["#ffd0cc", "S", "3XL"],
    Latte: ["#b28a68", "S", "3XL"],
    "Vintage Black": ["#43413d", "S", "3XL"],
    "Navy Blazer": ["#171f2c", "S", "3XL"],
    "Forest Green": ["#335231", "S", "3XL"],
  },
  "womens-relaxed-tee": {
    White: ["#ffffff", "S", "3XL"],
    Natural: ["#fff7e9", "S", "3XL"],
    Pink: ["#fec4ce", "S", "3XL"],
    Mauve: ["#ba756c", "S", "3XL"],
  },
  "womens-cropped-hoodie": {
    Black: ["#0d0d0d", "S", "2XL"],
    Storm: ["#746e72", "S", "2XL"],
    "Military Green": ["#6a6c54", "S", "2XL"],
  },
  "womens-racerback-tank": {
    White: ["#ffffff", "XS", "2XL"],
    "Heather Gray": ["#ededed", "XS", "2XL"],
    Cancun: ["#c2faf9", "XS", "2XL"],
    "Light Orange": ["#ff9967", "XS", "2XL"],
  },
  "everyday-tote": {},
};

const CATEGORY: Record<GarmentKey, Category> = {
  "classic-tee": "tee-shirts",
  "premium-hoodie": "hoodies",
  "essential-sweatshirt": "sweatshirts",
  "womens-relaxed-tee": "tee-shirts",
  "womens-cropped-hoodie": "hoodies",
  "womens-racerback-tank": "tank-tops",
  "everyday-tote": "tote-bags",
};

/** Proposed prices in USD. */
const PRICE: Record<GarmentKey, number> = {
  "classic-tee": 34,
  "premium-hoodie": 64,
  "essential-sweatshirt": 58,
  "womens-relaxed-tee": 34,
  "womens-cropped-hoodie": 68,
  "womens-racerback-tank": 30,
  "everyday-tote": 34,
};

type Piece = {
  slug: string;
  name: string;
  /** Artwork file in /design/artwork. */
  art: string;
  garment: GarmentKey;
  colors: string[];
  collections: CollectionSlug[];
  description: string;
};

export const LAUNCH: Piece[] = [
  { slug: "last-train-home-graphic-tee", name: "Last Train Home Graphic Tee", art: "last-train-home", garment: "classic-tee", colors: ["Black", "Navy", "Brown"], collections: ["unisex", "anime"], description: "A lone train crosses the water under a setting sun. Drawn in flat colour, like the closing scene of a favourite series." },
  { slug: "rooftop-summer-graphic-hoodie", name: "Rooftop Summer Graphic Hoodie", art: "rooftop-summer", garment: "premium-hoodie", colors: ["Bone", "White"], collections: ["unisex", "anime"], description: "Power lines, tall clouds and one long afternoon. A quiet summer panel for the centre of the chest." },
  { slug: "final-episode-graphic-sweatshirt", name: "Final Episode Graphic Sweatshirt", art: "final-episode", garment: "essential-sweatshirt", colors: ["Black", "Navy Blazer", "Forest Green"], collections: ["unisex", "anime"], description: "A night sky, a hill and a single tree. For anyone who has ever stayed up to finish the season." },
  { slug: "monolith-graphic-tee", name: "Monolith Graphic Tee", art: "monolith", garment: "classic-tee", colors: ["Natural", "White", "Soft Cream"], collections: ["unisex", "concept-art"], description: "A tower stands alone in a desert of layered dunes. An environment study in clay, sand and ink." },
  { slug: "impossible-stairs-graphic-hoodie", name: "Impossible Stairs Graphic Hoodie", art: "impossible-stairs", garment: "premium-hoodie", colors: ["Black", "Navy Blazer", "Charcoal Heather"], collections: ["unisex", "concept-art"], description: "An isometric stairway climbs around a small lit doorway. Precise line and three warm tones." },
  { slug: "orbital-study-graphic-sweatshirt", name: "Orbital Study Graphic Sweatshirt", art: "orbital-study", garment: "essential-sweatshirt", colors: ["Black", "Vintage Black", "Navy Blazer"], collections: ["unisex", "concept-art"], description: "A ringed planet drawn as a technical plate, with fine orbits and measured marks." },
  { slug: "koi-current-graphic-hoodie", name: "Koi Current Graphic Hoodie", art: "koi-current", garment: "premium-hoodie", colors: ["Black", "Navy Blazer", "Charcoal Heather"], collections: ["unisex", "animals"], description: "Two koi circle each other through still water. A balanced composition in ivory, clay and gold." },
  { slug: "luna-moth-graphic-tee", name: "Luna Moth Graphic Tee", art: "luna-moth", garment: "classic-tee", colors: ["Black", "Brown", "Navy"], collections: ["unisex", "animals", "women"], description: "A symmetrical luna moth beneath the phases of the moon, finished with fine wing detail." },
  { slug: "crane-at-dawn-graphic-sweatshirt", name: "Crane at Dawn Graphic Sweatshirt", art: "crane-at-dawn", garment: "essential-sweatshirt", colors: ["Bone", "White"], collections: ["unisex", "animals"], description: "A crane stands among reeds with the sun rising behind it. Calm shapes and plenty of space." },
  { slug: "one-more-level-graphic-tee", name: "One More Level Graphic Tee", art: "one-more-level", garment: "classic-tee", colors: ["White", "Natural", "Tan"], collections: ["unisex", "gaming"], description: "Clean type and a pixel-built staircase, for the promise nobody keeps at midnight." },
  { slug: "save-point-graphic-hoodie", name: "Save Point Graphic Hoodie", art: "save-point", garment: "premium-hoodie", colors: ["Black", "Charcoal Heather", "Navy Blazer"], collections: ["unisex", "gaming"], description: "A pixel campfire glowing in the dark. The best feeling in any long game." },
  { slug: "player-two-graphic-sweatshirt", name: "Player Two Graphic Sweatshirt", art: "player-two", garment: "essential-sweatshirt", colors: ["White", "Bone", "Latte"], collections: ["unisex", "gaming"], description: "An original handheld controller drawn as a neat product diagram, with room left for a second player." },

  { slug: "out-of-office-graphic-t-shirt", name: "Out of Office Graphic T-Shirt", art: "out-of-office", garment: "womens-relaxed-tee", colors: ["White", "Natural", "Pink"], collections: ["women", "getaway"], description: "Elegant lettering above a sunlit shoreline. The only automatic reply you need." },
  { slug: "weekend-escape-hoodie", name: "Weekend Escape Hoodie", art: "weekend-escape", garment: "premium-hoodie", colors: ["Bone", "Dusty Rose", "White"], collections: ["women", "getaway"], description: "An open window, a quiet coast and nowhere to be until Monday." },
  { slug: "slow-travel-club-graphic-sweatshirt", name: "Slow Travel Club Graphic Sweatshirt", art: "slow-travel-club", garment: "essential-sweatshirt", colors: ["Bone", "Light Pink", "White"], collections: ["women", "getaway"], description: "A travel-stamp graphic for long lunches, late trains and no fixed plans." },
  { slug: "beach-days-tote-bag", name: "Beach Days Tote Bag", art: "beach-days", garment: "everyday-tote", colors: [], collections: ["women", "getaway"], description: "Striped parasols seen from above, printed edge to edge. Roomy enough for a towel and a good book." },
  { slug: "matcha-and-manifesting-graphic-tee", name: "Matcha & Manifesting Graphic Tee", art: "matcha-and-manifesting", garment: "womens-relaxed-tee", colors: ["Natural", "White", "Pink"], collections: ["women", "self-love"], description: "A bowl, a whisk and a clear intention. Soft green artwork with editorial lettering." },
  { slug: "good-things-take-time-cropped-hoodie", name: "Good Things Take Time Cropped Hoodie", art: "good-things-take-time", garment: "womens-cropped-hoodie", colors: ["Black", "Storm", "Military Green"], collections: ["women", "self-love"], description: "A gentle reminder set in clean type around a single line-drawn stem." },
  { slug: "soft-and-strong-graphic-sweatshirt", name: "Soft & Strong Graphic Sweatshirt", art: "soft-and-strong", garment: "essential-sweatshirt", colors: ["Light Pink", "Bone", "White"], collections: ["women", "self-love"], description: "Two words that belong together, set large with a fine botanical detail." },
  { slug: "grow-slowly-tote-bag", name: "Grow Slowly Tote Bag", art: "grow-slowly", garment: "everyday-tote", colors: [], collections: ["women", "self-love"], description: "Cut-out leaves and flowers in rose, mauve and deep brown, with the words set in the middle." },
  { slug: "coffee-run-graphic-tee", name: "Coffee Run Graphic Tee", art: "coffee-run", garment: "classic-tee", colors: ["Soft Cream", "White", "Tan"], collections: ["women", "off-duty"], description: "A takeaway cup and a simple line of type, for the best errand of the day." },
  { slug: "weekend-mood-graphic-sweatshirt", name: "Weekend Mood Graphic Sweatshirt", art: "weekend-mood", garment: "essential-sweatshirt", colors: ["Black", "Navy Blazer", "Vintage Black"], collections: ["women", "off-duty"], description: "Relaxed lettering with a slow sun behind it. Made for plans that start after noon." },
  { slug: "everyday-essentials-hoodie", name: "Everyday Essentials Hoodie", art: "everyday-essentials", garment: "premium-hoodie", colors: ["Light Pink", "Bone", "Dusty Rose"], collections: ["women", "off-duty", "getaway"], description: "Keys, sunglasses, coffee, lip balm. A tidy line-drawn list of what you actually need." },
  { slug: "staying-in-tote-bag", name: "Staying In Tote Bag", art: "staying-in", garment: "everyday-tote", colors: [], collections: ["women", "off-duty"], description: "A calm check with one well-placed line of type. Goes with everything, including nothing planned." },
  { slug: "salt-and-sunshine-racerback-tank", name: "Salt & Sunshine Racerback Tank", art: "salt-and-sunshine", garment: "womens-racerback-tank", colors: ["White", "Cancun"], collections: ["women", "off-duty", "getaway"], description: "A low sun over three lines of sea. Apply generously, all summer." },
  { slug: "fresh-squeezed-racerback-tank", name: "Fresh Squeezed Racerback Tank", art: "fresh-squeezed", garment: "womens-racerback-tank", colors: ["White", "Heather Gray"], collections: ["women", "off-duty"], description: "Orange, grapefruit and lemon, sliced and stacked. Bright enough to wear with anything plain." },
  { slug: "pool-hours-racerback-tank", name: "Pool Hours Racerback Tank", art: "pool-hours", garment: "womens-racerback-tank", colors: ["White", "Light Orange", "Cancun"], collections: ["women", "getaway", "off-duty"], description: "A poolside sign with very generous opening times." },
  { slug: "love-letter-racerback-tank", name: "Love Letter Racerback Tank", art: "love-letter", garment: "womens-racerback-tank", colors: ["White", "Heather Gray"], collections: ["women", "self-love"], description: "A sealed envelope and a note to yourself: look how far you have come." },
  { slug: "long-lunch-club-graphic-t-shirt", name: "Long Lunch Club Graphic T-Shirt", art: "long-lunch", garment: "womens-relaxed-tee", colors: ["White", "Natural", "Pink"], collections: ["women", "off-duty", "getaway"], description: "A striped parasol, a small table and a bowl of olives. Members are never in a hurry." },
  { slug: "lemon-grove-tote-bag", name: "Lemon Grove Tote Bag", art: "lemon-grove", garment: "everyday-tote", colors: [], collections: ["women", "off-duty", "getaway"], description: "Lemons and leaves printed edge to edge on a warm cream ground." },
];

export const colorSlug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function toProduct(p: Piece, i: number): Product {
  const g = p.garment;
  const file = (view: string) => `/fashion/${p.slug}-${view}.webp`;
  const sizes = GARMENTS[g].sizes;
  const colors: ProductColor[] = p.colors.map((name) => {
    const [hex, from, to] = PALETTE[g][name];
    const made = range(g, from, to);
    return { name, hex, image: file(colorSlug(name)), ...(made.length < sizes.length ? { sizes: made } : {}) };
  });
  const lead = colors[0]?.image ?? file("front");
  return {
    id: `gi-${p.slug}`,
    slug: p.slug,
    name: p.name,
    category: CATEGORY[g],
    price: PRICE[g],
    rating: 0,
    reviews: 0,
    colors,
    sizes,
    description: p.description,
    details: [],
    images: [lead, file("detail")],
    collections: p.collections,
    garment: g,
    createdAt: new Date(Date.UTC(2026, 11, 28, 12, 0, LAUNCH.length - i)).toISOString(),
  };
}

export const draftProducts = (): Product[] => LAUNCH.map(toProduct);
