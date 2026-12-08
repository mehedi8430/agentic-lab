import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-cream">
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
  );
}
