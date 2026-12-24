// Initial catalogue for a fresh database. After launch this is all managed from the admin panel.
// `npm run seed` wipes and reloads categories, products, banners, settings and reviews.

const photo = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80`;
// Main shot + two close-up crops of the same photograph
const gallery = (id, alt) => [
  { url: photo(id), alt },
  { url: `${photo(id)}&crop=focalpoint&fp-x=0.38&fp-y=0.45&fp-z=1.7`, alt: `${alt} — detail` },
  { url: `${photo(id)}&crop=focalpoint&fp-x=0.62&fp-y=0.58&fp-z=2.3`, alt: `${alt} — close-up` }
];

const P = {
  temple: "1601121141461-9d6647bca1ed", pearlBox: "1515562141207-7a88fb7ce338", sapphireLayer: "1599643478518-a784e5dc4c8f",
  heart: "1588444837495-c6cfeb53f32d", leaf: "1590548784585-643d2b9f2925", coin: "1599459183200-59c7687a0275",
  choker: "1611652022419-a9419f74343d", pearlDrop: "1611085583191-a3b181a88401", charms: "1506630448388-4e683c67ddb0",
  solitaire: "1605100804763-247f67b3557e", pinkSapphire: "1603561591411-07134e71a2a9", stack: "1543294001-f7cd5d7fb516",
  gemRings: "1608042314453-ae338d80c427", bands: "1622398925373-3f91b1e275f5", chandelier: "1535632066927-ab7c9ab60908",
  twistHoops: "1617038220319-276d3cfab638", blueHeart: "1630019852942-f89202989a59", huggies: "1600721391776-b5cd0e0048f9",
  tennis: "1573408301185-9146fe634ad0", paisley: "1611591437281-460bfbe1220a", linkGold: "1602173574767-37ac01994b2a",
  infinity: "1596944924616-7b38e7cfac36"
};

// ---------- Categories ----------
// Types with their subcategories (products point at these)
export const typeCategories = [
  { name: "Necklace Sets", slug: "necklace-sets", image: photo(P.temple), description: "Statement necklaces and matching sets, from temple kundan to pearl strands.",
    children: [["Bridal Sets", "bridal-sets"], ["Chokers", "chokers"], ["Strands & Layered", "strands-layered"]] },
  { name: "Earrings", slug: "earrings", image: photo(P.chandelier), description: "Chandeliers, jhumkas, hoops and everyday studs.",
    children: [["Drops & Danglers", "drops-danglers"], ["Hoops & Huggies", "hoops-huggies"], ["Studs", "studs"]] },
  { name: "Rings", slug: "rings", image: photo(P.solitaire), description: "Engagement solitaires, cocktail rings and wedding bands.",
    children: [["Engagement Rings", "engagement-rings"], ["Cocktail Rings", "cocktail-rings"], ["Bands", "bands"], ["Stackable Rings", "stackable-rings"]] },
  { name: "Bangles", slug: "bangles", image: photo(P.paisley), description: "Kadas and bangles in gold, rose gold and diamonds.", children: [] },
  { name: "Bracelets", slug: "bracelets", image: photo(P.tennis), description: "Tennis bracelets, gold links and delicate chains.",
    children: [["Tennis Bracelets", "tennis-bracelets"], ["Chain Bracelets", "chain-bracelets"]] },
  { name: "Pendants", slug: "pendants", image: photo(P.heart), description: "Diamond, gold and pearl pendants to wear every day.",
    children: [["Diamond Pendants", "diamond-pendants"], ["Gold Pendants", "gold-pendants"], ["Pearl Pendants", "pearl-pendants"]] },
  { name: "Chains", slug: "chains", image: photo(P.leaf), description: "Fine gold chains for layering or wearing solo.", children: [] },
  { name: "Mangalsutra", slug: "mangalsutra", description: "Modern and traditional mangalsutras.", children: [] },
  { name: "Nose Pins", slug: "nose-pins", description: "Diamond and gold nose pins and nathnis.", children: [] },
  { name: "Anklets", slug: "anklets", description: "Silver and gold payals and anklets.", children: [] }
];

export const materialCategories = [
  { name: "Gold Jewellery", slug: "gold-jewellery", matchValue: "gold", image: photo(P.linkGold), description: "BIS hallmarked 18K and 22K gold." },
  { name: "Diamond Jewellery", slug: "diamond-jewellery", matchValue: "diamond", image: photo(P.tennis), description: "IGI certified, conflict-free diamonds." },
  { name: "Silver Jewellery", slug: "silver-jewellery", matchValue: "silver", image: photo(P.huggies), description: "925 sterling silver, hallmarked." },
  { name: "Artificial Jewellery", slug: "artificial-jewellery", matchValue: "artificial", image: photo(P.blueHeart), description: "Gold-plated fashion jewellery for every day." }
];

export const occasionCategories = [
  { name: "Bridal Jewellery", slug: "bridal-jewellery", matchValue: "bridal", image: photo(P.temple), description: "Heirlooms for your forever — kundan, polki and diamonds." },
  { name: "Festive", slug: "festive", matchValue: "festive", image: photo(P.paisley), description: "Shine through Diwali, Karva Chauth and every celebration." },
  { name: "Engagement", slug: "engagement", matchValue: "engagement", image: photo(P.solitaire), description: "Solitaires and bands for the big question." },
  { name: "Party Wear", slug: "party-wear", matchValue: "party", image: photo(P.chandelier), description: "Statement pieces made for grand entrances." },
  { name: "Daily Wear", slug: "daily-wear", matchValue: "daily", image: photo(P.huggies), description: "Light, comfortable everyday fine jewellery." },
  { name: "Gifting", slug: "gifting", matchValue: "gifting", image: photo(P.heart), description: "Thoughtful gifts they'll treasure forever." }
];

// ---------- Products ----------
// cat/sub are category slugs; resolved to ids by the seeder. `ageDays` sets createdAt for "Newest".
const RING_SIZES = ["8", "10", "12", "14", "16", "18"];

export const products = [
  { name: "Rani Temple Kundan Set", sku: "GH-NS-001", cat: "necklace-sets", sub: "bridal-sets", photo: P.temple,
    shortDescription: "Temple choker with ruby motifs and matching jhumka studs.",
    description: "A temple-inspired choker with cascading gold beads and Burmese ruby-set motifs, paired with matching jhumka studs. Handcrafted by our karigars over 180 hours, finished with an antique gold polish.",
    regularPrice: 268000, sellingPrice: 245000, material: "gold", purity: "22K", metalColour: "Yellow", metalWeight: 86.4,
    stones: [{ name: "Burmese Ruby", count: 42, weight: "6.8 ct" }], occasions: ["bridal", "festive"], stock: 3,
    isFeatured: true, isBestSeller: true, soldCount: 128, views: 5400, ageDays: 120, tags: ["temple", "kundan", "choker"] },
  { name: "Maharani Pearl Strand", sku: "GH-NS-002", cat: "necklace-sets", sub: "strands-layered", photo: P.pearlBox,
    shortDescription: "Hand-matched South Sea pearls with a rose-cut diamond clasp.",
    description: "Lustrous hand-matched South Sea pearls finished with a rose-cut diamond clasp in 18K white gold. Presented in our signature velvet case.",
    regularPrice: 92000, sellingPrice: 86500, material: "gold", purity: "18K", metalColour: "White", metalWeight: 4.2,
    diamond: { weight: "0.18 ct", count: 12, clarity: "VS", colour: "G-H", cut: "Rose" },
    stones: [{ name: "South Sea Pearl", count: 48, details: "9–10 mm, AAA lustre" }], occasions: ["bridal", "gifting"], stock: 6,
    isFeatured: true, isBestSeller: true, soldCount: 96, views: 4100, ageDays: 200, tags: ["pearl", "strand"] },
  { name: "Midnight Sapphire Layers", sku: "GH-PD-003", cat: "pendants", sub: "gold-pendants", photo: P.sapphireLayer,
    shortDescription: "Two layered chains with a blue topaz drop and pavé crescent.",
    description: "Two delicate chains — a faceted London blue topaz drop above a pavé crescent — designed to be worn together or apart.",
    regularPrice: 58900, sellingPrice: 54900, material: "gold", purity: "18K", metalColour: "Yellow", metalWeight: 7.6,
    stones: [{ name: "London Blue Topaz", count: 1, weight: "2.1 ct" }], occasions: ["party", "gifting"], stock: 9,
    isNewArrival: true, isTrending: true, soldCount: 61, views: 3300, ageDays: 9, tags: ["layered", "topaz"] },
  { name: "Amour Diamond Heart", sku: "GH-PD-004", cat: "pendants", sub: "diamond-pendants", photo: P.heart,
    shortDescription: "An open heart traced in brilliant-cut diamonds.",
    description: "An open heart traced in brilliant-cut diamonds on a fine bead chain. The quintessential gift of love, with an IGI certificate.",
    regularPrice: 76000, sellingPrice: 72000, material: "diamond", purity: "18K", metalColour: "White", metalWeight: 3.9,
    diamond: { weight: "0.42 ct", count: 24, clarity: "VVS2", colour: "F", cut: "Round Brilliant" }, occasions: ["gifting", "engagement"], stock: 12,
    isBestSeller: true, isFeatured: true, soldCount: 143, views: 6200, ageDays: 160, tags: ["heart", "love"] },
  { name: "Laurel Leaf Chain", sku: "GH-CH-005", cat: "chains", photo: P.leaf,
    shortDescription: "Sculpted laurel leaves layered with a fine pearl lariat.",
    description: "Sculpted laurel leaves link into a graceful collar, layered with a whisper-fine pearl lariat.",
    regularPrice: 38750, sellingPrice: 38750, material: "gold", purity: "18K", metalColour: "Yellow", metalWeight: 6.1,
    occasions: ["daily", "gifting"], stock: 7, isTrending: true, soldCount: 38, views: 1900, ageDays: 75, tags: ["leaf", "chain"] },
  { name: "Sovereign Coin Pendant", sku: "GH-PD-006", cat: "pendants", sub: "gold-pendants", photo: P.coin,
    shortDescription: "Hammered gold medallion on a paperclip chain.",
    description: "A hammered gold medallion hung from a paperclip chain — a modern heirloom, made for everyday.",
    regularPrice: 31500, sellingPrice: 29900, material: "gold", purity: "22K", metalColour: "Yellow", metalWeight: 5.4,
    occasions: ["daily", "gifting"], stock: 15, isNewArrival: true, soldCount: 52, views: 2500, ageDays: 5, tags: ["coin", "medallion"] },
  { name: "Étoile Choker Duo", sku: "GH-NS-007", cat: "necklace-sets", sub: "chokers", photo: P.choker,
    shortDescription: "Starry zircon-station choker with a petite drop.",
    description: "A starry station choker with a petite solitaire drop, in rhodium-plated 925 sterling silver set with zircons.",
    regularPrice: 9900, sellingPrice: 8900, material: "silver", purity: "925", metalColour: "White", metalWeight: 9.8,
    stones: [{ name: "Cubic Zirconia", count: 18 }], occasions: ["daily", "party"], stock: 20, isNewArrival: true, isTrending: true,
    soldCount: 27, views: 1600, ageDays: 14, tags: ["choker", "silver"] },
  { name: "Perle Drop Pendant", sku: "GH-PD-008", cat: "pendants", sub: "pearl-pendants", photo: P.pearlDrop,
    shortDescription: "A single baroque pearl on a fine gold chain.",
    description: "A single baroque freshwater pearl suspended on a whisper-thin 18K gold chain. Effortless, luminous, timeless.",
    regularPrice: 24500, sellingPrice: 24500, material: "gold", purity: "18K", metalColour: "Yellow", metalWeight: 2.8,
    stones: [{ name: "Baroque Freshwater Pearl", count: 1, details: "11 mm" }], occasions: ["daily", "gifting"], stock: 10,
    soldCount: 44, views: 2100, ageDays: 90, tags: ["pearl"] },
  { name: "Charm Pendant Trio", sku: "GH-PD-009", cat: "pendants", sub: "gold-pendants", photo: P.charms,
    shortDescription: "Three gold-plated charm pendants to mix and match.",
    description: "A trio of gold-plated charm pendants — teardrop, locket and disc — on adjustable chains. Fashion jewellery, nickel-free.",
    regularPrice: 3299, sellingPrice: 2499, material: "artificial", purity: "Gold-plated brass", metalColour: "Yellow",
    occasions: ["daily", "gifting"], stock: 40, isNewArrival: true, soldCount: 88, views: 2900, ageDays: 3, tags: ["charm", "fashion"] },

  { name: "Seraphine Halo Solitaire", sku: "GH-RG-010", cat: "rings", sub: "engagement-rings", photo: P.solitaire,
    shortDescription: "Round brilliant solitaire in a rose-gold milgrain halo.",
    description: "A round brilliant solitaire wrapped in a rose-gold milgrain halo on a split pavé platinum shank. Our most-loved proposal ring, IGI certified.",
    regularPrice: 159000, sellingPrice: 148000, material: "diamond", purity: "PT950 & 18K", metalColour: "White & Rose", metalWeight: 4.6,
    diamond: { weight: "1.00 ct centre + 0.36 ct", count: 41, clarity: "VS1", colour: "F", cut: "Round Brilliant" },
    sizes: RING_SIZES, occasions: ["engagement", "bridal"], stock: 4, isFeatured: true, isBestSeller: true, soldCount: 211, views: 8800, ageDays: 240, tags: ["solitaire", "proposal"] },
  { name: "Rosé Sapphire Cushion", sku: "GH-RG-011", cat: "rings", sub: "cocktail-rings", photo: P.pinkSapphire,
    shortDescription: "Cushion-cut pink sapphire with a micro-pavé halo.",
    description: "A blushing cushion-cut Ceylon pink sapphire framed by a halo of micro-pavé diamonds in 18K rose gold.",
    regularPrice: 104000, sellingPrice: 96800, material: "diamond", purity: "18K", metalColour: "Rose", metalWeight: 3.7,
    diamond: { weight: "0.28 ct", count: 30, clarity: "VS", colour: "G", cut: "Round" },
    stones: [{ name: "Ceylon Pink Sapphire", count: 1, weight: "1.6 ct" }], sizes: RING_SIZES, occasions: ["party", "engagement"],
    stock: 5, isNewArrival: true, soldCount: 73, views: 3900, ageDays: 11, tags: ["sapphire", "cocktail"] },
  { name: "Trinity Stack Rings", sku: "GH-RG-012", cat: "rings", sub: "stackable-rings", photo: P.stack,
    shortDescription: "Three woven-gold bands crowned with diamond motifs.",
    description: "Three woven-gold bands crowned with diamond motifs — a circle, a heart and a trio of bars. Wear them stacked or apart.",
    regularPrice: 72000, sellingPrice: 68200, material: "diamond", purity: "18K", metalColour: "Yellow", metalWeight: 8.2,
    diamond: { weight: "0.34 ct", count: 46, clarity: "SI1", colour: "G-H", cut: "Round" }, sizes: RING_SIZES,
    variants: [{ label: "Yellow Gold", stock: 4 }, { label: "Rose Gold", stock: 2 }], occasions: ["daily", "gifting"],
    stock: 6, isTrending: true, soldCount: 58, views: 2700, ageDays: 60, tags: ["stack"] },
  { name: "Pebble Gemstone Rings", sku: "GH-RG-013", cat: "rings", sub: "cocktail-rings", photo: P.gemRings,
    shortDescription: "Cabochon amazonite and carnelian in beaded bezels.",
    description: "Cabochon gemstones in hand-beaded bezels, crafted in gold-vermeil 925 sterling silver. Stack them, gift them, collect them all.",
    regularPrice: 6900, sellingPrice: 5400, material: "silver", purity: "925 Gold Vermeil", metalColour: "Yellow", metalWeight: 6.0,
    stones: [{ name: "Amazonite", count: 1 }, { name: "Carnelian", count: 1 }], sizes: RING_SIZES, occasions: ["daily", "gifting"],
    stock: 18, soldCount: 31, views: 1500, ageDays: 45, tags: ["gemstone"] },
  { name: "Eternal Vows Bands", sku: "GH-RG-014", cat: "rings", sub: "bands", photo: P.bands,
    shortDescription: "A matching pair of comfort-fit wedding bands.",
    description: "A matching pair of comfort-fit 22K wedding bands with a satin finish. Complimentary engraving included.",
    regularPrice: 58000, sellingPrice: 58000, material: "gold", purity: "22K", metalColour: "Yellow", metalWeight: 9.4,
    sizes: RING_SIZES, occasions: ["bridal", "engagement"], stock: 8, isBestSeller: true, soldCount: 167, views: 5100, ageDays: 300, tags: ["couple", "wedding"] },

  { name: "Neelam Chandeliers", sku: "GH-ER-015", cat: "earrings", sub: "drops-danglers", photo: P.chandelier,
    shortDescription: "Pear-cut sapphires encircled by baguette diamonds.",
    description: "Pear-cut royal blue sapphires encircled by baguette and round diamonds, set in platinum. Made for grand entrances.",
    regularPrice: 121000, sellingPrice: 112000, material: "diamond", purity: "PT950", metalColour: "White", metalWeight: 11.2,
    diamond: { weight: "2.10 ct", count: 64, clarity: "VS", colour: "F-G", cut: "Baguette & Round" },
    stones: [{ name: "Blue Sapphire", count: 2, weight: "4.4 ct" }], occasions: ["party", "bridal"], stock: 2,
    isFeatured: true, isBestSeller: true, soldCount: 84, views: 4700, ageDays: 150, tags: ["sapphire", "chandelier"] },
  { name: "Torsade Gold Hoops", sku: "GH-ER-016", cat: "earrings", sub: "hoops-huggies", photo: P.twistHoops,
    shortDescription: "Rope-twisted hoops with a mirror polish.",
    description: "Rope-twisted 22K hoops with a mirror polish. Light enough for every day, bold enough for every occasion.",
    regularPrice: 27600, sellingPrice: 27600, material: "gold", purity: "22K", metalColour: "Yellow", metalWeight: 4.9,
    occasions: ["daily", "festive"], stock: 14, isTrending: true, soldCount: 102, views: 3600, ageDays: 80, tags: ["hoops"] },
  { name: "Cœur Bleu Drops", sku: "GH-ER-017", cat: "earrings", sub: "drops-danglers", photo: P.blueHeart,
    shortDescription: "Faceted blue heart crystals on gold-plated hooks.",
    description: "Faceted heart crystals on gold-plated French hooks — a playful flash of colour. Hypoallergenic, nickel-free.",
    regularPrice: 2499, sellingPrice: 1899, material: "artificial", purity: "Gold-plated brass", metalColour: "Yellow",
    stones: [{ name: "Blue Crystal", count: 2 }], occasions: ["party", "gifting"], stock: 35, isNewArrival: true,
    soldCount: 49, views: 2200, ageDays: 7, tags: ["heart", "crystal"] },
  { name: "Lune Huggie Hoops", sku: "GH-ER-018", cat: "earrings", sub: "hoops-huggies", photo: P.huggies,
    shortDescription: "Chunky domed huggies in gold-plated sterling silver.",
    description: "Chunky domed huggies that sit close to the lobe, in 18K gold-plated 925 sterling silver. Your new forever pair.",
    regularPrice: 3900, sellingPrice: 3400, material: "silver", purity: "925", metalColour: "Yellow", metalWeight: 5.2,
    occasions: ["daily"], stock: 25, isTrending: true, soldCount: 66, views: 2400, ageDays: 30, tags: ["huggies"] },

  { name: "Celeste Tennis Cuff", sku: "GH-BR-019", cat: "bracelets", sub: "tennis-bracelets", photo: P.tennis,
    shortDescription: "Bezel-set diamonds linked by ribbons of pavé.",
    description: "Bezel-set round diamonds linked by ribbons of pavé in platinum. Pure brilliance from every angle.",
    regularPrice: 199000, sellingPrice: 186000, material: "diamond", purity: "PT950", metalColour: "White", metalWeight: 14.6,
    diamond: { weight: "4.00 ct", count: 96, clarity: "VS1", colour: "E-F", cut: "Round Brilliant" }, occasions: ["party", "bridal"],
    stock: 2, isFeatured: true, isBestSeller: true, soldCount: 58, views: 4400, ageDays: 110, tags: ["tennis", "cuff"] },
  { name: "Paisley Rose Bangle", sku: "GH-BG-020", cat: "bangles", photo: P.paisley,
    shortDescription: "Paisley motifs in rose gold and diamonds.",
    description: "Traditional paisley (keri) motifs reimagined in 18K rose gold and glittering diamonds. Openable with a safety clasp.",
    regularPrice: 89000, sellingPrice: 84300, material: "diamond", purity: "18K", metalColour: "Rose", metalWeight: 17.3,
    diamond: { weight: "1.20 ct", count: 120, clarity: "SI", colour: "G-H", cut: "Round" }, sizes: ["2.4", "2.6", "2.8"],
    occasions: ["festive", "bridal"], stock: 5, isFeatured: true, soldCount: 77, views: 3200, ageDays: 20, tags: ["paisley", "kada"] },
  { name: "Riviera Link Bracelet", sku: "GH-BR-021", cat: "bracelets", sub: "chain-bracelets", photo: P.linkGold,
    shortDescription: "Generous oval links in high-polish 22K gold.",
    description: "Generous oval links in high-polish 22K gold with a hidden box clasp.",
    regularPrice: 46800, sellingPrice: 46800, material: "gold", purity: "22K", metalColour: "Yellow", metalWeight: 8.9,
    occasions: ["daily", "festive"], stock: 0, isTrending: true, soldCount: 41, views: 2000, ageDays: 65, tags: ["link"] },
  { name: "Infinity Link Bracelet", sku: "GH-BR-022", cat: "bracelets", sub: "chain-bracelets", photo: P.infinity,
    shortDescription: "Fluid figure-eight links that drape on the wrist.",
    description: "Fluid figure-eight links in 18K gold that drape beautifully on the wrist. Pairs perfectly with our stacking rings.",
    regularPrice: 33900, sellingPrice: 31200, material: "gold", purity: "18K", metalColour: "Yellow", metalWeight: 5.7,
    occasions: ["daily", "gifting"], stock: 9, isNewArrival: true, soldCount: 35, views: 1700, ageDays: 2, tags: ["infinity"] }
].map(p => ({ ...p, images: gallery(p.photo, p.name) }));

// ---------- Banners ----------
export const banners = [
  { placement: "hero", eyebrow: "The Bridal Edit 2026", heading: "Heirlooms for", headingAccent: "your forever",
    description: "Temple kundan and Burmese rubies, hand-set in 22K gold by master karigars.",
    buttonText: "Shop Bridal", buttonLink: "/category/bridal-jewellery", desktopImage: photo(P.temple), sortOrder: 1 },
  { placement: "hero", eyebrow: "Pearls of the Maharani", heading: "Luminous,", headingAccent: "timeless grace",
    description: "Hand-matched South Sea pearls, presented in our signature velvet case.",
    buttonText: "Shop Necklaces", buttonLink: "/category/necklace-sets", desktopImage: photo(P.pearlBox), sortOrder: 2 },
  { placement: "hero", eyebrow: "Diamond Atelier", heading: "Brilliance,", headingAccent: "unveiled",
    description: "IGI-certified diamonds in platinum — light, captured forever.",
    buttonText: "Shop Diamonds", buttonLink: "/category/diamond-jewellery", desktopImage: photo(P.tennis), sortOrder: 3 },
  { placement: "collection", eyebrow: "Bridal Collection", heading: "Heirlooms for your", headingAccent: "forever",
    description: "Temple kundan, polki and uncut diamonds — set by third-generation karigars in 22K gold. Book a private consultation and let us craft the trousseau of your dreams.",
    buttonText: "Explore Bridal", buttonLink: "/category/bridal-jewellery", desktopImage: photo(P.temple), sortOrder: 1 },
  { placement: "collection", eyebrow: "Festive Collection", heading: "Light up every", headingAccent: "celebration",
    description: "Rose-gold bangles, twisted hoops and gold links that glow through Diwali nights and wedding sangeets.",
    buttonText: "Shop Festive", buttonLink: "/category/festive", desktopImage: photo(P.paisley), sortOrder: 2 },
  { placement: "offer", eyebrow: "Festive Offer", heading: "Flat 10% off", headingAccent: "on diamond jewellery",
    description: "Use code GAHNA10 at checkout. Valid on orders above ₹25,000.",
    buttonText: "Shop Diamonds", buttonLink: "/category/diamond-jewellery", desktopImage: photo(P.stack), sortOrder: 1 }
];

// ---------- Settings ----------
export const settings = {
  key: "site",
  siteName: "GAHNA",
  tagline: "Fine Jewellery, handcrafted in India",
  contact: { phone: "+91 98765 43210", whatsapp: "+91 98765 43210", email: "care@gahna.in", address: "MI Road, Jaipur, Rajasthan 302001", hours: "Mon – Sun, 11am – 8pm" },
  social: { instagram: "https://instagram.com/gahna.jewels", facebook: "https://facebook.com/gahna.jewels", youtube: "https://youtube.com/@gahna", pinterest: "https://pinterest.com/gahnajewels" },
  gstNumber: "08ABCDE1234F1Z5",
  shippingCharge: 299,
  freeShippingAbove: 25000,
  taxRate: 3,
  codEnabled: true,
  codMaxOrder: 100000,
  returnWindowDays: 15,
  announcements: [
    "Complimentary insured shipping on orders above ₹25,000",
    "BIS hallmarked gold · IGI certified diamonds",
    "Lifetime exchange on every piece",
    "Festive offer — 10% off diamonds with code GAHNA10"
  ],
  homeSections: [
    { key: "hero" }, { key: "promises" }, { key: "categories", title: "Shop by Category" },
    { key: "newArrivals", title: "New Arrivals" }, { key: "collections", title: "Featured Collections" },
    { key: "bestSellers", title: "Best Sellers" }, { key: "occasions", title: "Shop by Occasion" },
    { key: "trending", title: "Trending Now" }, { key: "offer" }, { key: "recentlyViewed", title: "Recently Viewed" },
    { key: "brandStory" }, { key: "reviews", title: "From our Patrons" }, { key: "instagram", title: "Worn by You" },
    { key: "newsletter" }
  ].map(s => ({ enabled: true, ...s })),
  brandStory: {
    eyebrow: "Our Story",
    title: "Crafted with devotion, worn with pride",
    text: "What began as a small workshop in Jaipur is today a house of fine jewellery cherished across generations. Every GAHNA piece is sketched by hand, cast in certified metal and finished by artisans who have spent a lifetime perfecting a single craft.",
    stats: [
      { value: 28, suffix: "+", label: "Years of craft" }, { value: 52000, suffix: "+", label: "Happy patrons" },
      { value: 140, suffix: "+", label: "Master karigars" }, { value: 18, suffix: "", label: "Boutiques in India" }
    ]
  },
  instagram: { handle: "gahna.jewels", images: [P.coin, P.infinity, P.huggies, P.choker, P.gemRings, P.charms].map(photo) }
};

// ---------- Reviews ----------
export const reviews = [
  { product: "GH-NS-001", name: "Ananya S.", city: "Jaipur", rating: 5, title: "A true heirloom", comment: "My bridal set from GAHNA was the most complimented thing at my wedding. The kundan work is breathtaking.", isFeatured: true },
  { product: "GH-NS-001", name: "Kavya R.", city: "Udaipur", rating: 5, title: "Worth every rupee", comment: "Heavy, beautifully finished and the rubies glow. Packaging was royal." },
  { product: "GH-RG-010", name: "Rohan M.", city: "Mumbai", rating: 5, title: "She said yes!", comment: "The solitaire is even more beautiful in person. The team helped me choose the perfect stone and delivered it in a gorgeous velvet box.", isFeatured: true },
  { product: "GH-RG-010", name: "Aditya P.", city: "Pune", rating: 4, title: "Stunning ring", comment: "Brilliant sparkle. Resizing took a few extra days but service was excellent." },
  { product: "GH-NS-002", name: "Meera K.", city: "Bengaluru", rating: 5, title: "Unmatched lustre", comment: "I've bought pearls from many places but the lustre here is unmatched. Service, packaging, everything feels premium.", isFeatured: true },
  { product: "GH-PD-004", name: "Farah A.", city: "Delhi", rating: 5, title: "Perfect anniversary gift", comment: "Delicate, sparkly and came with the IGI certificate. My wife wears it every day.", isFeatured: true },
  { product: "GH-PD-004", name: "Sneha J.", city: "Indore", rating: 4, title: "Lovely pendant", comment: "Beautiful heart, chain is a little thin but elegant." },
  { product: "GH-ER-015", name: "Ishita B.", city: "Kolkata", rating: 5, title: "Showstoppers", comment: "Wore these at my sister's reception — everyone asked where they were from." },
  { product: "GH-ER-016", name: "Pooja N.", city: "Ahmedabad", rating: 5, title: "Everyday favourites", comment: "Light, comfortable and the twist catches the light beautifully." },
  { product: "GH-BR-019", name: "Rhea D.", city: "Goa", rating: 5, title: "Pure brilliance", comment: "The tennis cuff is breathtaking. Clasp is secure and it sits perfectly." },
  { product: "GH-BG-020", name: "Lakshmi V.", city: "Chennai", rating: 4, title: "Gorgeous bangle", comment: "Rose gold tone is lovely. Size 2.6 fit perfectly." },
  { product: "GH-RG-014", name: "Arjun & Nidhi", city: "Lucknow", rating: 5, title: "Our wedding bands", comment: "Engraving was perfect and the satin finish is so elegant." }
].map(r => ({ ...r, status: "approved", verifiedPurchase: true }));
