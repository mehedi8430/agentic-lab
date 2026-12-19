import { ProductForm } from '@/components/admin/product-form';
import { Suspense } from 'react';

export const instant = false;

async function getCategories() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002'}/api/admin/categories`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });
  if (!response.ok) return [];
  const data = await response.json();
  return data.categories || [];
}

export default async function CreateProductPage() {
  const categories = await getCategories();

  return (
    <div>
      <header className="mb-8">
        <h1 className="heading-1 text-black mb-2">Create Product</h1>
        <p className="text-taupe">Add a new product to your catalog</p>
      </header>
      <Suspense fallback={
        <div className="bg-white p-6 rounded-xl border border-neutral-200">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
            <div className="h-4 bg-neutral-200 rounded w-full"></div>
            <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
          </div>
        </div>
      }>
        <ProductFormClient categories={categories} />
      </Suspense>
    </div>
  );
}

function ProductFormClient({ categories }: { categories: Array<{id: string; slug: string; label: string; shortLabel: string}> }) {
  const handleSubmit = async (formData: any) => {
    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === 'images') {
        (value as any[]).forEach((img, i) => {
          formDataToSend.append(`imageUrls`, img.url);
          formDataToSend.append(`imageAlts`, img.alt);
          formDataToSend.append(`imageSortOrders`, img.sortOrder.toString());
          formDataToSend.append(`imageIsPrimary`, img.isPrimary.toString());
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