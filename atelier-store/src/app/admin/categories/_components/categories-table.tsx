'use client';

import { useState, useEffect } from 'react';

interface Category {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
  href: string;
  sortOrder: number;
  productCount: number;
}

export function CategoriesTable() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    slug: '',
    label: '',
    shortLabel: '',
    href: '',
    sortOrder: 0,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/categories');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch categories');
      setCategories(data.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.slug.trim()) errors.slug = 'Slug is required';
    else if (!/^[a-z0-9-]+$/.test(formData.slug)) errors.slug = 'Slug can only contain lowercase letters, numbers, and hyphens';
    if (!formData.label.trim()) errors.label = 'Label is required';
    if (!formData.shortLabel.trim()) errors.shortLabel = 'Short label is required';
    if (!formData.href.trim()) errors.href = 'Href is required';
    else if (!formData.href.startsWith('/')) errors.href = 'Href must start with /';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const url = editingCategory ? `/api/admin/categories/${editingCategory.id}` : '/api/admin/categories';
      const method = editingCategory ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save category');

      setShowCreateModal(false);
      setEditingCategory(null);
      resetForm();
      fetchCategories();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      slug: category.slug,
      label: category.label,
      shortLabel: category.shortLabel,
      href: category.href,
      sortOrder: category.sortOrder,
    });
    setShowCreateModal(true);
  };

  const handleCreate = () => {
    setEditingCategory(null);
    resetForm();
    setShowCreateModal(true);
  };

  const handleDelete = async (id: string, label: string) => {
    if (!confirm(`Are you sure you want to delete "${label}"? This action cannot be undone.`)) return;

    try {
      const response = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to delete category');
      fetchCategories();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete category');
    }
  };

  const resetForm = () => {
    setFormData({ slug: '', label: '', shortLabel: '', href: '', sortOrder: 0 });
    setFormErrors({});
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral-200 rounded w-1/4"></div>
          <div className="h-4 bg-neutral-200 rounded w-full"></div>
          <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-xl border border-neutral-200">
        <div className="text-red-500" role="alert">Error: {error}</div>
        <button onClick={fetchCategories} className="mt-4 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors">Retry</button>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" role="grid">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Label</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Short Label</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Slug</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Href</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Sort Order</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Products</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-taupe uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-taupe">No categories found</td>
                </tr>
              ) : (
                categories.map(category => (
                  <tr key={category.id} className="hover:bg-neutral-50">
                    <td className="px-4 py-4 font-medium text-black">{category.label}</td>
                    <td className="px-4 py-4 text-sm text-neutral-600">{category.shortLabel}</td>
                    <td className="px-4 py-4 text-sm font-mono text-neutral-600">{category.slug}</td>
                    <td className="px-4 py-4 text-sm font-mono text-neutral-600">{category.href}</td>
                    <td className="px-4 py-4">
                      <input
                        type="number"
                        value={category.sortOrder}
                        onChange={(e) => {
                          const newOrder = parseInt(e.target.value) || 0;
                          fetch(`/api/admin/categories/${category.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ ...category, sortOrder: newOrder }),
                          }).then(() => fetchCategories());
                        }}
                        className="w-20 px-2 py-1 border border-neutral-300 rounded text-sm focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
                        min="0"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        category.productCount === 0 ? 'bg-neutral-100 text-neutral-600' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {category.productCount}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(category)}
                          className="px-3 py-1.5 text-sm font-medium text-gold hover:text-gold/80 hover:bg-gold/10 rounded-lg transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(category.id, category.label)}
                          className="px-3 py-1.5 text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          disabled={category.productCount > 0}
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
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => { setShowCreateModal(false); setEditingCategory(null); resetForm(); }}>
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
              <h2 className="heading-4 text-black">{editingCategory ? 'Edit Category' : 'Create Category'}</h2>
              <button onClick={() => { setShowCreateModal(false); setEditingCategory(null); resetForm(); }} className="text-taupe hover:text-black transition-colors" aria-label="Close">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
              <div>
                <label htmlFor="slug" className="block text-sm font-medium text-neutral-700 mb-1">Slug <span className="text-red-500">*</span></label>
                <input type="text" id="slug" value={formData.slug} onChange={e => handleChange('slug', e.target.value)} className={`w-full px-4 py-2.5 border rounded-lg text-sm ${formErrors.slug ? 'border-red-500' : 'border-neutral-300'} focus:border-gold focus:ring-gold focus:outline-none focus:ring-1`} required disabled={submitting} />
                {formErrors.slug && <p className="mt-1 text-sm text-red-500">{formErrors.slug}</p>}
              </div>
              <div>
                <label htmlFor="label" className="block text-sm font-medium text-neutral-700 mb-1">Label <span className="text-red-500">*</span></label>
                <input type="text" id="label" value={formData.label} onChange={e => handleChange('label', e.target.value)} className={`w-full px-4 py-2.5 border rounded-lg text-sm ${formErrors.label ? 'border-red-500' : 'border-neutral-300'} focus:border-gold focus:ring-gold focus:outline-none focus:ring-1`} required disabled={submitting} />
                {formErrors.label && <p className="mt-1 text-sm text-red-500">{formErrors.label}</p>}
              </div>
              <div>
                <label htmlFor="shortLabel" className="block text-sm font-medium text-neutral-700 mb-1">Short Label <span className="text-red-500">*</span></label>
                <input type="text" id="shortLabel" value={formData.shortLabel} onChange={e => handleChange('shortLabel', e.target.value)} className={`w-full px-4 py-2.5 border rounded-lg text-sm ${formErrors.shortLabel ? 'border-red-500' : 'border-neutral-300'} focus:border-gold focus:ring-gold focus:outline-none focus:ring-1`} required disabled={submitting} />
                {formErrors.shortLabel && <p className="mt-1 text-sm text-red-500">{formErrors.shortLabel}</p>}
              </div>
              <div>
                <label htmlFor="href" className="block text-sm font-medium text-neutral-700 mb-1">Href <span className="text-red-500">*</span></label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe">/shop/</span>
                  <input type="text" id="href" value={formData.href} onChange={e => handleChange('href', e.target.value)} className={`w-full pl-20 pr-4 py-2.5 border rounded-lg text-sm ${formErrors.href ? 'border-red-500' : 'border-neutral-300'} focus:border-gold focus:ring-gold focus:outline-none focus:ring-1`} placeholder="women" required disabled={submitting} />
                </div>
                {formErrors.href && <p className="mt-1 text-sm text-red-500">{formErrors.href}</p>}
              </div>
              <div>
                <label htmlFor="sortOrder" className="block text-sm font-medium text-neutral-700 mb-1">Sort Order</label>
                <input type="number" id="sortOrder" value={formData.sortOrder} onChange={e => handleChange('sortOrder', parseInt(e.target.value) || 0)} className="w-full px-4 py-2.5 border border-neutral-300 rounded-lg text-sm focus:border-gold focus:ring-gold focus:outline-none focus:ring-1" min="0" disabled={submitting} />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
                <button type="button" onClick={() => { setShowCreateModal(false); setEditingCategory(null); resetForm(); }} className="px-4 py-2.5 border border-neutral-300 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50 transition-colors" disabled={submitting}>Cancel</button>
                <button type="submit" className="px-4 py-2.5 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 disabled:opacity-50 transition-colors" disabled={submitting}>{submitting ? 'Saving...' : (editingCategory ? 'Update' : 'Create')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}