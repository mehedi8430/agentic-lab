import Image from "next/image";
import Link from "next/link";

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

export function EditorialStories() {
  return (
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
          {editorialContent.map((story) => (
            <article
              key={story.title}
              className="flex lg:flex-row gap-8 lg:gap-12 items-start"
            >
              <div className="relative aspect-landscape lg:aspect-square w-full lg:w-1/2 flex-shrink-0">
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
  );
}
