import Image from "next/image";
import Link from "next/link";
import {
  formatPrice,
  getCategory,
  type Product,
} from "@/lib/catalog-shared";

type ProductCardProps = {
  product: Product;
  priority?: boolean;
};

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const category = getCategory(product.category);
  const productHref = `/product/${product.slug}`;

  return (
    <article className="group min-w-0">
      <Link
        href={productHref}
        className="product-card__media media-zoom relative block aspect-portrait overflow-hidden bg-cream-dark"
        aria-label={`View ${product.name}, ${formatPrice(product.price)}`}
      >
        <Image
          src={product.image}
          alt={product.alt}
          fill
          priority={priority}
          quality={82}
          sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 25vw"
          className="media object-cover"
        />

        {product.originalPrice !== undefined && (
          <span className="absolute left-3 top-3 bg-gold px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-black">
            Sale
          </span>
        )}

        {product.originalPrice === undefined && product.isNew && (
          <span className="absolute left-3 top-3 bg-cream/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest text-black backdrop-blur-sm">
            New
          </span>
        )}
      </Link>

      <div className="pt-4">
        <p className="product-card__category">{category.shortLabel}</p>
        <h3 className="product-card__name">
          <Link
            href={productHref}
            className="link link--underline transition-colors hover:text-gold"
          >
            {product.name}
          </Link>
        </h3>
        <div className="flex items-baseline gap-2.5">
          <span
            className={`font-body text-sm font-medium ${
              product.originalPrice !== undefined ? "text-gold" : "text-black"
            }`}
          >
            {formatPrice(product.price)}
          </span>
          {product.originalPrice !== undefined && (
            <span className="font-body text-xs text-taupe line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
