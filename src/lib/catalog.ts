export type CategorySlug = "women" | "men" | "leather" | "accessories";

export type ShopViewSlug = "all" | CategorySlug | "new-arrivals" | "sale";

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'One Size';

export type Product = {
  slug: string;
  name: string;
  category: CategorySlug;
  price: number;
  originalPrice?: number;
  isNew?: boolean;
  sizes: Size[];
  image: string;
  alt: string;
  description: string;
  addedAt: string;
};

export function getProductBySlug(slug: string): Product | undefined {
  return products.find(product => product.slug === slug);
}

export type Collection = {
  slug: ShopViewSlug;
  label: string;
  title: string;
  overline: string;
  description: string;
};

export const categories: {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  href: string;
}[] = [
  {
    slug: "women",
    label: "Women's Ready-to-Wear",
    shortLabel: "Women",
    href: "/shop/women",
  },
  {
    slug: "men",
    label: "Men's Tailoring",
    shortLabel: "Men",
    href: "/shop/men",
  },
  {
    slug: "leather",
    label: "Leather Goods",
    shortLabel: "Leather Goods",
    href: "/shop/leather",
  },
  {
    slug: "accessories",
    label: "Accessories",
    shortLabel: "Accessories",
    href: "/shop/accessories",
  },
];

export const allCollection: Collection = {
  slug: "all",
  label: "Shop",
  title: "The Collection",
  overline: "Spring / Summer 2026",
  description:
    "A considered edit of ready-to-wear, leather goods, and fine accessories — chosen for material, line, and longevity.",
};

export const collections: Collection[] = [
  {
    slug: "women",
    label: "Women",
    title: "Women's Ready-to-Wear",
    overline: "Spring / Summer 2026",
    description:
      "Fluid silhouettes and precise tailoring, cut in natural fibres and finished by hand.",
  },
  {
    slug: "men",
    label: "Men",
    title: "Men's Tailoring",
    overline: "Spring / Summer 2026",
    description:
      "Softly structured suiting and considered separates, made for a quieter kind of dressing.",
  },
  {
    slug: "leather",
    label: "Leather Goods",
    title: "Leather Goods",
    overline: "The Atelier Edit",
    description:
      "Full-grain leather, hand-finished edges, and hardware made to patina with time.",
  },
  {
    slug: "accessories",
    label: "Accessories",
    title: "Accessories",
    overline: "The Finishing Touch",
    description:
      "Fine jewellery, eyewear, and small leather goods — the last considered detail.",
  },
  {
    slug: "new-arrivals",
    label: "New Arrivals",
    title: "New Arrivals",
    overline: "Just In",
    description:
      "The latest pieces to arrive in the atelier, from first samples to final finish.",
  },
  {
    slug: "sale",
    label: "Sale",
    title: "The Sale",
    overline: "Private Archive",
    description:
      "A final edit of past-season pieces, offered at considered prices.",
  },
];

export const shopNav = [
  { label: "All Pieces", href: "/shop" },
  ...categories.map(({ shortLabel, href }) => ({ label: shortLabel, href })),
];

export const availableSizes: Size[] = ["XS", "S", "M", "L", "XL", "One Size"];

export const priceBands = [
  { id: "under-500", label: "Under $500", min: 0, max: 500 },
  { id: "500-1000", label: "$500 – $1,000", min: 500, max: 1000 },
  { id: "1000-2000", label: "$1,000 – $2,000", min: 1000, max: 2000 },
  { id: "2000-plus", label: "$2,000+", min: 2000, max: null },
] as const;

export type PriceBandId = (typeof priceBands)[number]["id"];

