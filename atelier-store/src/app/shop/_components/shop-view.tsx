import Link from "next/link";
import { SiteFooter } from "@/app/_components/site-footer";
import { shopNav, type Collection, type ProductWithImages } from "@/lib/catalog";
import { ProductListing } from "./product-listing";

type ShopViewProps = {
  collection: Collection;
  products: ProductWithImages[];
};

export function ShopView({ collection, products }: ShopViewProps) {
  const activeHref =
    collection.slug === "all"
      ? "/shop"
      : collection.slug === "new-arrivals" || collection.slug === "sale"
        ? null
        : `/shop/${collection.slug}`;

  return (
    <div className="bg-white">
      <header className="border-b border-border bg-cream">
        <div className="container container--2xl pb-12 pt-10 text-center md:pb-16 md:pt-14">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] text-taupe">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-gold"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              {collection.slug === "all" ? (
                <li aria-current="page">Shop</li>
              ) : (
                <>
                  <li>
                    <Link
                      href="/shop"
                      className="transition-colors hover:text-gold"
                    >
                      Shop
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page">{collection.label}</li>
                </>
              )}
            </ol>
          </nav>

          <p className="overline mt-8">{collection.overline}</p>
          <h1 className="heading-2 mt-4 text-balance">
            {collection.title}
          </h1>
          <p className="body-base mx-auto mt-5 max-w-2xl text-pretty text-taupe">
            {collection.description}
          </p>
        </div>
      </header>

      <section aria-label={collection.title} className="container container--2xl">
        <nav
          aria-label="Product categories"
          className="relative border-b border-border"
        >
          <ul className="-mx-6 flex gap-8 overflow-x-auto px-6 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:justify-center md:gap-12 md:px-0">
            {shopNav.map((item) => (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={item.href === activeHref ? "page" : undefined}
                  className="nav-link"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent md:hidden"
          />
        </nav>

        <ProductListing collection={collection.slug} products={products} key={collection.slug} />
      </section>

      <SiteFooter />
    </div>
  );
}
