'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertDialog } from '@/components/ui/alert-dialog';
import { formatPriceDollars } from '@/lib/catalog-shared';

interface Product {
  id: string;
  slug: string;
  name: string;
  category: { id: string; slug: string; label: string } | null;
  priceCents: number;
  originalPriceCents: number | null;
  isNew: boolean;
  description: string;
  addedAt: string;
  stockQuantity: number;
  primaryImage: { url: string; alt: string } | null;
  onSale: boolean;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
}

export function ProductsTable() {
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('addedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [categories, setCategories] = useState<Array<{id: string; label: string}>>([]);
  const [alertOpen, setAlertOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // Fetch categories for filter
  useEffect(() => {
    fetch('/api/admin/categories')
      .then(res => res.json())
      .then(data => {
        if (data.categories) {
          setCategories(data.categories.map((c: any) => ({ id: c.id, label: c.label })));
        }
      })
      .catch(console.error);
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch products
  const fetchProducts = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
      });
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (categoryFilter) params.set('categoryId', categoryFilter);
      if (statusFilter) params.set('stockStatus', statusFilter);
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);

      const response = await fetch(`/api/admin/products?${params}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch products');
      }

      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, [debouncedSearch, categoryFilter, statusFilter, sortBy, sortOrder]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleDelete = (id: string, name: string) => {
    setDeleteTarget({ id, name });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteConfirmOpen(false);
    setAlertOpen(true);
    try {
      const response = await fetch(`/api/admin/products/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to delete product');
      }
      setAlertOpen(false);
      fetchProducts();
      setDeleteTarget(null);
    } catch (err) {
      setAlertOpen(false);
      setError(err instanceof Error ? err.message : 'Failed to delete product');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setDeleteTarget(null);
  };

  if (loading && !data) {
    return (
      <div className="bg-white p-6 rounded-xl border border-sand">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-cream-dark rounded w-1/4"></div>
          <div className="h-4 bg-cream-dark rounded w-full"></div>
          <div className="h-4 bg-cream-dark rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-xl border border-sand">
        <div className="text-error" role="alert">
          Error: {error}
        </div>
        <button
          onClick={() => fetchProducts(data?.pagination.page || 1)}
          className="mt-4 px-4 py-2 bg-gold text-neutral-950 rounded-lg font-medium hover:bg-gold-dark transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const { products, pagination } = data;

  return (
    <div className="bg-white border border-sand rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-sand flex flex-col sm:flex-row gap-4">
        <div className="flex-1 max-w-md relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2 border border-sand rounded-lg bg-white text-sm text-black placeholder:text-taupe hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-taupe" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 border border-sand bg-white text-black rounded-lg text-sm hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors"
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.label}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-sand bg-white text-black rounded-lg text-sm hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors"
        >
          <option value="">All Stock Status</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock (≤10)</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full" role="grid">
          <thead className="bg-cream border-b border-sand">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">
                Product
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">
                Category
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider cursor-pointer hover:text-black"
                onClick={() => handleSort('name')}
                role="columnheader"
                aria-sort={sortBy === 'name' ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                Name
                <span className="ml-1">
                  {sortBy === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : '↕'}
                </span>
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider cursor-pointer hover:text-black"
                onClick={() => handleSort('price')}
                role="columnheader"
                aria-sort={sortBy === 'price' ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                Price
                <span className="ml-1">
                  {sortBy === 'price' ? (sortOrder === 'asc' ? '▲' : '▼') : '↕'}
                </span>
              </th>
              <th
                className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider cursor-pointer hover:text-black"
                onClick={() => handleSort('stock')}
                role="columnheader"
                aria-sort={sortBy === 'stock' ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                Stock
                <span className="ml-1">
                  {sortBy === 'stock' ? (sortOrder === 'asc' ? '▲' : '▼') : '↕'}
                </span>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">
                Added
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-taupe uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-taupe">
                  No products found
                </td>
              </tr>
            ) : (
              products.map(product => (
                <tr key={product.id} className="transition-colors hover:bg-gold/10">
                  <td className="px-4 py-4">
                    {product.primaryImage ? (
                      <img
                        src={product.primaryImage.url}
                        alt={product.primaryImage.alt}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-cream-dark rounded-lg flex items-center justify-center">
                        <svg className="w-8 h-8 text-stone" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {product.category ? (
                      <span className="text-sm font-medium text-black">{product.category.label}</span>
                    ) : (
                      <span className="text-sm text-taupe">Uncategorized</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-black">{product.name}</p>
                      <p className="text-xs text-taupe truncate max-w-xs">{product.slug}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-black">{formatPriceDollars(product.priceCents)}</span>
                      {product.onSale && (
                        <span className="text-sm text-taupe line-through">{formatPriceDollars(product.originalPriceCents!)}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      product.stockQuantity === 0 ? 'bg-red-100 text-red-700' :
                      product.stockQuantity <= 10 ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {product.stockQuantity}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-wrap gap-1">
                      {product.isNew && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gold/20 text-gold-dark">
                          New
                        </span>
                      )}
                      {product.onSale && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          Sale
                        </span>
                      )}
                      {!product.isNew && !product.onSale && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-cream-dark text-charcoal">
                          Active
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-charcoal">
                    {new Date(product.addedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="px-3 py-1.5 text-sm font-medium text-gold-dark hover:text-gold-dark hover:bg-gold/15 rounded-lg transition-colors"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id, product.name)}
                        className="px-3 py-1.5 text-sm font-medium text-error hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="px-4 py-4 border-t border-sand flex items-center justify-between">
          <p className="text-sm text-taupe">
            Showing {(pagination.page - 1) * pagination.limit + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} products
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchProducts(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-3 py-1.5 text-sm font-medium text-charcoal border border-sand rounded-lg hover:bg-cream hover:border-stone disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="px-3 py-1.5 text-sm font-medium text-charcoal">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => fetchProducts(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="px-3 py-1.5 text-sm font-medium text-charcoal border border-sand rounded-lg hover:bg-cream hover:border-stone disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Alert Dialog for delete confirmation and errors */}
      {alertOpen && (
        <AlertDialog
          title="Operation Failed"
          message={error || 'Please try again.'}
          confirmLabel="OK"
          open={alertOpen}
          onConfirm={() => setAlertOpen(false)}
        />
      )}

      {deleteConfirmOpen && deleteTarget && (
        <AlertDialog
          title="Confirm Delete"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`}
          confirmLabel="Delete"
          cancelLabel="Cancel"
          open={deleteConfirmOpen}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </div>
  );
}