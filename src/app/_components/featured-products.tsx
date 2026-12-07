import Image from "next/image";
import Link from "next/link";

const featuredProducts = [
  {
    id: 1,
    name: "Silk Twill Blouse",
    price: 890,
    category: "Women's Ready-to-Wear",
    image:
      "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=600&q=80",
    alt: "Cream silk blouse on model",
  },
  {
    id: 2,
    name: "Wool Crepe Trousers",
    price: 720,
    originalPrice: 950,
    category: "Women's Ready-to-Wear",
    sale: true,
    image:
      "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80",
    alt: "Black tailored wool trousers",
  },
  {
    id: 3,
    name: "Cashmere Blend Coat",
    price: 2450,
    category: "Women's Ready-to-Wear",
    image:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80",
    alt: "Camel cashmere coat on model",
  },
  {
    id: 4,
    name: "Leather Tote Bag",
    price: 1850,
    category: "Leather Goods",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
    alt: "Tan leather tote bag",
  },
  {
    id: 5,
    name: "Structured Blazer",
    price: 1250,
    category: "Men's Tailoring",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80",
    alt: "Navy structured wool blazer",
  },
  {
    id: 6,
    name: "Gold Signet Ring",
    price: 650,
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80",
    alt: "18k gold signet ring",
  },
  {
    id: 7,
    name: "Silk Pocket Square",
    price: 180,
    category: "Accessories",
    image:
      "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&q=80",
    alt: "Printed silk pocket square",
  },
  {
    id: 8,
    name: "Leather Card Holder",
    price: 320,
    category: "Leather Goods",
    image:
      "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80",
    alt: "Black leather card holder",
  },
];

export function FeaturedProducts() {
  return (
    <section className="section bg-white">
      <div className="container container--2xl">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-6">
          <div>
            <p className="overline mb-4">New Arrivals</p>
            <h2 className="heading-2">Latest Collection</h2>
          </div>
          <Link
            href="/shop/new"
            className="btn btn--tertiary self-start md:self-end flex items-center gap-2 text-black hover:text-gold"
          >
            View All
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="transition-transform group-hover:translate-x-1"
            >
              <polyline points="5 12 19 12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </header>

        <div className="grid grid--2 lg:grid--4 gap-6 lg:gap-8">
          {featuredProducts.map((product) => (
            <article
              key={product.id}
              className="product-card group transition-shadow duration-300 ease-out hover:shadow-xl"
            >
              <a
                href={`/product/${product.id}`}
                className="product-card__media aspect-square media-zoom block relative overflow-hidden"
                aria-label={product.name}
              >
                <Image
                  src={product.image}
                  alt={product.alt}
                  fill
                  className="object-cover transition-transform duration-500"
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 25vw, 25vw"
                  quality={80}
                />
                {product.sale && (
                  <span className="absolute top-4 left-4 bg-gold text-black px-3 py-1 text-xs tracking-wider font-medium">
                    Sale
                  </span>
                )}
                {/* Quick View Overlay */}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="btn btn--secondary text-white border-white hover:bg-white hover:text-black px-6 py-3 text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    Quick View
                  </span>
                </div>
              </a>

              <div className="product-card__content border-t pt-6">
                <p className="product-card__category text-taupe text-xs tracking-wider uppercase mb-3">
                  {product.category}
                </p>
                <h3 className="product-card__name mb-2">
                  <Link
                    href={`/product/${product.id}`}
                    className="link link--underline hover:text-gold transition-colors"
                  >
                    {product.name}
                  </Link>
                </h3>
                <div className="flex items-baseline gap-3 mt-auto">
                  <span className="product-card__price text-black font-medium">
                    ${product.price.toLocaleString()}
                  </span>
                  {product.originalPrice && (
                    <span className="product-card__price product-card__price--original text-taupe text-xs opacity-60">
                      ${product.originalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
