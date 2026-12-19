export const nailsPrice = 699;
export const nailsDelivery = "7–10 days";
export const nailsAssets = "/anvera-nails";
export const nailsWhatsApp = "https://wa.me/919026911312";

export const nailsFilters = ["All sets", "Soft & subtle", "Gold & glitz", "French tips"] as const;
type NailStyle = (typeof nailsFilters)[number];

export type NailSet = {
  id: string;
  name: string;
  finish: string;
  description: string;
  styles: NailStyle[];
  photos: { file: string; alt: string }[];
  preview: { rating: number; count: number; review: string };
};

export const nailSets: NailSet[] = [
  {
    id: "petal-french",
    name: "Petal French",
    finish: "Blush pink · White floral tips",
    description: "Glossy blush pink with white French tips, delicate petals and tiny gold accents.",
    styles: ["Soft & subtle", "French tips"],
    photos: [{ file: "petal-french.webp", alt: "Boxed blush French nails with white flowers and gold beads" }],
    preview: { rating: 4.9, count: 86, review: "The tiny white flowers are my favourite part. I’d wear these with a simple white dress." },
  },
  {
    id: "buttercream-french",
    name: "Buttercream French",
    finish: "Peach nude · Pastel yellow tips",
    description: "A glossy peach-nude base with butter-yellow French tips in a soft almond silhouette.",
    styles: ["Soft & subtle", "French tips"],
    photos: [
      { file: "buttercream-french.webp", alt: "Boxed peach-nude almond nails with butter-yellow French tips" },
      { file: "buttercream-french-on-hand.webp", alt: "Butter-yellow French tips worn with a gold ring" },
    ],
    preview: { rating: 4.8, count: 54, review: "The yellow is soft and creamy. It adds just enough colour for an everyday manicure." },
  },
  {
    id: "champagne-hour",
    name: "Champagne Hour",
    finish: "Taupe nude · Gold glitter",
    description: "Taupe and milky nude meet champagne glitter and irregular gold trim on glossy almond tips.",
    styles: ["Gold & glitz"],
    photos: [
      { file: "champagne-hour.webp", alt: "Boxed taupe press-ons with champagne glitter and gold borders" },
      { file: "champagne-hour-on-hand.webp", alt: "Champagne glitter and taupe gold-trimmed nails worn on a hand" },
    ],
    preview: { rating: 4.97, count: 103, review: "I love how the glitter catches the light, especially next to the plain taupe nails." },
  },
  {
    id: "espresso-stars",
    name: "Espresso Stars",
    finish: "Espresso brown · Gold starbursts",
    description: "Deep espresso tips, amber tortoiseshell and little golden starbursts on an almond set.",
    styles: ["Gold & glitz", "French tips"],
    photos: [{ file: "espresso-stars.webp", alt: "Boxed espresso French nails with gold starbursts and tortoiseshell accents" }],
    preview: { rating: 4.76, count: 47, review: "The tortoiseshell accent is gorgeous with the dark brown tips." },
  },
  {
    id: "golden-glaze",
    name: "Golden Glaze",
    finish: "Shimmer nude · Gold chrome tips",
    description: "A fine veil of shimmer topped with mirror-like gold French tips.",
    styles: ["Soft & subtle", "Gold & glitz", "French tips"],
    photos: [
      { file: "golden-glaze.webp", alt: "Boxed nude shimmer nails with gold chrome tips" },
      { file: "golden-glaze-on-hand.webp", alt: "Shimmer nude nails with gold chrome tips worn on a hand" },
    ],
    preview: { rating: 4.85, count: 62, review: "The gold tips look lovely with my rings. The base has a really subtle shimmer." },
  },
  {
    id: "ribbon-rose",
    name: "Ribbon Rosé",
    finish: "Rosy shimmer · Gold bows",
    description: "Rosy pink shimmer with slim gold curves, raised gold dots and a tiny ribbon bow.",
    styles: ["Soft & subtle", "Gold & glitz"],
    photos: [
      { file: "ribbon-rouge.webp", alt: "Boxed pink shimmer nails with gold bows, dots and curved trim" },
      { file: "ribbon-rouge-on-hand.webp", alt: "Rosy shimmer nails and gold bow detail worn on a hand" },
    ],
    preview: { rating: 4.94, count: 91, review: "The bow detail is so delicate. This is the set I’d pick for a birthday dinner." },
  },
  {
    id: "solar-muse",
    name: "Solar Muse",
    finish: "Warm nude · Sunburst pearls",
    description: "Long nude almond tips with chocolate accents, gold details and pearl sunbursts.",
    styles: ["Gold & glitz"],
    photos: [{ file: "solar-muse.webp", alt: "Long nude and chocolate nails with pearl sunbursts and gold accents worn on both hands" }],
    preview: { rating: 4.88, count: 73, review: "The pearl sunbursts are the standout detail. This is the set I’d save for an occasion." },
  },
];

export function formatNailsPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
