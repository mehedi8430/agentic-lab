import Image from "next/image";
import Link from "next/link";
import { formatPrice, getCategory, getCollectionProducts, type ProductWithImages } from "@/lib/catalog";

async function getFeaturedProducts(): Promise<ProductWithImages[]> {
  const allProducts = await getCollectionProducts("all");
  // Sort by addedAt descending (newest first) and take first 8
  return allProducts
    .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
    .slice(0, 8);
}

export async function FeaturedProducts() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <section className="section bg-white">
      <div className="container container--2xl">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-6">
          <div>
            <p className="overline mb-4">New Arrivals</p>
            <h2 className="heading-2">Latest Collection</h2>
          </div>
          <Link
            href="/shop/new-arrivals"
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
          {featuredProducts.map((product: ProductWithImages) => {
            const category = getCategory(product.category);
            return (
              <article
                key={product.slug}
                className="product-card group transition-shadow duration-300 ease-out hover:shadow-xl"
              >
                <Link
                  href={`/product/${product.slug}`}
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
                  {product.originalPrice && (
                    <span className="absolute top-4 left-4 bg-gold text-black px-3 py-1 text-xs tracking-wider font-medium">
                      Sale
                    </span>
                  )}
                  {product.originalPrice === undefined && product.isNew && (
                    <span className="absolute top-4 left-4 bg-cream/90 px-3 py-1 text-xs tracking-wider font-medium backdrop-blur-sm">
                      New
                    </span>
                  )}
                  {/* Quick View Overlay */}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="btn btn--secondary text-white border-white hover:bg-white hover:text-black px-6 py-3 text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      Quick View
                    </span>
                  </div>
                </Link>

                <div className="product-card__content border-t pt-6">
                  <p className="product-card__category text-taupe text-xs tracking-wider uppercase mb-3">
                    {category.shortLabel}
                  </p>
                  <h3 className="product-card__name mb-2">
                    <Link
                      href={`/product/${product.slug}`}
                      className="link link--underline hover:text-gold transition-colors"
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <div className="flex items-baseline gap-3 mt-auto">
                    <span className={`product-card__price font-medium ${
                      product.originalPrice ? "text-gold" : "text-black"
                    }`}>
                      {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="product-card__price product-card__price--original text-taupe text-xs opacity-60">
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
