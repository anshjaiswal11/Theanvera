import { nailSets, type NailSet } from "./anvera-nails";

type Collection = {
  slug: string; filter: NailSet["styles"][number]; title: string; description: string;
  tip: string; guide: string; cover: string;
};
export const collections: Collection[] = [
  {
    slug: "bridal-press-on-nails", filter: "Bridal", title: "Bridal press-on nails",
    description: "Shop Indian wedding nails with sculpted flowers, gold borders and crystal details. Compare red, ivory and blush sets for your mehendi, wedding or reception.",
    tip: "Hold your ring beside the photo. A pale base frames a colourful stone, while a burgundy tip echoes a red lehenga without covering the whole nail in red.",
    guide: "heavy-bridal-nail-art", cover: "velvet-vow",
  },
  {
    slug: "polka-dot-nails", filter: "Polka dots", title: "Polka dot press-on nails",
    description: "Explore spotted French tips, cherry red dots and soft pink bows. Choose a playful pattern for a weekend outfit or a wedding guest look.",
    tip: "To see how bold a print will feel, look at the whole set at arm’s length. Cherry Dots reads as a block of wine red. Bow Belle leaves more of the pale base visible.",
    guide: "polka-dot-nail-designs", cover: "bow-belle",
  },
  {
    slug: "baddie-nails", filter: "Baddie", title: "Baddie press-on nails",
    description: "Find statement press-ons with leopard print, deep plum, tortoiseshell and glossy chocolate tips. Compare the designs with gold, silver or pearl accents.",
    tip: "Try Midnight Ink with a navy dress and silver rings. For a warmer look, pick up the amber tones of Espresso Stars with a gold cuff.",
    guide: "polka-dot-nail-designs", cover: "wild-truffle",
  },
  {
    slug: "floral-nails", filter: "Florals", title: "Floral press-on nails",
    description: "Shop floral nail designs from tiny painted blooms to raised 3D petals. Find a match for embroidered outfits, garden parties and wedding celebrations.",
    tip: "Pick one flower from your outfit and compare the shape. A large appliqué pairs beautifully with Ivory Bloom, while scattered embroidery works with the finer petals of Ruby Garland.",
    guide: "heavy-bridal-nail-art", cover: "ivory-bloom",
  },
  {
    slug: "soft-press-on-nails", filter: "Soft & subtle", title: "Soft pink and nude press-on nails",
    description: "Explore soft blush, pearl and peach-nude nails with delicate details. Choose understated French tips or a hint of shimmer for an engagement.",
    tip: "For a ring photo, compare Pearl Veil with Ribbon Rosé. The first gives a cool ivory background, while the second brings a rosy reflection and a tiny gold bow.",
    guide: "press-on-nail-size-guide", cover: "ribbon-rose",
  },
  {
    slug: "gold-nail-art", filter: "Gold & glitz", title: "Gold and glitter press-on nails",
    description: "Shop gold nail art with fine metallic lines, crystal bands and shimmer. Browse festive and wedding press-ons to pair with Indian jewellery.",
    tip: "Match the scale of your jewellery. A delicate gold chain picks up slim gold outlines, while a statement kada can carry a broader jewelled band.",
    guide: "bridal-nails-for-red-lehenga", cover: "gilded-vows",
  },
  {
    slug: "french-tip-nails", filter: "French tips", title: "French tip press-on nails",
    description: "Compare pastel yellow, chocolate, floral and burgundy French tips. See the shape, colour and accent details of each press-on set before you buy.",
    tip: "For a small pop of colour, start with Buttercream French. For a more defined edge in photos, compare the darker tips of Ruby Garland and Espresso Stars.",
    guide: "french-tip-nail-colours", cover: "buttercream-french",
  },
];

export const findSet = (id: string) => {
  const product = nailSets.find(p => p.id === id);
  if (!product) throw new Error("Missing nail set " + id);
  return product;
};
export const productPath = (id: string) => "/products/" + id;
export const collectionPath = (slug: string) => "/collections/" + slug;
export const guidePath = (slug: string) => "/blog/" + slug;
