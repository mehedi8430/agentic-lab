'use client';

import { ProductForm, type Category, type ProductFormData } from '@/components/admin/product-form';
import { type UploadedImage } from '@/components/admin/image-upload';

interface CreateProductFormProps {
  categories: Category[];
}

export function CreateProductForm({ categories }: CreateProductFormProps) {
  const handleSubmit = async (formData: ProductFormData) => {
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'images') {
        (value as UploadedImage[]).forEach((img, i) => {
          formDataToSend.append(`imageUrls`, img.url);
          formDataToSend.append(`imageAlts`, img.alt);
          formDataToSend.append(`imageSortOrders`, (img.sortOrder ?? i).toString());
          formDataToSend.append(`imageIsPrimary`, (img.isPrimary ?? false).toString());
        });
      } else if (value !== null && value !== undefined) {
        formDataToSend.append(key, String(value));
      }
    });

    const response = await fetch('/api/admin/products', {
      method: 'POST',
      body: formDataToSend,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to create product');
    }

    window.location.href = `/admin/products/${result.id}/edit`;
  };

  return (
    <ProductForm
      categories={categories.map(c => ({ id: c.id, slug: c.slug, label: c.label, shortLabel: c.shortLabel }))}
      onSubmit={handleSubmit}
      isEditing={false}
      submitLabel="Create Product"
    />
  );
}
