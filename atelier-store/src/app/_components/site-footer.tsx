import Link from "next/link";

const shopLinks = [
  { label: "Women's Collection", href: "/shop/women" },
  { label: "Men's Collection", href: "/shop/men" },
  { label: "New Arrivals", href: "/shop/new-arrivals" },
  { label: "Sale", href: "/shop/sale" },
  { label: "Gift Cards", href: "/gift-cards" },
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
    <footer className="bg-black-soft border-t border-border pt-16 pb-12 text-white">
      <div className="container container--2xl">
        <div className="grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-12 mb-12">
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
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="link link--underline body-sm text-white hover:text-gold"
                  >
                    {item.label}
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
                      d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.966 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"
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
