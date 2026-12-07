import Link from "next/link";

const shopLinks = [
  "Women's Collection",
  "Men's Collection",
  "New Arrivals",
  "Sale",
  "Gift Cards",
];

const supportLinks = [
  "Contact Us",
  "Shipping & Returns",
  "Size Guide",
  "FAQ",
  "Track Order",
];

const companyLinks = [
  "Our Story",
  "Sustainability",
  "Careers",
  "Press",
  "Stores",
];

const socialLinks = ["Instagram", "Twitter", "Facebook", "Pinterest"];

export function SiteFooter() {
  return (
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
              {shopLinks.map((item) => (
                <li key={item}>
                  <Link
                    href={`/shop/${item.toLowerCase().replace(/['\s]/g, '-')}`}
                    className="link link--underline body-sm text-white hover:text-gold"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav>
            <h4 className="overline mb-4">Support</h4>
            <ul className="space-y-3">
              {supportLinks.map((item) => (
                <li key={item}>
                  <Link
                    href={`/support/${item.toLowerCase().replace(/[&\s]/g, '-')}`}
                    className="link link--underline body-sm text-white hover:text-gold"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav>
            <h4 className="overline mb-4">Company</h4>
            <ul className="space-y-3">
              {companyLinks.map((item) => (
                <li key={item}>
                  <Link
                    href={`/company/${item.toLowerCase().replace(/\s/g, '-')}`}
                    className="link link--underline body-sm text-white hover:text-gold"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <hr className="divider mb-8" />

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <p className="caption text-stone">
            © 2024 Atelier Store. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {socialLinks.map((social) => (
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
  );
}
