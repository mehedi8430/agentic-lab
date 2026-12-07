import Image from "next/image";
import Link from "next/link";

const categories = [
  {
    name: "Women's Ready-to-Wear",
    href: "/shop/women",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80",
    alt: "Women's fashion editorial",
  },
  {
    name: "Men's Tailoring",
    href: "/shop/men",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    alt: "Men's tailoring detail",
  },
  {
    name: "Leather Goods",
    href: "/shop/leather",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
    alt: "Leather handbag detail",
  },
  {
    name: "Accessories",
    href: "/shop/accessories",
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    alt: "Gold jewelry accessories",
  },
];

export function FeaturedCategories() {
  return (
    <section className="section bg-white">
      <div className="container container--2xl">
        <header className="text-center mb-16 md:mb-20">
          <p className="overline mb-4">Shop by Category</p>
          <h2 className="heading-2 mb-6">Curated Collections</h2>
          <p className="body-lg text-taupe max-w-xl mx-auto">
            Each piece selected for its craftsmanship, quality, and enduring style.
          </p>
        </header>

        <div className="grid grid--2 lg:grid--4 gap-8 lg:gap-10">
          {categories.map((category) => (
            <article
              key={category.name}
              className="product-card group relative overflow-hidden"
            >
              <Link
                href={category.href}
                className="block aspect-portrait media-zoom relative"
                aria-label={category.name}
              >
                <Image
                  src={category.image}
                  alt={category.alt}
                  fill
                  className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                  quality={80}
                />
                {/* Subtle gradient overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </Link>
              {/* Category name reveal on hover */}
              <div className="absolute bottom-0 left-0 right-0 p-6 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out z-10">
                <h3 className="heading-5 mb-3 text-white tracking-wider">
                  {category.name}
                </h3>
                <Link
                  href={category.href}
                  className="btn btn--ghost btn--full text-white hover:text-gold border-white/30 hover:border-gold px-6 py-3 text-sm uppercase tracking-widest"
                >
                  Explore Collection
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
