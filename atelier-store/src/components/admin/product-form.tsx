"use client";

import { useState, useEffect, FormEvent } from "react";
import { ImageUpload, type UploadedImage } from "./image-upload";

export interface Category {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
}

export interface ProductFormData {
  name: string;
  slug: string;
  categoryId: string;
  priceCents: number;
  originalPriceCents: number | null;
  isNew: boolean;
  description: string;
  addedAt: string;
  stockQuantity: number;
  images: UploadedImage[];
}

interface ProductFormProps {
  initialData?: Partial<ProductFormData>;
  categories: Category[];
  onSubmit: (data: ProductFormData) => Promise<void>;
  isEditing?: boolean;
  submitLabel?: string;
}

const SIZES = ["XS", "S", "M", "L", "XL", "One Size"];

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function ProductForm({
  initialData,
  categories,
  onSubmit,
  isEditing = false,
  submitLabel = isEditing ? "Update Product" : "Create Product",
}: ProductFormProps) {
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    slug: "",
    categoryId: "",
    priceCents: 0,
    originalPriceCents: null,
    isNew: false,
    description: "",
    addedAt: new Date().toISOString().split("T")[0],
    stockQuantity: 0,
    images: [],
    ...initialData,
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProductFormData, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Auto-generate slug from name
  useEffect(() => {
    if (!isEditing && formData.name && !formData.slug) {
      setFormData((prev) => ({ ...prev, slug: generateSlug(prev.name) }));
    }
  }, [formData.name, isEditing]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof ProductFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    }
    if (!formData.slug.trim()) {
      newErrors.slug = "Slug is required";
    } else if (!/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug =
        "Slug can only contain lowercase letters, numbers, and hyphens";
    }
    if (!formData.categoryId) {
      newErrors.categoryId = "Category is required";
    }
    if (!formData.priceCents || formData.priceCents <= 0) {
      newErrors.priceCents = "Price must be greater than 0";
    }
    if (
      formData.originalPriceCents &&
      formData.originalPriceCents <= formData.priceCents
    ) {
      newErrors.originalPriceCents =
        "Original price must be greater than sale price";
    }
    if (!formData.addedAt) {
      newErrors.addedAt = "Added date is required";
    }
    if (formData.stockQuantity < 0) {
      newErrors.stockQuantity = "Stock quantity cannot be negative";
    }
    if (formData.images.length === 0) {
      newErrors.images = "At least one image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to save product",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = <K extends keyof ProductFormData>(
    field: K,
    value: ProductFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user types
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const formatPrice = (cents: number): string => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const parsePrice = (priceStr: string): number => {
    const num = parseFloat(priceStr.replace(/[$,]/g, ""));
    return isNaN(num) ? 0 : Math.round(num * 100);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      {submitError && (
        <div
          className="bg-error/10 border border-error/30 text-error px-4 py-3 rounded-lg"
          role="alert"
        >
          {submitError}
        </div>
      )}

      {/* Basic Information */}
      <section className="bg-white border border-sand rounded-xl p-6">
        <h2 className="heading-4 text-black mb-6">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Product Name <span className="text-error">*</span>
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-lg text-sm transition-colors ${
                errors.name
                  ? "border-error bg-white text-black hover:border-stone focus:border-error focus:ring-error focus:outline-none focus:ring-1"
                  : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
              }`}
              placeholder="e.g., Silk Evening Gown"
              required
              disabled={submitting}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-error">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="slug"
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Slug <span className="text-error">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe">
                atelier-store.com/product/
              </span>
              <input
                type="text"
                id="slug"
                value={formData.slug}
                onChange={(e) => handleChange("slug", e.target.value)}
                className={`w-full pl-44 pr-4 py-2.5 border rounded-lg text-sm transition-colors ${
                  errors.slug
                    ? "border-error bg-white text-black hover:border-stone focus:border-error focus:ring-error focus:outline-none focus:ring-1"
                    : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
                }`}
                required
                disabled={submitting}
              />
            </div>
            {errors.slug && (
              <p className="mt-1 text-sm text-error">{errors.slug}</p>
            )}
            <p className="mt-1 text-xs text-taupe">
              Auto-generated from name. Must be unique.
            </p>
          </div>

          <div>
            <label
              htmlFor="categoryId"
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Category <span className="text-error">*</span>
            </label>
            <select
              id="categoryId"
              value={formData.categoryId}
              onChange={(e) => handleChange("categoryId", e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-lg text-sm transition-colors ${
                errors.categoryId
                  ? "border-error bg-white text-black hover:border-stone focus:border-error focus:ring-error focus:outline-none focus:ring-1"
                  : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
              }`}
              required
              disabled={submitting}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-sm text-error">{errors.categoryId}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="addedAt"
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Added Date <span className="text-error">*</span>
            </label>
            <input
              type="date"
              id="addedAt"
              value={formData.addedAt}
              onChange={(e) => handleChange("addedAt", e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-lg text-sm transition-colors ${
                errors.addedAt
                  ? "border-error bg-white text-black hover:border-stone focus:border-error focus:ring-error focus:outline-none focus:ring-1"
                  : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
              }`}
              required
              disabled={submitting}
            />
            {errors.addedAt && (
              <p className="mt-1 text-sm text-error">{errors.addedAt}</p>
            )}
          </div>
        </div>

        <div className="mt-6">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-charcoal mb-1"
          >
            Description
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange("description", e.target.value)}
            rows={4}
            className="w-full px-4 py-2.5 border border-sand rounded-lg bg-white text-black text-sm placeholder:text-taupe hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors"
            placeholder="Describe the product, materials, fit, care instructions..."
            disabled={submitting}
          />
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-white border border-sand rounded-xl p-6">
        <h2 className="heading-4 text-black mb-6">Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="priceCents"
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Price <span className="text-error">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe">
                $
              </span>
              <input
                type="text"
                id="priceCents"
                inputMode="numeric"
                value={formatPrice(formData.priceCents)}
                onChange={(e) =>
                  handleChange("priceCents", parsePrice(e.target.value))
                }
                className={`w-full pl-8 pr-4 py-2.5 border rounded-lg text-sm text-right transition-colors ${
                  errors.priceCents
                    ? "border-error bg-white text-black hover:border-stone focus:border-error focus:ring-error focus:outline-none focus:ring-1"
                    : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
                }`}
                placeholder="0.00"
                pattern="[0-9]*(.[0-9]{1,2})?"
                required
                disabled={submitting}
              />
            </div>
            {errors.priceCents && (
              <p className="mt-1 text-sm text-error">{errors.priceCents}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="originalPriceCents"
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Original Price (Sale)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe">
                $
              </span>
              <input
                type="text"
                id="originalPriceCents"
                inputMode="numeric"
                value={
                  formData.originalPriceCents
                    ? formatPrice(formData.originalPriceCents)
                    : ""
                }
                onChange={(e) =>
                  handleChange(
                    "originalPriceCents",
                    e.target.value ? parsePrice(e.target.value) : null,
                  )
                }
                className={`w-full pl-8 pr-4 py-2.5 border rounded-lg text-sm text-right transition-colors ${
                  errors.originalPriceCents
                    ? "border-error bg-white text-black hover:border-stone focus:border-error focus:ring-error focus:outline-none focus:ring-1"
                    : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
                }`}
                placeholder="0.00"
                disabled={submitting}
              />
            </div>
            {errors.originalPriceCents && (
              <p className="mt-1 text-sm text-error">
                {errors.originalPriceCents}
              </p>
            )}
            <p className="mt-1 text-xs text-taupe">
              Leave empty if not on sale. Must be higher than sale price.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isNew}
              onChange={(e) => handleChange("isNew", e.target.checked)}
              className="w-4 h-4 border-sand rounded focus:ring-gold focus:ring-2 text-gold"
              disabled={submitting}
            />
            <span className="text-sm font-medium text-charcoal">
              Mark as New Arrival
            </span>
          </label>
        </div>
      </section>

      {/* Inventory */}
      <section className="bg-white border border-sand rounded-xl p-6">
        <h2 className="heading-4 text-black mb-6">Inventory</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="stockQuantity"
              className="block text-sm font-medium text-charcoal mb-1"
            >
              Stock Quantity <span className="text-error">*</span>
            </label>
            <input
              type="number"
              id="stockQuantity"
              inputMode="numeric"
              min="0"
              value={formData.stockQuantity}
              onChange={(e) =>
                handleChange("stockQuantity", parseInt(e.target.value) || 0)
              }
              className={`w-full px-4 py-2.5 border rounded-lg text-sm transition-colors ${
                errors.stockQuantity
                  ? "border-error bg-white text-black hover:border-stone focus:border-error focus:ring-error focus:outline-none focus:ring-1"
                  : "border-sand bg-white text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
              }`}
              required
              disabled={submitting}
            />
            {errors.stockQuantity && (
              <p className="mt-1 text-sm text-error">{errors.stockQuantity}</p>
            )}
          </div>
        </div>
      </section>

      {/* Images */}
      <section className="bg-white border border-sand rounded-xl p-6">
        <h2 className="heading-4 text-black mb-6">
          Product Images <span className="text-error">*</span>
        </h2>
        <ImageUpload
          value={formData.images}
          onChange={(images) => handleChange("images", images)}
          maxFiles={10}
        />
        {errors.images && (
          <p className="mt-2 text-sm text-error">{errors.images}</p>
        )}
      </section>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-6 border-t border-sand">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-6 py-2.5 border border-sand text-charcoal rounded-lg font-medium hover:bg-cream hover:border-stone transition-colors"
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 bg-gold text-neutral-950 rounded-lg font-medium shadow-sm hover:bg-gold-dark hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-cream disabled:opacity-50 transition-all"
          disabled={submitting}
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
