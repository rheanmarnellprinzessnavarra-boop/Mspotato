import { PortfolioData } from '../types';

export const INITIAL_PORTFOLIO_DATA: PortfolioData = {
  poems: [
    {
      id: 'poem-1',
      title: 'Morning Geometry on Oak',
      writtenAt: 'October Morning',
      epigraph: 'On watching tea cool beside open watercolor pans.',
      motif: 'botanical',
      body: `The windowpane divides the sun
into three golden trapezoids
that drift across the grain of oak
like slow, unspoken postcards.

Steam rises from a speckled cup,
unspooling silver commas in the air,
while pressed chamomile sleeps flat
between the pages of an atlas.

Nothing demands a louder voice
than brushed brass catching light,
or wet vermilion meeting cotton rag
before the clock strikes nine.`,
    },
    {
      id: 'poem-2',
      title: 'Lanterns for Paper Boats',
      writtenAt: 'Late August Dusk',
      epigraph: 'For the evenings when the harbor turns the color of plums.',
      motif: 'coastal',
      body: `We folded last week's grocery lists
into sharp-prowed little vessels,
tucked beeswax stubs inside their holds,
and set them loose at low tide.

Each tiny flame became a star
that wandered down from Orion's belt
to inspect the barnacles and tidepools,
bobbing softly past the jetty stones.

Even the lighthouse keeper leaned out,
smiling at our miniature fleet—
how fragile things can cross dark water
when given just enough warm light.`,
    },
    {
      id: 'poem-3',
      title: 'The Stitch Counter’s Nocturne',
      writtenAt: 'November Rain',
      epigraph: 'Counted in trebles, chains, and kettle whistles.',
      motif: 'hearth',
      body: `Outside, the birch leaves tap the glass
like fingers asking for a scarf.
Inside, the wool remembers sheep,
clover meadows, and high wind.

Yarn over, pull through two,
a rhythmic liturgy of loops
that turns a loose and wandering thread
into a shield against December.

Every missed stitch leaves a window
where patience learned to breathe again;
every finished cuff holds warmth
long after lamps are blown asleep.`,
    },
    {
      id: 'poem-4',
      title: 'Observatory of Quiet Things',
      writtenAt: 'Winter Solstice',
      epigraph: 'Written in fountain ink by a frosted sill.',
      motif: 'celestial',
      body: `Keep an inventory of small wonders:
the click of an antique clasp,
dried lavender in linen drawers,
and frost ferning up the window glass.

Astronomers chart distant suns,
yet here upon a wooden desk
a single brass nib leaves behind
a constellation made of ink.`,
    },
  ],
  journals: [
    {
      id: 'journal-1',
      title: 'Sunbeams, Cardamom & Pressed Ferns',
      date: 'November 18, 2026',
      mood: 'Serene',
      washiColor: 'sage',
      location: 'Window Nook',
      body: `Moved the writing table two inches closer to the east window this morning so the sunlight hits my inkwell right around 8:15. I found three silver-fern fronds pressed inside an old botanical guide from two autumns ago—still crisp, smelling faintly of cedarwood.

Spent an unhurried hour swatching moss greens and raw ochre in my sketchbook while a pot of cardamom black tea steeped beside me. There is something restorative about letting a morning remain entirely unscheduled, measuring time only by how far the window shadow slides across the floorboards.`,
    },
    {
      id: 'journal-2',
      title: 'Notes from the Neighborhood Haberdashery',
      date: 'November 24, 2026',
      mood: 'Inspired',
      washiColor: 'ochre',
      location: 'Corner Yarn Shop',
      body: `Stopped into Mrs. Delgado’s little yarn and ribbon shop just before closing while the rain tapped the awning. Picked up two skeins of undyed oatmeal Merino and a handful of carved olive-wood buttons that look like miniature pebbles.

On the walk home, I sketched out a patchwork cardigan layout on the back of a receipt—alternating textured moss stitch squares with airy lacy cream panels. I want the collar to feel like wearing a favorite library blanket.`,
    },
    {
      id: 'journal-3',
      title: 'Midnight Matinee & Buttered Rosemary Popcorn',
      date: 'December 1, 2026',
      mood: 'Nostalgic',
      washiColor: 'rose',
      location: 'Attic Loft',
      body: `Rigged up the spare bedsheet against the sloped attic wall and rewatched an old hand-painted coastal film while the wind rattled the eaves. Kept a notebook in my lap to jot down color palettes: twilight indigo, lantern amber, terracotta roof tiles.

Funny how certain movies feel less like stories and more like places you can step inside to warm your hands for ninety minutes.`,
    },
  ],
  crochetPatterns: [
    {
      id: 'crochet-1',
      title: 'Sunburst Meadow Granny Coaster',
      yarnWeight: 'DK / Light Worsted Cotton',
      hookSize: '4.0 mm (G-6)',
      difficulty: 'Beginner',
      estimatedTime: '45 mins',
      paletteColors: ['#3A2618', '#E2A829', '#C05A36', '#7F9471'],
      imageUrl: '/src/assets/images/crochet_sunflower_coaster_1796296557426.jpg',
      materials: [
        '100% mercerized cotton yarn in Espresso, Mustard, Terracotta, and Sage',
        '4.0 mm ergonomic wooden crochet hook',
        'Tapestry needle for weaving in ends',
        'Embroidery scissors',
      ],
      steps: [
        'Round 1 (Espresso): Make a magic ring, ch 3 (counts as 1st dc), work 15 dc into ring. Join with sl st to top of ch-3. Fasten off. (16 dc)',
        'Round 2 (Mustard): Join in any st, ch 2. Work a 3-dc puff stitch in each stitch around, ch 1 between each puff. Join to first puff. (16 puffs)',
        'Round 3 (Mustard): Join in any ch-1 space. Work a 4-dc cluster stitch, ch 2 in each space around to form sunflower petals. Fasten off.',
        'Round 4 (Terracotta — Squaring the Circle): Join in any ch-2 space. *Work (3 tr, ch 2, 3 tr) for corner, then 3 dc in next sp, 3 hdc in next sp, 3 dc in next sp.* Repeat 4 times.',
        'Round 5 (Sage): Work 1 sc in every stitch around, placing (sc, ch 2, sc) in each corner ch-2 space. Fasten off and steam block flat.',
      ],
      notes: 'Cotton yarn holds the crisp petal definition beautifully under warm mugs.',
    },
    {
      id: 'crochet-2',
      title: 'Moss & Oatmeal Heirloom Cardigan',
      yarnWeight: 'Chunky / Bulky Wool (#5)',
      hookSize: '6.5 mm (K-10.5)',
      difficulty: 'Intermediate',
      estimatedTime: '14–18 hours',
      paletteColors: ['#2C4735', '#687C4D', '#E8DEC8', '#6B482F'],
      imageUrl: '/src/assets/images/crochet_moss_cardigan_1796296557630.jpg',
      materials: [
        '6 skeins Bulky Highland Wool (3 Forest Moss, 1 Meadow Olive, 2 Oatmeal Cream)',
        '6.5 mm wooden crochet hook & 5.5 mm hook for ribbing',
        '4 carved wooden buttons (28mm)',
        'Locking stitch markers',
      ],
      steps: [
        'Granny Squares (Make 24): Using alternating Moss, Olive, and Oatmeal, work 5-round solid granny squares measuring 6" x 6" each.',
        'Panel Assembly: Lay out 4x3 squares for the back panel and two 2x3 panels for the front. Join neatly using invisible mattress stitch.',
        'Sleeves: Attach yarn to armhole opening and work granny clusters in the round for 14 rounds, tapering gently at the cuff.',
        'Ribbed Placket & Collar: Switch to 5.5 mm hook and Oatmeal yarn. Work front-post/back-post double crochet ribbing along the neckline and front edges.',
        'Buttonholes: On row 3 of the right front band, ch 2 and skip 2 sts evenly spaced for the 4 wooden buttons. Sew buttons opposite.',
      ],
      notes: 'Block individual squares before seaming so the patchwork grid drapes evenly.',
    },
    {
      id: 'crochet-3',
      title: 'Woodland Toadstool Drawstring Pouch',
      yarnWeight: 'Worsted Weight Cotton-Wool Blend',
      hookSize: '3.75 mm (F-5)',
      difficulty: 'Intermediate',
      estimatedTime: '3 hours',
      paletteColors: ['#9E262E', '#EFE6D5', '#6F8A59', '#C8783A'],
      imageUrl: '/src/assets/images/crochet_mushroom_pouch_1796296558515.jpg',
      materials: [
        'Worsted weight yarn in Crimson, Warm Cream, plus scraps of Sage & Marigold',
        '3.75 mm crochet hook',
        '2 small wooden beads or acorn charms for drawstring tips',
        'Embroidery floss for wildflower cap motif',
      ],
      steps: [
        'Stem Base (Cream): Start with magic ring of 6 sc, increase by 6 sts each round until 48 sc. Work 14 rounds even in continuous spirals.',
        'Gill Rim: Switch to Back Loops Only for 1 round to create a crisp shelf, then begin red mushroom cap increases.',
        'Toadstool Cap (Crimson): Increase evenly to 66 sc over 4 rounds, work 6 rounds even, then decrease smoothly toward the crown.',
        'Eyelet Drawstring Row: Work (dc, ch 1, skip 1) around the top ruffle, followed by 2 rounds of scalloped shell edging.',
        'Embellishments: Crochet 6 tiny cream spots and stitch onto the cap; embroider a daisy sprig on the front and thread a braided cream cord.',
      ],
      notes: 'Perfect size for holding stitch markers, earbuds, or pressed keepsakes.',
    },
  ],
  movies: [
    {
      id: 'movie-1',
      title: 'The Lighthouse of Paper Boats',
      director: 'Clara Lindqvist',
      year: 2021,
      genre: 'Coastal Fable',
      rating: 5,
      posterUrl: '/src/assets/images/cinema_moonrise_art_1796296558614.jpg',
      accentGradient: 'from-[#212D4E] via-[#3B4B75] to-[#D49B38]',
      review:
        'Every frame feels hand-tinted with cobalt watercolor and salt air. A quiet, luminous story about two neighboring lighthouse keepers who send messages across the cove in candlelit origami boats whenever the fog rolls in.',
      pairingSnack: 'Salted shortbread & Earl Grey tea',
    },
    {
      id: 'movie-2',
      title: 'The Rooftop Lemon Conservatory',
      director: 'Matteo Bellini',
      year: 2024,
      genre: 'Sunlit Romance',
      rating: 4.5,
      posterUrl: '/src/assets/images/cinema_atelier_art_1796296558966.jpg',
      accentGradient: 'from-[#5F7B4D] via-[#B78B36] to-[#D66843]',
      review:
        'A love letter to slow afternoons, potted Meyer lemon trees, and an old glass greenhouse perched six stories above Rome. Warm brass string lights, gentle acoustic guitar, and a very opinionated ginger tabby steal every scene.',
      pairingSnack: 'Lemon olive oil cake',
    },
    {
      id: 'movie-3',
      title: 'Letters from the Bookbinder’s Daughter',
      director: 'Haruki Sato',
      year: 2019,
      genre: 'Whimsical Drama',
      rating: 4.8,
      accentGradient: 'from-[#6C2F39] via-[#A45D44] to-[#E2B76A]',
      review:
        'Set inside a wooden Kyoto bindery during rainy season, where forgotten marginalia tucked inside antique volumes leads an apprentice restorer on a gentle scavenger hunt across neighborhood teahouses and tram stops.',
      pairingSnack: 'Roasted hojicha & chestnut pastries',
    },
  ],
};