export const products: Product[] = [
  {
    slug: "silk-wrap-dress",
    name: "Silk Wrap Dress",
    category: "women",
    price: 1450,
    isNew: true,
    sizes: ["XS", "S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1200&q=80",
    alt: "Floral silk wrap dress with a tie waist",
    description:
      "Cut from pure silk chiffon, this wrap dress features a flattering V-neckline, tie waist, and gently flared skirt. The delicate floral print is exclusive to our atelier. Fully lined with a hidden side zip. Dry clean only.",
    addedAt: "2026-11-18",
  },
  {
    slug: "belted-trench-coat",
    name: "Belted Trench Coat",
    category: "women",
    price: 1890,
    originalPrice: 2250,
    sizes: ["XS", "S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&q=80",
    alt: "Blue belted trench coat worn over a tonal outfit",
    description:
      "A modern take on the classic trench, crafted from water-resistant cotton gabardine. Features a storm flap, epaulettes, and a removable self-tie belt. Fully lined with tonal cupro. The relaxed fit allows for layering over knitwear.",
    addedAt: "2026-09-02",
  },
  {
    slug: "plaid-wool-coat",
    name: "Plaid Wool Coat",
    category: "women",
    price: 1650,
    isNew: true,
    sizes: ["S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=1200&q=80",
    alt: "Oversized plaid wool coat in navy and green",
    description:
      "Oversized silhouette in a heavyweight Italian wool blend with a distinctive navy and green plaid. Notched lapels, double-breasted closure, and welt pockets. Unlined for a lighter drape. Dry clean only.",
    addedAt: "2026-11-25",
  },
  {
    slug: "cashmere-wrap-coat",
    name: "Cashmere Wrap Coat",
    category: "women",
    price: 2450,
    sizes: ["XS", "S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=1200&q=80",
    alt: "Camel cashmere wrap coat with a self-tie belt",
    description:
      "Pure Mongolian cashmere in a timeless camel hue. The wrap silhouette fastens with a concealed hook-and-eye and a matching self-tie belt. Kimono sleeves and patch pockets. Incredibly soft with a substantial hand-feel.",
    addedAt: "2026-10-10",
  },
  {
    slug: "fringed-wool-poncho",
    name: "Fringed Wool Poncho",
    category: "women",
    price: 780,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=1200&q=80",
    alt: "Cream fringed wool poncho on a wooden hanger",
    description:
      "Hand-finished in Peru from a blend of alpaca and merino wool. The generous cut drapes elegantly over any outfit, with hand-knotted fringe along the hem. Open front with no closures — simply drape and go. One size fits most.",
    addedAt: "2026-08-20",
  },
  {
    slug: "windowpane-wool-suit",
    name: "Windowpane Wool Suit",
    category: "men",
    price: 2250,
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=1200&q=80",
    alt: "Blue windowpane wool three-piece suit",
    description:
      "Three-piece suit in Super 120s wool with a subtle blue windowpane check. The jacket features a natural shoulder, notch lapels, and a single vent. Trousers are flat-front with side adjusters. Waistcoat has five horn buttons. Made in Italy.",
    addedAt: "2026-09-15",
  },
  {
    slug: "unstructured-linen-blazer",
    name: "Unstructured Linen Blazer",
    category: "men",
    price: 1150,
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=1200&q=80",
    alt: "Tan unstructured linen blazer worn with cream trousers",
    description:
      "Lightweight Italian linen with a touch of silk for subtle sheen. Fully unconstructed — no padding, no lining, no canvas — for the ultimate in relaxed tailoring. Patch pockets, soft shoulders, and a single button closure. Machine washable.",
    addedAt: "2026-10-22",
  },
  {
    slug: "leather-biker-jacket",
    name: "Leather Biker Jacket",
    category: "men",
    price: 1950,
    isNew: true,
    sizes: ["S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=1200&q=80",
    alt: "Brown leather biker jacket with silver hardware",
    description:
      "Vegetable-tanned Italian lambskin in a rich mid-brown that will develop a beautiful patina. Asymmetric zip, snap-tab collar, and zipped cuffs. Quilted shoulder panels and a belted hem. Fully lined in breathable cupro. Made in Portugal.",
    addedAt: "2026-11-28",
  },
  {
    slug: "cotton-poplin-shirt",
    name: "Cotton Poplin Shirt",
    category: "men",
    price: 280,
    originalPrice: 350,
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=1200&q=80",
    alt: "Light blue cotton poplin shirt with a tie",
    description:
      "Crisp Swiss cotton poplin in a versatile light blue. Mother-of-pearl buttons, a split yoke, and single-needle stitching throughout. The collar has removable stays for a clean roll. Standard fit with a curved hem. Made in Portugal.",
    addedAt: "2026-07-12",
  },
  {
    slug: "patent-top-handle-bag",
    name: "Patent Top-Handle Bag",
    category: "leather",
    price: 1850,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1200&q=80",
    alt: "Red patent leather top-handle bag",
    description:
      "High-gloss patent calfskin in a striking crimson red. Structured silhouette with a top handle and a detachable crossbody strap. Gold-tone hardware, a magnetic snap closure, and a suede-lined interior with a zipped pocket. Made in Italy.",
    addedAt: "2026-09-28",
  },
  {
    slug: "woven-leather-tote",
    name: "Woven Leather Tote",
    category: "leather",
    price: 1650,
    isNew: true,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=1200&q=80",
    alt: "Orange woven leather tote bag",
    description:
      "Hand-woven from strips of supple nappa leather in a vibrant burnt orange. The open top reveals a cotton-canvas lining with an internal zipped pocket. Sturdy rolled leather handles with a 25 cm drop. Lightweight yet durable. Made in Spain.",
    addedAt: "2026-12-01",
  },
  {
    slug: "leather-derby-boots",
    name: "Leather Derby Boots",
    category: "leather",
    price: 890,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=1200&q=80",
    alt: "Brown leather derby boots",
    description:
      "Classic Derby boot in full-grain chestnut calfskin on a commando rubber sole. Goodyear-welted for durability and resoleability. Seven eyelets with waxed cotton laces. Leather-lined with a cushioned insole. Made in England.",
    addedAt: "2026-08-05",
  },
  {
    slug: "bifold-card-holder",
    name: "Bifold Card Holder",
    category: "leather",
    price: 320,
    originalPrice: 390,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=1200&q=80",
    alt: "Brown leather bifold card holder",
    description:
      "Slim bifold in vegetable-tanned Italian leather that ages beautifully. Four card slots, a central note compartment, and two hidden slip pockets. Hand-stitched edges and a subtle debossed logo. Fits comfortably in a front pocket. Made in Italy.",
    addedAt: "2026-06-18",
  },
  {
    slug: "diamond-halo-ring",
    name: "Diamond Halo Ring",
    category: "accessories",
    price: 650,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200&q=80",
    alt: "Diamond halo ring set in white gold",
    description:
      "A central 0.30 ct brilliant-cut diamond surrounded by a halo of pavé diamonds, set in 18k white gold. The band tapers elegantly to 2 mm. Conflict-free diamonds, G-H color, VS clarity. Comes with a certificate of authenticity. Made in Switzerland.",
    addedAt: "2026-10-30",
  },
  {
    slug: "fine-gold-chain",
    name: "Fine Gold Chain",
    category: "accessories",
    price: 480,
    isNew: true,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1200&q=80",
    alt: "Fine gold chain necklace worn at the collarbone",
    description:
      "Delicate 18k yellow gold cable chain, 45 cm with a 3 cm extender. The fine 1 mm links catch the light beautifully. Spring-ring clasp. Versatile alone or layered with pendants. Hallmarked. Made in Italy.",
    addedAt: "2026-12-03",
  },
  {
    slug: "round-metal-sunglasses",
    name: "Round Metal Sunglasses",
    category: "accessories",
    price: 290,
    isNew: true,
    sizes: ["One Size"],
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=1200&q=80",
    alt: "Round metal sunglasses with green lenses",
    description:
      "Classic round frames in lightweight titanium with a matte gunmetal finish. Green CR-39 lenses with 100% UV protection and anti-reflective coating. Adjustable silicone nose pads and acetate temple tips. Includes a semi-hard case. Made in Japan.",
    addedAt: "2026-11-08",
  },
];

export function getCollection(slug: string): Collection | undefined {
  if (slug === "all") return allCollection;
  return collections.find((collection) => collection.slug === slug);
}

export function getCategory(category: CategorySlug) {
  return categories.find((item) => item.slug === category)!;
}

export function getCollectionProducts(view: ShopViewSlug): Product[] {
  if (view === "all") return products;
  if (view === "new-arrivals") return products.filter((product) => product.isNew);
  if (view === "sale") {
    return products.filter((product) => product.originalPrice !== undefined);
  }
  return products.filter((product) => product.category === view);
}

export function formatPrice(price: number) {
  return `$${price.toLocaleString("en-US")}`;
}
