"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { formatPriceDollars as formatPrice, type ProductWithImages, type Size } from "@/lib/catalog-shared";
import { addToCart } from "@/lib/cart";

type Props = {
  product: ProductWithImages;
};

export function ProductDetailView({ product }: Props) {
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showSizeError, setShowSizeError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const currentImage = product.images[currentImageIndex] || { url: product.image, alt: product.alt };

  const handleAddToCart = async () => {
    if (product.sizes.length > 0 && !selectedSize) {
      setShowSizeError(true);
      return;
    }
    setShowSizeError(false);
    setIsAddingToCart(true);

    // Add to cart with stock validation
    // If product has sizes, the selectedSize is required; otherwise pass undefined
    const sizeToUse = product.sizes.length > 0 ? selectedSize : undefined;

    try {
      const result = await addToCart(product.slug, sizeToUse, 1);

      if (result.added) {
        setShowSuccess(true);
        // Reset success state after a moment
        setTimeout(() => setShowSuccess(false), 2000);
      } else {
        // Show error from stock validation
        setShowSizeError(true); // Reuse error state for stock errors
        setTimeout(() => setShowSizeError(false), 3000);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleSizeSelect = (size: Size) => {
    setSelectedSize(size);
    setShowSizeError(false);
  };

  const LOW_STOCK_THRESHOLD = 10;
  const isInStock = product.stockQuantity > 0;
  const isLowStock = isInStock && product.stockQuantity <= LOW_STOCK_THRESHOLD;

  useEffect(() => {
    // Initialize selected size if not set but product has sizes
    // Use setTimeout to avoid calling setState synchronously within effect
    if (product.sizes.length > 0 && !selectedSize) {
      const initialSize = product.sizes[0];
      const handleInitialize = () => {
        setSelectedSize(initialSize);
      };
      // Wait one tick to avoid setState-in-effect
      setTimeout(handleInitialize, 0);
    }
  }, [product.sizes]);

  return (
    <div className="container container--2xl section">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Image Gallery */}
        <div className="flex flex-col gap-6">
          <div className="aspect-square relative overflow-hidden bg-cream-dark">
            <Image
              src={currentImage.url}
              alt={currentImage.alt}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>

          {/* Thumbnail gallery */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentImageIndex(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-current={index === currentImageIndex ? 'true' : 'false'}
                  className={`shrink-0 w-20 h-20 relative overflow-hidden rounded border-2 transition-colors ${
                    index === currentImageIndex ? 'border-black' : 'border-transparent hover:border-sand'
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <span className="overline">{product.category}</span>
              {product.isNew && (
                <span className="bg-gold text-black text-xs font-medium px-2.5 py-0.5 uppercase tracking-wider">
                  New Arrival
                </span>
              )}
            </div>

            <h1 className="heading-1 mb-4">{product.name}</h1>

            <div className="flex items-baseline gap-4 mb-8">
              <span className="heading-3 text-black">
                {formatPrice(Math.round(product.price * 100))}
              </span>
              {product.originalPrice && (
                <span className="body-lg text-taupe line-through">
                  {formatPrice(Math.round(product.originalPrice * 100))}
                </span>
              )}
            </div>

            <div className="divider mb-8" />

            <p className="body-lg text-charcoal mb-8 leading-relaxed max-w-xl">
              {product.description}
            </p>

            {/* Size Selector */}
            {product.sizes.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <span className="body-sm font-medium uppercase tracking-wider text-black">
                    Select Size
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost body-xs text-taupe hover:text-gold"
                  >
                    Size Guide
                  </button>
                </div>

                <div
                  className="flex flex-wrap gap-3"
                  role="radiogroup"
                  aria-label="Select size"
                >
                  {product.sizes.map((size: Size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSizeSelect(size)}
                        className={`min-w-[52px] h-12 px-4 flex items-center justify-center border text-sm font-medium transition-all ${
                          isSelected
                            ? "bg-black text-white border-black"
                            : "bg-white text-black border-sand hover:border-black"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>

                {showSizeError && (
                  <p className="body-xs text-error mt-2" role="alert">
                    Please select a size before adding to cart.
                  </p>
                )}
              </div>
            )}

            {/* Stock Indicator */}
            <div className="flex items-center gap-2 mb-8">
              <span className={`w-2 h-2 rounded-full inline-block ${isInStock ? (isLowStock ? 'bg-warning' : 'bg-success') : 'bg-error'}`} />
              <span className="body-sm text-charcoal font-medium">
                {isInStock ? (isLowStock ? 'Low Stock' : 'In Stock') : 'Out of Stock'}
              </span>
              {isInStock && (
                <span className="body-xs text-taupe">
                  {isLowStock ? `— Only ${product.stockQuantity} left` : '— Ready to ship'}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-4 mb-8">
              <button
                type="button"
                className="btn btn--primary btn--lg btn--full"
                onClick={handleAddToCart}
                disabled={isAddingToCart || !isInStock}
              >
                {isAddingToCart ? "Adding to Bag..." : isInStock ? "Add to Shopping Bag" : "Out of Stock"}
              </button>
              {showSuccess && (
                <span className="text-sm text-green-600">
                  Added to shopping bag!
                </span>
              )}
            </div>

            {/* Product Details Accordion / Highlights */}
            <div className="border-t border-sand pt-6 space-y-4">
              <div className="flex items-center gap-3 text-taupe body-sm">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
                <span>Complimentary express delivery & returns</span>
              </div>
              <div className="flex items-center gap-3 text-taupe body-sm">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span>Authenticity guaranteed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}