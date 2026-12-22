export type Guide = {
  slug: string; title: string; headline: string; category: string; description: string;
  cover: string; intro: string; collection: string; closing: string; takeaway: string;
  sections: { title: string; text: string; set?: string }[];
};

export const guides: Guide[] = [
  {
    slug: "heavy-bridal-nail-art", title: "Heavy bridal nail art for Indian weddings",
    headline: "Heavy bridal nails that hold their own next to mehendi",
    category: "Bridal styling", cover: "velvet-vow", collection: "bridal-press-on-nails",
    description: "Compare five Indian bridal nail looks with 3D flowers, crystals, gold work and pearls. Choose a set for your lehenga, mehendi and wedding jewellery.",
    intro: "Start with a picture of your bangles next to the border of your dupatta. Which detail catches the light first? That’s the one to repeat on your nails. Here are five ways to get a richly embellished manicure that still leaves the pattern of your mehendi easy to see.",
    sections: [
      { title: "Crystal bands for a merlot lehenga", set: "velvet-vow",
        text: "Velvet Vow puts the darkest colour at the tips. A sculpted flower and a row of crystals break up the red, much like the pale stones in a choker. Choose this combination if your outfit has silver embroidery or a mirror-work border. In a close-up of hands around a bouquet, the dark tips will trace the curve of the fingers." },
      { title: "Ivory petals against dark mehendi", set: "ivory-bloom",
        text: "A pale nail creates a clear edge against deep henna. Ivory Bloom builds up the petals and picks out the tips in gold. Try it with a cream silk saree, a pearl bag or a red lehenga with ivory embroidery. If you’ll be handling a fine net veil, ask about the height of the flowers before choosing a raised design." },
      { title: "Gold bands to echo your bangles", set: "gilded-vows",
        text: "If your chooda already supplies plenty of red, look at the gaps between the bangles. The champagne base and jewelled stripes in Gilded Vows pick up those thin flashes of gold. It’s a useful choice when you plan to change from a red ceremony outfit into a gold reception look without changing your nails." },
      { title: "Metallic roses for a tonal outfit", set: "rosewood",
        text: "With a dusty pink or rose-gold lehenga, the easiest way to add drama is through texture. Rosewood uses a similar shade across the set, then adds depth with raised roses and fine outlines. Look at the floral tips alongside your blouse embroidery to see whether the shapes feel related." },
      { title: "A pearl finish for the ring close-up", set: "pearl-veil",
        text: "Pearl Veil concentrates the sparkle near the cuticle, leaving an open area beside the fingertip. That space gives a coloured stone or a large engagement ring room in the photograph. Pick this one when your hands will already be wearing several rings or a haath phool." },
    ],
    closing: "Try the dupatta test",
    takeaway: "Before committing, lay the most delicate fabric you’ll wear beside your hand and think through pinning the pleats, fastening earrings and lifting the veil. If you want less height or a different length, send us the set name, an outfit photo and your event date. We’ll confirm what we can make and when it can arrive.",
  },
  {
    slug: "bridal-nails-for-red-lehenga", title: "Bridal nails for a red lehenga",
    headline: "Which nails go with your red lehenga?",
    category: "Colour guide", cover: "ruby-garland", collection: "bridal-press-on-nails",
    description: "Choose bridal nails for a red lehenga or saree. Compare burgundy French tips, gold filigree and pink flowers against scarlet, maroon and rani pink.",
    intro: "Two red lehengas can call for completely different manicures. Look at a single fold of the skirt near a window. Does the shadow turn brown, wine or pink? Then check the thread along the hem. These two details make it much easier to choose a tip colour and a metal finish.",
    sections: [
      { title: "Scarlet with a gold border", set: "ruby-garland",
        text: "Choose a darker red tip. Ruby Garland uses burgundy around a translucent pink flower, with a narrow gold line that picks up the zari. In photos the nails stay distinct against bright red fabric. This also works with a red silk saree when you want the gold border to carry through to your hands." },
      { title: "Wine or maroon with silver work", set: "velvet-vow",
        text: "Bring the nail photo next to a close-up of your blouse. If its stones reflect white light, try the crystal bands of Velvet Vow. The merlot tips repeat the shadow in a dark fold of silk. A little pale space around the petal makes it easier to see the detail when your hand is resting on your waist." },
      { title: "Antique red with muted gold", set: "palace-rose",
        text: "A very warm red can make a second, slightly different red look accidental. Try mauve and cream instead. The fine scrolls in Palace Rose echo antique embroidery, especially if the same shape appears on your bangles. Check the pointed silhouette in the full preview before deciding on length." },
      { title: "A rani pink dupatta over a red skirt", set: "rose-cameo",
        text: "Look for the lightest pink in the outfit, perhaps in a tiny embroidered petal. Rose Cameo carries that colour into a blush flower with a pink centre and tiny gold dots. This is also a good way to keep the same nails for a pastel pink engagement outfit and a red wedding outfit." },
    ],
    closing: "Photograph the two colours together",
    takeaway: "Put the dupatta and skirt side by side in daylight with one piece of jewellery. Take one wide photo and one close-up of the border, without a colour filter. Upload your favourite nail reference and the more useful outfit photo. Tell us which colour you want to repeat and which one to avoid.",
  },
  {
    slug: "polka-dot-nail-designs", title: "Polka dot French tip nails and 3 more designs",
    headline: "Four ways to wear polka dot nails",
    category: "The print edit", cover: "bow-belle", collection: "polka-dot-nails",
    description: "Compare spotted French tips, cherry red short nails, florals and mixed prints. Shop four polka dot press-on designs and see what to wear with each.",
    intro: "The space between the dots changes the whole manicure. A few black dots along a white tip look almost like lace from a distance. Dark red dots spread over an ivory nail read like a print. Start with the amount of pattern you want to see when you’re holding your phone.",
    sections: [
      { title: "Polka dot French tips with a bow", set: "bow-belle",
        text: "Bow Belle keeps the dots near the edge and leaves a clear stretch of pink below. A tiny bow gives the eye somewhere to land. Try this with a black dress and a single pink accessory. If you already wear white French tips, this is the smallest change of the four." },
      { title: "Short red nails with a little contrast", set: "cherry-dots",
        text: "On a shorter nail, a deep solid colour beside a patterned nail makes both easier to see. Cherry Dots uses wine red and an ivory base with rounded square edges. A cream kurta with a burgundy bag repeats the same two colours without introducing another print." },
      { title: "A flower in the middle of the pattern", set: "mocha-confetti",
        text: "Pink dots make the cocoa shades in Mocha Confetti feel softer. Notice how the flower breaks the rhythm of the dots. Pair the set with a pale pink shirt, brown trousers or a tan bag. For a printed outfit, pick a small detail from the fabric and compare its size with the flower." },
      { title: "Cherries, leopard and a wavy stripe", set: "cherry-mix",
        text: "Cherry Mix brings several motifs together on a warm nude base. The repeating burgundy is what makes the different prints feel connected. Wear it with a plain denim jacket or a monochrome outfit, and let the nails be the detail people notice up close." },
    ],
    closing: "Choose your print scale",
    takeaway: "Open a full preview and zoom out until the nails look roughly hand-sized. If your favourite part disappears, look for a larger motif. For a custom set, describe the base colour, dot colour and placement separately. For example, ask for a milky pink base, tiny wine dots on two nails and plain French tips on the rest.",
  },
  {
    slug: "french-tip-nail-colours", title: "Brown or burgundy French tip nails?",
    headline: "French tips beyond white. Which colour suits your outfit?",
    category: "French tips", cover: "espresso-stars", collection: "french-tip-nails",
    description: "Compare brown and burgundy French tip nails with pastel yellow and floral designs. See which press-ons suit gold jewellery, red outfits and soft neutrals.",
    intro: "Lay your favourite bag or shoes beside the outfit you’re planning to wear. A French tip takes up so little space that you can treat it like a trim. Pick the darkest accessory for a defined outline, or repeat a pale embroidered detail for a softer edge.",
    sections: [
      { title: "Brown French tip nails for warm neutrals", set: "espresso-stars",
        text: "Espresso Stars combines a dark brown curve with tortoiseshell and little gold stars. Look at the lighter amber patches in the pattern. They pick up camel, tan and honey tones, so the set works just as well with a cream knit and brown loafers as it does with a bronze silk kurta. Choose it if you like the sharp edge of black tips but wear mostly warm colours." },
      { title: "Burgundy French tip nails for evening", set: "ruby-garland",
        text: "Burgundy changes the outline from neutral to berry. In Ruby Garland a pink flower bridges the gap between the dark tip and the blush base. Try it next to a wine lip colour or a red dupatta. If your outfit already has three or four colours, use the small gold details to tie the nails to your earrings." },
      { title: "Butter yellow for a pale almond tip", set: "buttercream-french",
        text: "In Buttercream French the yellow edge is close in brightness to the peach base. It gives you a softer contrast than the chocolate set. Open the on-hand photo to see how the line follows the almond shape. Pale blue denim and a white shirt make the yellow visible, while a lemon kurta brings the whole look into one colour family." },
      { title: "A floral edge for a printed outfit", set: "latte-blossom",
        text: "Latte Blossom pairs cream flowers with brown curves and a milky base. It’s a useful middle ground if the solid espresso tip feels too dark. Compare the shape of the petals with the print on your outfit. A single small repeated flower can be easier to match than the exact colour of the fabric." },
    ],
    closing: "Decide how much tip you want",
    takeaway: "Cover part of the coloured edge in a close-up with your fingertip. If you prefer that finer line, ask us about a micro French version. Include your preferred shape and length in the notes so we can check the proportions before agreeing on a design.",
  },
  {
    slug: "press-on-nail-size-guide", title: "How to measure press-on nails at home",
    headline: "A press-on nail size guide for both hands",
    category: "Fit guide", cover: "buttercream-french", collection: "french-tip-nails",
    description: "Measure each nail in millimetres with clear tape and a ruler. Fill in a ten-finger sizing chart and copy the measurements for your custom nail request.",
    intro: "A thumbnail can look wider in a phone photo simply because it’s closer to the camera. For a useful fit check, measure the curve of each natural nail in millimetres. You’ll need clear tape, a fine pen and a ruler with millimetre marks.",
    sections: [
      { title: "Mark the widest point",
        text: "Start with your left thumb. Lay a short piece of tape across the widest part of the bare nail, from one side to the other. Smooth it gently over the curve without stretching it. Mark the two points where the nail meets the skin. Leave the skin itself out of the measurement." },
      { title: "Read the distance on a flat surface",
        text: "Lift the tape, lay it flat and line the first mark up with zero on the ruler. Read the second mark in millimetres. For example, 1.3 cm is 13 mm. If you’re between two marks, write down the half millimetre. Repeat the measurement if the tape creased." },
      { title: "Measure the other nine nails",
        text: "Work from thumb to little finger on each hand. The two thumbs can differ, so keep both rows. If the second reading on one finger looks very different, check that the tape went across the nail rather than diagonally. Width and the length you want beyond the fingertip are separate choices." },
    ],
    closing: "Ask for a fit check before ordering",
    takeaway: "Copy your measurements into the design notes with the name of the set you like, your preferred length and any unusually flat or curved nails. A size label can vary by shape and maker. We’ll check whether the design can be made in those widths and confirm the details with you.",
  },
];

export function getGuide(slug: string) {
  const guide = guides.find(g => g.slug === slug);
  if (!guide) throw new Error("Missing guide " + slug);
  return guide;
}
