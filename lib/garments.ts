/**
 * Customer-facing garment specifications.
 *
 * Checked against the production partner's live catalogue on 28 December 2026.
 * Measurements are of the garment laid flat, in inches. Never add a supplier
 * name or product code here: this file reaches the browser. Fulfilment codes
 * live in the `product_merch.supplier` column only.
 */
export type GarmentKey =
  | "classic-tee"
  | "premium-hoodie"
  | "essential-sweatshirt"
  | "womens-relaxed-tee"
  | "womens-cropped-hoodie"
  | "womens-racerback-tank"
  | "everyday-tote";

export type SizeRow = { size: string; values: number[]; body?: string };

export type Garment = {
  key: GarmentKey;
  name: string;
  cut: string;
  fit: string;
  fitNote?: string;
  material: string;
  /** Colours whose blend differs from `material`. */
  materialByColor?: Record<string, string>;
  materialNote?: string;
  weight: string;
  features: string[];
  care: string[];
  sizes: string[];
  columns: string[];
  rows: SizeRow[];
  tolerance: string;
};

/** The supplier publishes no wash instructions, so the garment's own label is the authority. */
const PRINTED_CARE = [
  "Follow the care label sewn into the garment",
  "Turn it inside out before washing to look after the print",
];

const row = (size: string, values: number[], body?: string): SizeRow => ({ size, values, body });

