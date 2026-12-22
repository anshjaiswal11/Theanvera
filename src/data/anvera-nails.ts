export const nailsPrice = 699;
export const nailsDelivery = "7–10 days";
export const nailsAssets = "/anvera-nails";
export const nailsWhatsApp = "https://wa.me/919026911312";

export const nailsFilters = ["All sets", "Bridal", "Polka dots", "Baddie", "Florals", "Soft & subtle", "Gold & glitz", "French tips"] as const;
export type NailFilter = (typeof nailsFilters)[number];
type NailStyle = Exclude<NailFilter, "All sets">;

export type NailSet = {
  id: string;
  name: string;
  finish: string;
  description: string;
  styles: NailStyle[];
  photos: { file: string; alt: string }[];
};

export const nailSets: NailSet[] = [
  {
    id: "petal-french",
    name: "Petal French",
    finish: "Blush pink · White floral tips",
    description: "Glossy blush pink with white French tips, delicate petals and tiny gold accents.",
    styles: ["Florals", "Soft & subtle", "French tips"],
    photos: [{ file: "petal-french.webp", alt: "Boxed blush French nails with white flowers and gold beads" }],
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
  },
  {
    id: "espresso-stars",
    name: "Espresso Stars",
    finish: "Espresso brown · Gold starbursts",
    description: "Deep espresso tips, amber tortoiseshell and little golden starbursts on an almond set.",
    styles: ["Baddie", "Gold & glitz", "French tips"],
    photos: [{ file: "espresso-stars.webp", alt: "Boxed espresso French nails with gold starbursts and tortoiseshell accents" }],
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
  },
  {
    id: "solar-muse",
    name: "Solar Muse",
    finish: "Warm nude · Sunburst pearls",
    description: "Long nude almond tips with chocolate accents, gold details and pearl sunbursts.",
    styles: ["Baddie", "Gold & glitz"],
    photos: [{ file: "solar-muse.webp", alt: "Long nude and chocolate nails with pearl sunbursts and gold accents worn on both hands" }],
  },
  {
    id: "rose-cameo",
    name: "Rose Cameo",
    finish: "Blush · Pearl pink accents",
    description: "Tiny gold dots frame blush petals and an oval pink centrepiece on an ivory base.",
    styles: ["Bridal", "Florals", "Soft & subtle", "Gold & glitz"],
    photos: [{ file: "/bridal nails/WhatsApp .jpeg", alt: "Rose Cameo press-ons in blush with pearl pink accents" }],
  },
  {
    id: "pearl-veil",
    name: "Pearl Veil",
    finish: "Ivory · Crystal trim",
    description: "A pearly ivory finish with clusters of tiny crystals and fine gold edging around the cuticles.",
    styles: ["Bridal", "Soft & subtle", "Gold & glitz"],
    photos: [{ file: "/bridal nails/WhatsApp Image 2026-12-21 a.jpeg", alt: "Pearl Veil press-ons in ivory with crystal trim" }],
  },
  {
    id: "gilded-vows",
    name: "Gilded Vows",
    finish: "Champagne · Jewelled bands",
    description: "Translucent champagne tips with scattered gold flecks, raised bands and crystal clusters.",
    styles: ["Bridal", "Gold & glitz"],
    photos: [{ file: "/bridal nails/WhatsApp Image 2026-12-21 at 11..jpeg", alt: "Gilded Vows press-ons in champagne with jewelled bands" }],
  },
  {
    id: "ruby-garland",
    name: "Ruby Garland",
    finish: "Burgundy · Pink blossoms",
    description: "Wine-red tips, translucent petals and a slim gold outline alternate across this blush set.",
    styles: ["Bridal", "Florals", "French tips", "Gold & glitz"],
    photos: [{ file: "/bridal nails/WhatsApp Image 2026-12-21 at 11.48.19 PM.jpeg", alt: "Ruby Garland press-ons in burgundy with pink blossoms" }],
  },
  {
    id: "velvet-vow",
    name: "Velvet Vow",
    finish: "Merlot · Crystal bands",
    description: "Deep merlot tips sit beside a fan of sculpted petals, silver sparkle and a jewelled band.",
    styles: ["Bridal", "Florals", "French tips", "Gold & glitz"],
    photos: [{ file: "/bridal nails/WhatsApp Image 2026-12-21 at 11.48.20 PM.jpeg", alt: "Velvet Vow press-ons in merlot with crystal bands" }],
  },
  {
    id: "palace-rose",
    name: "Palace Rose",
    finish: "Mauve · Gold filigree",
    description: "Dusty mauve and cream pointed nails with sweeping gold scrolls and a hint of glitter.",
    styles: ["Bridal", "Gold & glitz"],
    photos: [{ file: "/bridal nails/WhatsApp Image 2026-12-21 at 11.48.21 PM.jpeg", alt: "Palace Rose press-ons in mauve with gold filigree" }],
  },
  {
    id: "rosewood",
    name: "Rosewood",
    finish: "Dusty rose · Metallic roses",
    description: "Rosewood shimmer, blush and raised rose motifs finished with fine gold contours.",
    styles: ["Bridal", "Florals", "Gold & glitz"],
    photos: [{ file: "/bridal nails/WhatsApp Image 2026-12-21 at 11.48.jpeg", alt: "Rosewood press-ons in dusty rose with metallic roses" }],
  },
  {
    id: "ivory-bloom",
    name: "Ivory Bloom",
    finish: "Cream · Sculpted petals",
    description: "Soft ivory nails with gold-edged tips and layers of sculpted cream petals.",
    styles: ["Bridal", "Florals", "Gold & glitz", "French tips"],
    photos: [{ file: "/bridal nails/WhatsApp Image 2026-12-21.jpeg", alt: "Ivory Bloom press-ons in cream with sculpted petals" }],
  },
  {
    id: "ballet-bloom",
    name: "Ballet Bloom",
    finish: "Pearl pink · White petals",
    description: "Pearly pink shimmer and blush tips with gold frames and a raised white blossom.",
    styles: ["Florals", "Soft & subtle", "Gold & glitz", "Bridal"],
    photos: [{ file: "/Polka dots and baddie colllection/1.jpeg", alt: "Ballet Bloom press-ons in pearl pink with white petals" }],
  },
  {
    id: "cocoa-garden",
    name: "Cocoa Garden",
    finish: "Toffee · Floral lattice",
    description: "Caramel and cream French tips with a fine lattice, a sculpted flower and small metallic studs.",
    styles: ["Florals", "French tips", "Gold & glitz"],
    photos: [{ file: "/Polka dots and baddie colllection/11.jpeg", alt: "Cocoa Garden press-ons in toffee with floral lattice" }],
  },
  {
    id: "cherry-mix",
    name: "Cherry Mix",
    finish: "Cherry · Bows and spots",
    description: "A cherry motif, tiny dots, bows, leopard print and a wavy stripe mix burgundy with soft nude.",
    styles: ["Baddie", "Polka dots", "French tips"],
    photos: [{ file: "/Polka dots and baddie colllection/111.jpeg", alt: "Cherry Mix press-ons in cherry with bows and spots" }],
  },
  {
    id: "love-letters",
    name: "Love Letters",
    finish: "Oxblood · Hearts and bows",
    description: "Glossy wine red alternates with fine ribbon bows and miniature burgundy hearts on cream.",
    styles: ["Baddie"],
    photos: [{ file: "/Polka dots and baddie colllection/1111.jpeg", alt: "Love Letters press-ons in oxblood with hearts and bows" }],
  },
  {
    id: "mocha-confetti",
    name: "Mocha Confetti",
    finish: "Cocoa · Blush dots",
    description: "Glossy cocoa, a little flower and pink dotted nails with thin metallic outlines.",
    styles: ["Polka dots", "Florals", "Baddie"],
    photos: [{ file: "/Polka dots and baddie colllection/11111.jpeg", alt: "Mocha Confetti press-ons in cocoa with blush dots" }],
  },
  {
    id: "wild-truffle",
    name: "Wild Truffle",
    finish: "Espresso · Leopard print",
    description: "Leopard spots and a silver star accent break up glossy, deep espresso nails.",
    styles: ["Baddie"],
    photos: [{ file: "/Polka dots and baddie colllection/11111111.jpeg", alt: "Wild Truffle press-ons in espresso with leopard print" }],
  },
  {
    id: "midnight-ink",
    name: "Midnight Ink",
    finish: "Navy · Leopard tips",
    description: "Pointed inky blue tips, sheer blush panels and navy leopard spots with a flash of shimmer.",
    styles: ["Baddie", "French tips"],
    photos: [{ file: "/Polka dots and baddie colllection/1111111111.jpeg", alt: "Midnight Ink press-ons in navy with leopard tips" }],
  },
  {
    id: "plum-safari",
    name: "Plum Safari",
    finish: "Plum · Tonal leopard",
    description: "Dark berry spots over a shimmery plum base, with a different pattern on every nail.",
    styles: ["Baddie"],
    photos: [{ file: "/Polka dots and baddie colllection/133.jpeg", alt: "Plum Safari press-ons in plum with tonal leopard" }],
  },
  {
    id: "cherry-dots",
    name: "Cherry Dots",
    finish: "Wine · Ivory dots",
    description: "A short, softly squared set with alternating glossy wine nails and burgundy dots on ivory.",
    styles: ["Polka dots"],
    photos: [{ file: "/Polka dots and baddie colllection/2.jpeg", alt: "Cherry Dots press-ons in wine with ivory dots" }],
  },
  {
    id: "sweetheart",
    name: "Sweetheart",
    finish: "Red · Heart tips",
    description: "Fine red stripes, tiny hearts, dotted accents and curved cherry tips on a creamy base.",
    styles: ["Polka dots", "French tips"],
    photos: [{ file: "/Polka dots and baddie colllection/3.jpeg", alt: "Sweetheart press-ons in red with heart tips" }],
  },
  {
    id: "bow-belle",
    name: "Bow Belle",
    finish: "Pink · Dotted French",
    description: "Black dots on white French tips, a glossy pink base and a tiny pink bow.",
    styles: ["Polka dots", "French tips", "Soft & subtle"],
    photos: [{ file: "/Polka dots and baddie colllection/4.jpeg", alt: "Bow Belle press-ons in pink with dotted french" }],
  },
  {
    id: "mulberry-bloom",
    name: "Mulberry Bloom",
    finish: "Berry · Pink petals",
    description: "A deep berry manicure with sheer pink flowers, little gold centres and curved tips.",
    styles: ["Florals", "French tips", "Bridal"],
    photos: [{ file: "/Polka dots and baddie colllection/5.jpeg", alt: "Mulberry Bloom press-ons in berry with pink petals" }],
  },
  {
    id: "latte-blossom",
    name: "Latte Blossom",
    finish: "Mocha · Cream florals",
    description: "Soft mocha nails alternate with cream petals, delicate gold lines and chocolate tips.",
    styles: ["Florals", "Soft & subtle", "French tips"],
    photos: [{ file: "/Polka dots and baddie colllection/6.jpeg", alt: "Latte Blossom press-ons in mocha with cream florals" }],
  },
  {
    id: "cranberry-kiss",
    name: "Cranberry Kiss",
    finish: "Burgundy · Pearl petals",
    description: "Burgundy, nude and ivory nails with miniature dots, a dimensional flower and a slim dark outline.",
    styles: ["Polka dots", "Florals", "Baddie"],
    photos: [{ file: "/Polka dots and baddie colllection/7.jpeg", alt: "Cranberry Kiss press-ons in burgundy with pearl petals" }],
  },
  {
    id: "bronze-daisy",
    name: "Bronze Daisy",
    finish: "Copper · Monochrome dots",
    description: "Mirror-like bronze, black dots on cream and white daisies with tiny golden centres.",
    styles: ["Polka dots", "Florals", "Gold & glitz"],
    photos: [{ file: "/Polka dots and baddie colllection/WhatsApp Image 2026-12-21 at 11.52.23 PM.jpeg", alt: "Bronze Daisy press-ons in copper with monochrome dots" }],
  },
];

export function nailPhoto(file: string) {
  return file.startsWith("/") ? file : nailsAssets + "/" + file;
}

export function relatedSets(current: NailSet, filter: NailFilter) {
  const category = filter !== "All sets" && current.styles.includes(filter) ? filter : current.styles[0];
  const overlap = (set: NailSet) => set.styles.filter(style => current.styles.includes(style)).length;
  const matches = nailSets
    .filter(set => set.id !== current.id && set.styles.includes(category))
    .sort((a, b) => overlap(b) - overlap(a))
    .slice(0, 4);
  return { category, matches };
}

export function formatNailsPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
