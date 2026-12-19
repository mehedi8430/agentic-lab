'use client';

import { useState, useEffect } from 'react';

interface StockItem {
  id: string;
  productId: string;
  productName: string;
  slug: string;
  quantity: number;
  lowStockThreshold: number;
  category: string;
  isLowStock: boolean;
  isOutOfStock: boolean;
}

interface StockFilters {
  search: string;
  status: 'all' | 'in-stock' | 'low-stock' | 'out-of-stock';
}

export function StockTable() {
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<StockFilters>({ search: '', status: 'all' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuantity, setEditQuantity] = useState(0);
  const [saving, setSaving] = useState<string | null>(null);

  const fetchStock = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.status !== 'all') params.set('status', filters.status);
      const response = await fetch(`/api/admin/stock?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch stock');
      setStockItems(data.stock);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stock');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, [filters]);

  const handleStartEdit = (item: StockItem) => {
    setEditingId(item.id);
    setEditQuantity(item.quantity);
  };

  const handleSaveQuantity = async (item: StockItem) => {
    if (editQuantity < 0) return;
    setSaving(item.id);
    try {
      const response = await fetch('/api/admin/stock', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: item.productId, quantity: editQuantity }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update stock');
      fetchStock();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update stock');
    } finally {
      setSaving(null);
      setEditingId(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditQuantity(0);
  };

  const handleBulkUpdate = async () => {
    const updates = stockItems
      .filter(item => item.isLowStock || item.isOutOfStock)
      .map(item => ({ productId: item.productId, quantity: Math.max(10, item.quantity + 10) }));
    if (updates.length === 0) return;

    try {
      const response = await fetch('/api/admin/stock', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bulk: updates }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to bulk update stock');
      fetchStock();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to bulk update stock');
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
        <button onClick={fetchStock} className="mt-4 px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors">Retry</button>
      </div>
    );
  }

  const filteredItems = stockItems;
  const lowStockCount = stockItems.filter(i => i.isLowStock && !i.isOutOfStock).length;
  const outOfStockCount = stockItems.filter(i => i.isOutOfStock).length;

  return (
    <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search products..."
              value={filters.search}
              onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full px-4 py-2 pl-10 border border-neutral-300 rounded-lg text-sm focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-taupe" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <select
            value={filters.status}
            onChange={e => setFilters(prev => ({ ...prev, status: e.target.value as StockFilters['status'] }))}
            className="px-4 py-2 border border-neutral-300 rounded-lg text-sm focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 w-full sm:w-48"
          >
            <option value="all">All Stock</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        </div>
        <div className="flex items-center gap-4 text-sm text-taupe">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500"></span> In Stock: {stockItems.length - lowStockCount - outOfStockCount}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span> Low: {lowStockCount}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span> Out: {outOfStockCount}
          </span>
        </div>
      </div>

      {/* Bulk Actions */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="p-4 border-b border-neutral-200 bg-amber-50">
          <button
            onClick={handleBulkUpdate}
            disabled={saving !== null}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 disabled:opacity-50 transition-colors"
          >
            Restock Low/Out Items (+10 min)
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full" role="grid">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">SKU / Slug</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-taupe uppercase tracking-wider">Stock</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-taupe uppercase tracking-wider">Low Threshold</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-taupe uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-taupe">No products found</td>
              </tr>
            ) : (
              filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-4">
                    <div className="font-medium text-black">{item.productName}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-neutral-600">{item.category}</td>
                  <td className="px-4 py-4 text-sm font-mono text-neutral-600">{item.slug}</td>
                  <td className="px-4 py-4 text-center">
                    {editingId === item.id ? (
                      <input
                        type="number"
                        value={editQuantity}
                        onChange={e => setEditQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 px-2 py-1 border border-neutral-300 rounded text-sm text-center focus:border-gold focus:ring-gold focus:outline-none focus:ring-1"
                        min="0"
                        onKeyDown={e => e.key === 'Enter' && handleSaveQuantity(item)}
                        onBlur={() => handleSaveQuantity(item)}
                        autoFocus
                      />
                    ) : (
                      <span className="font-mono font-medium text-lg">{item.quantity}</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-neutral-600 font-mono">{item.lowStockThreshold}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      item.isOutOfStock ? 'bg-red-100 text-red-700' :
                      item.isLowStock ? 'bg-amber-100 text-amber-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {item.isOutOfStock ? 'Out of Stock' : item.isLowStock ? 'Low Stock' : 'In Stock'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {editingId === item.id ? (
                        <>
                          <button onClick={() => handleSaveQuantity(item)} disabled={saving === item.id} className="px-3 py-1.5 text-sm font-medium text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50">Save</button>
                          <button onClick={handleCancelEdit} className="px-3 py-1.5 text-sm font-medium text-taupe hover:text-black hover:bg-neutral-100 rounded-lg transition-colors">Cancel</button>
                        </>
                      ) : (
                        <button onClick={() => handleStartEdit(item)} className="px-3 py-1.5 text-sm font-medium text-gold hover:text-gold/80 hover:bg-gold/10 rounded-lg transition-colors">Edit</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filteredItems.length > 0 && (
        <div className="p-4 border-t border-neutral-200 text-sm text-taupe text-center">
          Showing {filteredItems.length} of {stockItems.length} products
        </div>
      )}
    </div>
  );
}