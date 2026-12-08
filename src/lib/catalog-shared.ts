// Client-safe catalog types, static data, and formatting helpers.
// Keep this module free of database/server-only imports so client components can use it.

export type CategorySlug = "women" | "men" | "leather" | "accessories";

export type ShopViewSlug = "all" | CategorySlug | "new-arrivals" | "sale";

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'One Size';

export type Product = {
  slug: string;
  name: string;
  category: CategorySlug;
  price: number; // in dollars (converted from cents)
  originalPrice?: number; // in dollars
  isNew?: boolean;
  sizes: Size[];
  image: string;
  alt: string;
  description: string;
  addedAt: string;
};

export type ProductWithImages = Product & {
  images: { url: string; alt: string; sortOrder: number; isPrimary: boolean }[];
  stockQuantity: number;
};

export type Collection = {
  slug: ShopViewSlug;
  label: string;
  title: string;
  overline: string;
  description: string;
};

export const availableSizes: Size[] = ["XS", "S", "M", "L", "XL", "One Size"];

export const priceBands = [
  { id: "under-500", label: "Under $500", min: 0, max: 500 },
  { id: "500-1000", label: "$500 – $1,000", min: 500, max: 1000 },
  { id: "1000-2000", label: "$1,000 – $2,000", min: 1000, max: 2000 },
  { id: "2000-plus", label: "$2,000+", min: 2000, max: null },
] as const;

export type PriceBandId = (typeof priceBands)[number]["id"];

// Static category data (kept for navigation, collections, etc.)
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

// Format price from cents to dollars
export function formatPrice(priceCents: number): string {
  const dollars = priceCents / 100;
  return `$${dollars.toLocaleString("en-US")}`;
}

// Format price from dollars to string (for backward compatibility)
export function formatPriceDollars(price: number): string {
  return `$${price.toLocaleString("en-US")}`;
}

// Backward compatibility - synchronous versions for existing components that can't be easily converted
export const products: Product[] = [];
export function getCollection(slug: string): Collection | undefined {
  if (slug === "all") return allCollection;
  return collections.find((collection) => collection.slug === slug);
}
export function getCategory(category: CategorySlug) {
  return categories.find((item) => item.slug === category)!;
}
