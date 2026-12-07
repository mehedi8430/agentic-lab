import Link from "next/link";
import Image from "next/image";

/* Sample Data */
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

const editorialContent = [
  {
    title: "The Art of Tailoring",
    subtitle: "Behind the Seams",
    description:
      "Explore the meticulous craftsmanship behind our latest suiting collection — from pattern cutting to the final press. Discover the skilled hands that shape each garment.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80",
    alt: "Tailor working on suit",
    href: "/journal/tailoring",
    cta: "Read Story",
  },
  {
    title: "Leather Legacy",
    subtitle: "Materials & Methods",
    description:
      "Discover the heritage tanneries and traditional techniques that give our leather goods their distinctive character and longevity. The care that goes into every stitch.",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=1200&q=80",
    alt: "Leather workshop detail",
    href: "/journal/leather",
    cta: "Read Story",
  },
];

const featuredProducts = [
  {
    id: 1,
    name: "Silk Twill Blouse",
    price: 890,
    category: "Women's Ready-to-Wear",
    image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=600&q=80",
    alt: "Cream silk blouse on model",
  },
  {
    id: 2,
    name: "Wool Crepe Trousers",
    price: 720,
    originalPrice: 950,
    category: "Women's Ready-to-Wear",
    sale: true,
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80",
    alt: "Black tailored wool trousers",
  },
  {
    id: 3,
    name: "Cashmere Blend Coat",
    price: 2450,
    category: "Women's Ready-to-Wear",
    image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80",
    alt: "Camel cashmere coat on model",
  },
  {
    id: 4,
    name: "Leather Tote Bag",
    price: 1850,
    category: "Leather Goods",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80",
    alt: "Tan leather tote bag",
  },
  {
    id: 5,
    name: "Structured Blazer",
    price: 1250,
    category: "Men's Tailoring",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80",
    alt: "Navy structured wool blazer",
  },
  {
    id: 6,
    name: "Gold Signet Ring",
    price: 650,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80",
    alt: "18k gold signet ring",
  },
  {
    id: 7,
    name: "Silk Pocket Square",
    price: 180,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&q=80",
    alt: "Printed silk pocket square",
  },
  {
    id: 8,
    name: "Leather Card Holder",
    price: 320,
    category: "Leather Goods",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&q=80",
    alt: "Black leather card holder",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col flex-1">
      {/* Hero Section — Editorial Full-Bleed */}
      <section
        className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-cream"
      >
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920&q=80"
            alt="Fashion editorial background"
            fill
            priority
            className="object-cover"
            sizes="100vw"
            quality={85}
          />
          <div className="absolute inset-0 bg-black/30" />
        </div>

        {/* Foreground Content */}
        <div className="container container--2xl px-6 md:px-12 lg:px-16 relative z-10">
          <div className="max-w-5xl mx-auto text-center text-white">
            {/* Season label with gold accent */}
            <p className="overline mb-8 text-gold tracking-wider font-medium">
              Spring/Summer 2025
            </p>

            {/* Main heading with stronger hierarchy */}
            <h1 className="heading-1 md:text-7xl lg:text-8xl mb-8 font-light tracking-tighter">
              Atelier<br />
              <span className="font-normal text-opacity-90">
                Essentials
              </span>
            </h1>

            {/* Tagline with generous line-height */}
            <p className="body-lg text-cream max-w-3xl mx-auto mb-14 leading-relaxed font-light">
              Curated luxury since 2024. Each piece is selected for its exceptional
              craftsmanship, timeless design, and enduring quality.
            </p>

            {/* CTA buttons with improved spacing */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/shop"
                className="btn btn--primary btn--lg bg-white text-black hover:bg-gold-light border-white hover:border-gold-light px-8 py-4"
              >
                Shop Collection
              </Link>
              <Link
                href="/about"
                className="btn btn--secondary btn--lg border-white text-white hover:bg-white hover:text-black px-8 py-4"
              >
                Our Story
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative Gold Line */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-max pb-8">
          <hr className="divider divider--gold" />
        </div>
      </section>

      {/* Featured Categories — Editorial Grid */}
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
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  />
                </Link>
                {/* Category name reveal on hover */}
                <div
                  className="absolute bottom-0 left-0 right-0 p-6 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out z-10"
                >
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

      {/* Editorial Content Section */}
      <section className="section bg-cream">
        <div className="container container--2xl">
          <header className="text-center mb-16 md:mb-20">
            <p className="overline mb-4 text-gold">Journal</p>
            <h2 className="heading-2 mb-6">Stories &amp; Craft</h2>
            <p className="body-lg text-taupe max-w-xl mx-auto">
              Behind every piece lies a story of heritage, technique, and the hands that shaped it.
            </p>
          </header>

          <div className="grid lg:grid--2 gap-12 lg:gap-16">
            {editorialContent.map((story, index) => (
              <article
                key={story.title}
                className="flex lg:flex-row gap-8 lg:gap-12 items-start"
              >
                <div
                  className="relative aspect-video lg:aspect-portrait w-full lg:w-1/2 flex-shrink-0"
                >
                  <Image
                    src={story.image}
                    alt={story.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    quality={85}
                  />
                </div>
                <div className="flex-1 lg:w-1/2 flex flex-col justify-center p-6 lg:p-0">
                  {/* Subtle overline */}
                  <p className="overline mb-4 text-gold">
                    {story.subtitle}
                  </p>

                  {/* Heading with better margin */}
                  <h3 className="heading-3 mb-6 text-2xl lg:text-3xl font-normal">
                    {story.title}
                  </h3>

                  {/* Description with proper hyphenation */}
                  <p className="body-lg text-charcoal mb-8 leading-relaxed">
                    {story.description}
                  </p>

                  {/* CTA with icon */}
                  <Link
                    href={story.href}
                    className="btn btn--tertiary w-fit text-black hover:text-gold"
                  >
                    {story.cta}
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="inline-block ml-2 transition-transform group-hover:translate-x-1"
                    >
                      <polyline points="5 12 19 12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products — Refined Grid */}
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
                  className="product-card__media aspect-portrait media-zoom block relative overflow-hidden"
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
                  <div
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  >
                    <span
                      className="btn btn--secondary text-white border-white hover:bg-white hover:text-black px-6 py-3 text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300"
                    >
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

      {/* Brand Values / Trust Signals */}
      <section className="section bg-cream-dark border-y border-border">
        <div className="container container--xl">
          <div className="grid grid--2 lg:grid--4 gap-8 lg:gap-12 text-center">
            {[
              {
                icon: "🚚",
                title: "Complimentary Shipping",
                description:
                  "On all orders over $500. Returns within 30 days. No questions asked.",
              },
              {
                icon: "🔒",
                title: "Secure Payments",
                description:
                  "Encrypted checkout with multiple payment options. Your data is protected.",
              },
              {
                icon: "🎁",
                title: "Gift Wrapping",
                description:
                  "Complimentary luxury gift packaging on request. Make your gift unforgettable.",
              },
              {
                icon: "💎",
                title: "Lifetime Care",
                description:
                  "Complimentary repairs and restoration services. We look after your pieces forever.",
              },
            ].map((value, index) => (
              <div
                key={index}
                className="p-6 lg:p-8 border-t border-b border-border opacity-80 group:hover:opacity-100 transition-opacity"
              >
                <div className="text-5xl mb-4">{value.icon}</div>
                <h4 className="heading-5 mb-3">{value.title}</h4>
                <p className="body-sm text-taupe leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="section bg-black text-white">
        <div className="container container--md text-center">
          <p className="overline text-gold mb-4">Stay Connected</p>
          <h2 className="heading-2 mb-6">Join the Atelier</h2>
          <p className="body-lg text-taupe mb-10 max-w-lg mx-auto">
            Receive exclusive access to new collections, private sales, and editorial content.
          </p>
          <form
            className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto"
            action="/newsletter"
            method="POST"
          >
            <label htmlFor="email" className="visually-hidden">
              Email address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              className="form-input bg-black-soft border-stone text-white placeholder-taupe flex-1"
              required
            />
            <button type="submit" className="btn btn--primary btn--lg whitespace-nowrap">
              Subscribe
            </button>
          </form>
          <p className="caption mt-6 text-stone">
            By subscribing, you agree to our <a href="/privacy" className="link link--underline link--gold">Privacy Policy</a>.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black-soft border-t border-border pt-16 pb-12">
        <div className="container container--2xl">
          <div className="grid grid--2 lg:grid--5 gap-12 mb-12">
            <div className="col-span-2 lg:col-span-1">
              <h3 className="heading-5 mb-6">Atelier Store</h3>
              <p className="body-sm text-taupe leading-relaxed">
                Curated luxury fashion since 2024. Exceptional pieces for discerning
                individuals who value craftsmanship and timeless design.
              </p>
            </div>
            <nav>
              <h4 className="overline mb-4">Shop</h4>
              <ul className="space-y-3">
                {["Women's Collection", "Men's Collection", "New Arrivals", "Sale", "Gift Cards"].map(
                  (item) => (
                    <li key={item}>
                      <Link
                        href={`/shop/${item.toLowerCase().replace(/['\s]/g, '-')}`}
                        className="link link--underline body-sm text-white hover:text-gold"
                      >
                        {item}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
            <nav>
              <h4 className="overline mb-4">Support</h4>
              <ul className="space-y-3">
                {["Contact Us", "Shipping & Returns", "Size Guide", "FAQ", "Track Order"].map(
                  (item) => (
                    <li key={item}>
                      <Link
                        href={`/support/${item.toLowerCase().replace(/[&\s]/g, '-')}`}
                        className="link link--underline body-sm text-white hover:text-gold"
                      >
                        {item}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
            <nav>
              <h4 className="overline mb-4">Company</h4>
              <ul className="space-y-3">
                {["Our Story", "Sustainability", "Careers", "Press", "Stores"].map(
                  (item) => (
                    <li key={item}>
                      <Link
                        href={`/company/${item.toLowerCase().replace(/\s/g, '-')}`}
                        className="link link--underline body-sm text-white hover:text-gold"
                      >
                        {item}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
          </div>

          <hr className="divider mb-8" />

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <p className="caption text-stone">
              © 2024 Atelier Store. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              {["Instagram", "Twitter", "Facebook", "Pinterest"].map((social) => (
                <a
                  key={social}
                  href={`https://${social.toLowerCase()}.com`}
                  className="link text-stone hover:text-gold transition-colors"
                  aria-label={social}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    {social === "Instagram" && (
                      <>
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path
                          d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"
                        />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </>
                    )}
                    {social === "Twitter" && (
                      <path
                        d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"
                      />
                    )}
                    {social === "Facebook" && (
                      <path
                        d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
                      />
                    )}
                    {social === "Pinterest" && (
                      <path
                        d="M12 0a12 12 0 0 0-3.6 23.4c-.3-.8-.4-2-.4-3.3 0-2.5 1.5-4 3.8-4 1.2 0 1.8.8 1.8 1.8 0 1-.6 2.5-.6 3.8 0 .2.2.4.3.3.6-.9 2.8-1.7 5.8-1.7 5.8 0 3.2 2.2 6 7.2 6 4 0 7-3 7-7.4 0-4.3-2.8-7.6-6.8-7.6-4.8 0-8.4 3.8-8.4 8 0 1.9.8 3.5 2 4.6-.8.1-1.6.2-2.3-.5-.5-1.8.5-4.1 2.5-4.1 3 0 2.4 1.8 2.4 4z"
                      />
                    )}
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}