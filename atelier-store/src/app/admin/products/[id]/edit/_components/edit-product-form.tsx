'use client';

import { ProductForm, type Category, type ProductFormData } from '@/components/admin/product-form';
import { type UploadedImage } from '@/components/admin/image-upload';

interface EditProductFormProps {
  categories: Category[];
  initialData: ProductFormData & { id: string };
}

export function EditProductForm({ categories, initialData }: EditProductFormProps) {
  const handleSubmit = async (formData: ProductFormData) => {
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'images') {
        (value as UploadedImage[]).forEach((img, i) => {
          formDataToSend.append(`imageUrls`, img.url);
          formDataToSend.append(`imageAlts`, img.alt);
          formDataToSend.append(`imageSortOrders`, (img.sortOrder ?? i).toString());
          formDataToSend.append(`imageIsPrimary`, (img.isPrimary ?? false).toString());
          if (img.id) {
            formDataToSend.append(`imageIds`, img.id);
          }
        });
      } else if (value !== null && value !== undefined) {
        formDataToSend.append(key, String(value));
      }
    });

    const response = await fetch(`/api/admin/products/${initialData.id}`, {
      method: 'PUT',
      body: formDataToSend,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to update product');
    }

    window.location.href = '/admin/products';
  };

  return (
    <ProductForm
      initialData={initialData}
      categories={categories.map(c => ({ id: c.id, slug: c.slug, label: c.label, shortLabel: c.shortLabel }))}
      onSubmit={handleSubmit}
      isEditing={true}
      submitLabel="Update Product"
    />
  );
}