export const GARMENTS: Record<GarmentKey, Garment> = {
  "classic-tee": {
    key: "classic-tee",
    name: "Classic Everyday Graphic Tee",
    cut: "Unisex",
    fit: "Regular unisex fit",
    material: "100% Airlume combed and ring-spun cotton",
    materialNote: "Heather colours are a cotton and polyester blend.",
    weight: "4.2 oz/yd² (142 g/m²)",
    features: ["Soft, lightweight feel", "Side-seamed construction", "Shoulder-to-shoulder taping", "Pre-shrunk fabric"],
    care: PRINTED_CARE,
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"],
    columns: ["Length", "Width"],
    rows: [
      row("XS", [27, 16.5], "31–34"),
      row("S", [28, 18], "34–37"),
      row("M", [29, 20], "38–41"),
      row("L", [30, 22], "42–45"),
      row("XL", [31, 24], "46–49"),
      row("2XL", [32, 26], "50–53"),
      row("3XL", [33, 28], "54–57"),
      row("4XL", [34, 30], "58–61"),
      row("5XL", [35, 32], "62–65"),
    ],
    tolerance: "Measurements can vary by up to 2 in (5 cm).",
  },
  "premium-hoodie": {
    key: "premium-hoodie",
    name: "Premium Graphic Hoodie",
    cut: "Unisex",
    fit: "Modern unisex fit",
    fitNote: "This hoodie runs small. We recommend ordering one size up from your usual size.",
    material: "65% ring-spun cotton, 35% polyester, with a 100% cotton face",
    materialByColor: {
      "Carbon Grey": "55% cotton, 45% polyester, with a 100% cotton face",
      "Charcoal Heather": "55% cotton, 45% polyester, with a 100% cotton face",
    },
    weight: "8.5 oz/yd² (288.2 g/m²)",
    features: ["Three-panel hood", "Front pouch pocket", "Matching flat drawstrings", "Soft fleece interior"],
    care: PRINTED_CARE,
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"],
    columns: ["Length", "Width"],
    rows: [
      row("XS", [26, 19], "34–37"),
      row("S", [27, 20], "38–41"),
      row("M", [28, 21], "42–45"),
      row("L", [29, 23], "46–49"),
      row("XL", [30, 25], "50–53"),
      row("2XL", [31, 26.5], "54–57"),
      row("3XL", [32, 28], "58–62"),
      row("4XL", [33, 30], "63–66"),
    ],
    tolerance: "Measurements can vary slightly from one garment to the next.",
  },
  "essential-sweatshirt": {
    key: "essential-sweatshirt",
    name: "Essential Graphic Sweatshirt",
    cut: "Unisex",
    fit: "Regular unisex fit",
    fitNote: "This sweatshirt runs small. We recommend ordering one size up from your usual size.",
    material: "65% cotton, 35% polyester, with a 100% cotton face",
    materialByColor: { "Charcoal Heather": "55% cotton, 45% polyester, with a 100% cotton face" },
    weight: "8.5 oz/yd² (288.2 g/m²)",
    features: ["Crew neckline", "Tightly knit three-end fleece", "Side-seamed construction", "Ribbed collar, cuffs and hem"],
    care: PRINTED_CARE,
    sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
    columns: ["Length", "Width", "Sleeve"],
    rows: [
      row("S", [27, 20, 23.5], "33–36"),
      row("M", [28, 21, 24], "37–40"),
      row("L", [29, 23, 24], "41–43"),
      row("XL", [30, 25, 24], "44–46"),
      row("2XL", [31, 26.5, 24], "47–49"),
      row("3XL", [32, 28, 24], "50–52"),
    ],
    tolerance: "Measurements can vary slightly from one garment to the next.",
  },
  "womens-relaxed-tee": {
    key: "womens-relaxed-tee",
    name: "Women's Relaxed Graphic Tee",
    cut: "Women's",
    fit: "Women's relaxed fit",
    material: "100% combed and ring-spun cotton",
    materialNote: "Heather colours are a cotton and polyester blend.",
    weight: "4.2 oz/yd² (142 g/m²)",
    features: ["Crew neckline", "Side-seamed construction", "Pre-shrunk fabric"],
    care: PRINTED_CARE,
    sizes: ["S", "M", "L", "XL", "2XL", "3XL"],
    columns: ["Length", "Width", "Sleeve"],
    rows: [
      row("S", [25.25, 18.5, 7.75], "34–37"),
      row("M", [26, 20, 8.25], "38–41"),
      row("L", [26.75, 22, 8.75], "42–45"),
      row("XL", [27.5, 24, 9.5], "46–49"),
      row("2XL", [28.25, 26, 10.25], "50–53"),
      row("3XL", [29, 28, 10.75], "54–57"),
    ],
    tolerance: "Measurements can vary by up to 2 in (5 cm).",
  },
  "womens-racerback-tank": {
    key: "womens-racerback-tank",
    name: "Women's Racerback Tank",
    cut: "Women's",
    fit: "Women's fitted cut",
    fitNote: "Between sizes? We suggest the larger one.",
    material: "60% combed ring-spun cotton, 40% polyester",
    weight: "4 oz/yd²",
    features: ["Scoop neck", "Racerback", "Lightweight jersey", "Self-binding seams in a matching colour"],
    care: PRINTED_CARE,
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    columns: ["Length", "Width"],
    rows: [
      row("XS", [26.75, 14]),
      row("S", [27.37, 15]),
      row("M", [28, 16]),
      row("L", [28.62, 17]),
      row("XL", [29.25, 18]),
      row("2XL", [29.87, 19]),
    ],
    tolerance: "Measured flat. Measurements can vary by up to 1 in (2.5 cm).",
  },
  "womens-cropped-hoodie": {
    key: "womens-cropped-hoodie",
    name: "Women's Cropped Hoodie",
    cut: "Women's",
    fit: "Cropped body with dropped shoulders",
    material: "52% Airlume combed and ring-spun cotton, 48% polyester fleece",
    weight: "6.5 oz/yd² (220.39 g/m²)",
    features: ["Cropped body", "Dropped shoulders", "Raw hem", "Matching drawstrings"],
    care: PRINTED_CARE,
    sizes: ["S", "M", "L", "XL", "2XL"],
    columns: ["Length", "Width"],
    rows: [
      row("S", [18.625, 22], "33–36"),
      row("M", [19.375, 23.5], "37–40"),
      row("L", [21.375, 25.5], "41–44"),
      row("XL", [22.125, 27.5], "45–48"),
      row("2XL", [22.875, 29.5], "49–52"),
    ],
    tolerance: "Measurements can vary by up to 2 in (5 cm).",
  },
  "everyday-tote": {
    key: "everyday-tote",
    name: "Everyday Graphic Tote Bag",
    cut: "One size",
    fit: "One size, approximately 15 × 15 in (39 × 39 cm)",
    material: "100% polyester, with cotton webbing handles",
    weight: "6.64 oz/yd² (225 g/m²)",
    features: ["Printed all over, front and back", "Holds about 10 litres", "Carries up to 20 kg (44 lb)", "Handles about 26 in (67 cm) long"],
    care: ["Follow the care label supplied with the bag"],
    sizes: ["One size"],
    columns: ["Width", "Height", "Handle"],
    rows: [row("One size", [15.75, 15.35, 26.38])],
    tolerance: "Bags are sewn by hand, so measurements can vary by up to 1 in (2.5 cm).",
  },
};

const cm = (n: number) => (n * 2.54).toFixed(1);
export const formatMeasure = (n: number, unit: "in" | "cm") => (unit === "in" ? String(n) : cm(n));
export const formatBody = (range: string | undefined, unit: "in" | "cm") =>
  !range ? "" : unit === "in" ? range : range.split("–").map((n) => Math.round(Number(n) * 2.54)).join("–");

export const materialFor = (g: Garment, color?: string) => (color && g.materialByColor?.[color]) || g.material;
