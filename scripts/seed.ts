import 'dotenv/config';
import { db } from '../src/db/db';
import { categories, products, stock, images } from '../src/db/schema';
import { inArray, sql } from 'drizzle-orm';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

async function seed() {
  console.log('Seeding database...');

  // Insert categories with onConflict for re-seeding
  console.log('Inserting categories...');
  const insertedCategories = await db
    .insert(categories)
    .values([
      {
        slug: 'women',
        label: "Women's Ready-to-Wear",
        shortLabel: 'Women',
        href: '/shop/women',
        sortOrder: 1,
      },
      {
        slug: 'men',
        label: "Men's Tailoring",
        shortLabel: 'Men',
        href: '/shop/men',
        sortOrder: 2,
      },
      {
        slug: 'leather',
        label: 'Leather Goods',
        shortLabel: 'Leather Goods',
        href: '/shop/leather',
        sortOrder: 3,
      },
      {
        slug: 'accessories',
        label: 'Accessories',
        shortLabel: 'Accessories',
        href: '/shop/accessories',
        sortOrder: 4,
      },
    ])
    .onConflictDoUpdate({
      target: categories.slug,
      set: {
        label: sql`excluded.label`,
        shortLabel: sql`excluded.short_label`,
        href: sql`excluded.href`,
        sortOrder: sql`excluded.sort_order`,
      },
    })
    .returning();
  console.log(`Inserted ${insertedCategories.length} categories`);

  // Create category slug to id map
  const categoryMap = new Map(insertedCategories.map(c => [c.slug, c.id]));

  // Insert products with onConflict for re-seeding
  console.log('Inserting products...');
  const productData = [
    {
      slug: 'silk-wrap-dress',
      name: 'Silk Wrap Dress',
      category: 'women',
      priceCents: 145000,
      originalPriceCents: null,
      isNew: true,
      addedAt: '2026-11-18',
      image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1200&q=80',
      alt: 'Floral silk wrap dress with a tie waist',
      description: 'Cut from pure silk chiffon, this wrap dress features a flattering V-neckline, tie waist, and gently flared skirt. The delicate floral print is exclusive to our atelier. Fully lined with a hidden side zip. Dry clean only.',
    },
    {
      slug: 'belted-trench-coat',
      name: 'Belted Trench Coat',
      category: 'women',
      priceCents: 189000,
      originalPriceCents: 225000,
      isNew: false,
      addedAt: '2026-09-02',
      image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&q=80',
      alt: 'Blue belted trench coat worn over a tonal outfit',
      description: 'A modern take on the classic trench, crafted from water-resistant cotton gabardine. Features a storm flap, epaulettes, and a removable self-tie belt. Fully lined with tonal cupro. The relaxed fit allows for layering over knitwear.',
    },
    {
      slug: 'plaid-wool-coat',
      name: 'Plaid Wool Coat',
      category: 'women',
      priceCents: 165000,
      originalPriceCents: null,
      isNew: true,
      addedAt: '2026-11-25',
      image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=1200&q=80',
      alt: 'Oversized plaid wool coat in navy and green',
      description: 'Oversized silhouette in a heavyweight Italian wool blend with a distinctive navy and green plaid. Notched lapels, double-breasted closure, and welt pockets. Unlined for a lighter drape. Dry clean only.',
    },
    {
      slug: 'cashmere-wrap-coat',
      name: 'Cashmere Wrap Coat',
      category: 'women',
      priceCents: 245000,
      originalPriceCents: null,
      isNew: false,
      addedAt: '2026-10-10',
      image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=1200&q=80',
      alt: 'Camel cashmere wrap coat with a self-tie belt',
      description: 'Pure Mongolian cashmere in a timeless camel hue. The wrap silhouette fastens with a concealed hook-and-eye and a matching self-tie belt. Kimono sleeves and patch pockets. Incredibly soft with a substantial hand-feel.',
    },
    {
      slug: 'fringed-wool-poncho',
      name: 'Fringed Wool Poncho',
      category: 'women',
      priceCents: 78000,
      originalPriceCents: null,
      isNew: false,
      addedAt: '2026-08-20',
      image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=1200&q=80',
      alt: 'Cream fringed wool poncho on a wooden hanger',
      description: 'Hand-finished in Peru from a blend of alpaca and merino wool. The generous cut drapes elegantly over any outfit, with hand-knotted fringe along the hem. Open front with no closures — simply drape and go. One size fits most.',
    },
    {
      slug: 'windowpane-wool-suit',
      name: 'Windowpane Wool Suit',
      category: 'men',
      priceCents: 225000,
      originalPriceCents: null,
      isNew: false,
      addedAt: '2026-09-15',
      image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=1200&q=80',
      alt: 'Blue windowpane wool three-piece suit',
      description: 'Three-piece suit in Super 120s wool with a subtle blue windowpane check. The jacket features a natural shoulder, notch lapels, and a single vent. Trousers are flat-front with side adjusters. Waistcoat has five horn buttons. Made in Italy.',
    },
    {
      slug: 'unstructured-linen-blazer',
      name: 'Unstructured Linen Blazer',
      category: 'men',
      priceCents: 115000,
      originalPriceCents: null,
      isNew: false,
      addedAt: '2026-10-22',
      image: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=1200&q=80',
      alt: 'Tan unstructured linen blazer worn with cream trousers',
      description: 'Lightweight Italian linen with a touch of silk for subtle sheen. Fully unconstructed — no padding, no lining, no canvas — for the ultimate in relaxed tailoring. Patch pockets, soft shoulders, and a single button closure. Machine washable.',
    },
    {
      slug: 'leather-biker-jacket',
      name: 'Leather Biker Jacket',
      category: 'men',
      priceCents: 195000,
      originalPriceCents: null,
      isNew: true,
      addedAt: '2026-11-28',
      image: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=1200&q=80',
      alt: 'Brown leather biker jacket with silver hardware',
      description: 'Vegetable-tanned Italian lambskin in a rich mid-brown that will develop a beautiful patina. Asymmetric zip, snap-tab collar, and zipped cuffs. Quilted shoulder panels and a belted hem. Fully lined in breathable cupro. Made in Portugal.',
    },
    {
      slug: 'cotton-poplin-shirt',
      name: 'Cotton Poplin Shirt',
      category: 'men',
      priceCents: 28000,
      originalPriceCents: 35000,
      isNew: false,
      addedAt: '2026-07-12',
      image: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=1200&q=80',
      alt: 'Light blue cotton poplin shirt with a tie',
      description: 'Crisp Swiss cotton poplin in a versatile light blue. Mother-of-pearl buttons, a split yoke, and single-needle stitching throughout. The collar has removable stays for a clean roll. Standard fit with a curved hem. Made in Portugal.',
    },
    {
      slug: 'patent-top-handle-bag',
      name: 'Patent Top-Handle Bag',
      category: 'leather',
      priceCents: 185000,
      originalPriceCents: null,
      isNew: false,
      addedAt: '2026-09-28',
      image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=1200&q=80',
      alt: 'Red patent leather top-handle bag',
      description: 'High-gloss patent calfskin in a striking crimson red. Structured silhouette with a top handle and a detachable crossbody strap. Gold-tone hardware, a magnetic snap closure, and a suede-lined interior with a zipped pocket. Made in Italy.',
    },
    {
      slug: 'woven-leather-tote',
      name: 'Woven Leather Tote',
      category: 'leather',
      priceCents: 165000,
      originalPriceCents: null,
      isNew: true,
      addedAt: '2026-12-01',
      image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=1200&q=80',
      alt: 'Orange woven leather tote bag',
      description: 'Hand-woven from strips of supple nappa leather in a vibrant burnt orange. The open top reveals a cotton-canvas lining with an internal zipped pocket. Sturdy rolled leather handles with a 25 cm drop. Lightweight yet durable. Made in Spain.',
    },
    {
      slug: 'leather-derby-boots',
      name: 'Leather Derby Boots',
      category: 'leather',
      priceCents: 89000,
      originalPriceCents: null,
      isNew: false,
      addedAt: '2026-08-05',
      image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=1200&q=80',
      alt: 'Brown leather derby boots',
      description: 'Classic Derby boot in full-grain chestnut calfskin on a commando rubber sole. Goodyear-welted for durability and resoleability. Seven eyelets with waxed cotton laces. Leather-lined with a cushioned insole. Made in England.',
    },
    {
      slug: 'bifold-card-holder',
      name: 'Bifold Card Holder',
      category: 'leather',
      priceCents: 32000,
      originalPriceCents: 39000,
      isNew: false,
      addedAt: '2026-06-18',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=1200&q=80',
      alt: 'Brown leather bifold card holder',
      description: 'Slim bifold in vegetable-tanned Italian leather that ages beautifully. Four card slots, a central note compartment, and two hidden slip pockets. Hand-stitched edges and a subtle debossed logo. Fits comfortably in a front pocket. Made in Italy.',
    },
    {
      slug: 'diamond-halo-ring',
      name: 'Diamond Halo Ring',
      category: 'accessories',
      priceCents: 65000,
      originalPriceCents: null,
      isNew: false,
      addedAt: '2026-10-30',
      image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200&q=80',
      alt: 'Diamond halo ring set in white gold',
      description: 'A central 0.30 ct brilliant-cut diamond surrounded by a halo of pavé diamonds, set in 18k white gold. The band tapers elegantly to 2 mm. Conflict-free diamonds, G-H color, VS clarity. Comes with a certificate of authenticity. Made in Switzerland.',
    },
    {
      slug: 'fine-gold-chain',
      name: 'Fine Gold Chain',
      category: 'accessories',
      priceCents: 48000,
      originalPriceCents: null,
      isNew: true,
      addedAt: '2026-12-03',
      image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1200&q=80',
      alt: 'Fine gold chain necklace worn at the collarbone',
      description: 'Delicate 18k yellow gold cable chain, 45 cm with a 3 cm extender. The fine 1 mm links catch the light beautifully. Spring-ring clasp. Versatile alone or layered with pendants. Hallmarked. Made in Italy.',
    },
    {
      slug: 'round-metal-sunglasses',
      name: 'Round Metal Sunglasses',
      category: 'accessories',
      priceCents: 29000,
      originalPriceCents: null,
      isNew: true,
      addedAt: '2026-11-08',
      image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=1200&q=80',
      alt: 'Round metal sunglasses with green lenses',
      description: 'Classic round frames in lightweight titanium with a matte gunmetal finish. Green CR-39 lenses with 100% UV protection and anti-reflective coating. Adjustable silicone nose pads and acetate temple tips. Includes a semi-hard case. Made in Japan.',
    },
  ];

  const productsToInsert = productData.map(p => ({
    slug: p.slug,
    name: p.name,
    categoryId: categoryMap.get(p.category)!,
    priceCents: p.priceCents,
    originalPriceCents: p.originalPriceCents,
    isNew: p.isNew,
    description: p.description,
    addedAt: p.addedAt,
  }));

  const insertedProducts = await db
    .insert(products)
    .values(productsToInsert)
    .onConflictDoUpdate({
      target: products.slug,
      set: {
        name: sql`excluded.name`,
        categoryId: sql`excluded.category_id`,
        priceCents: sql`excluded.price_cents`,
        originalPriceCents: sql`excluded.original_price_cents`,
        isNew: sql`excluded.is_new`,
        description: sql`excluded.description`,
        addedAt: sql`excluded.added_at`,
      },
    })
    .returning();
  console.log(`Inserted ${insertedProducts.length} products`);

  // Create product slug to id map
  const productMap = new Map(insertedProducts.map(p => [p.slug, p.id]));

  // Insert stock (default quantity 10 for all)
  console.log('Inserting stock...');
  const stockToInsert = insertedProducts.map(p => ({
    productId: p.id,
    quantity: 10,
  }));

  await db
    .insert(stock)
    .values(stockToInsert)
    .onConflictDoUpdate({
      target: stock.productId,
      set: { quantity: sql`excluded.quantity` },
    });
  console.log(`Inserted ${stockToInsert.length} stock records`);

  // Insert images (one primary image per product)
  console.log('Inserting images...');
  const imagesToInsert = productData.map(p => ({
    productId: productMap.get(p.slug)!,
    url: p.image,
    alt: p.alt,
    sortOrder: 0,
    isPrimary: true,
  }));

  await db
    .delete(images)
    .where(inArray(images.productId, insertedProducts.map(p => p.id)));
  await db.insert(images).values(imagesToInsert);
  console.log(`Inserted ${imagesToInsert.length} image records`);

  console.log('Seeding complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});