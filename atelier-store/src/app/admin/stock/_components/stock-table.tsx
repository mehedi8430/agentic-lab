'use client';

import { useState, useEffect } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";

const LOW_STOCK_THRESHOLD = 10;

interface ApiStockItem {
  productId: string;
  productSlug: string;
  productName: string;
  category: { id: string; slug: string; label: string } | null;
  quantity: number;
  status: 'in' | 'low' | 'out';
  priceCents: number;
  primaryImage: { url: string; alt: string } | null;
}

interface StockItem {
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
  status: 'all' | 'in' | 'low' | 'out';
}

export function StockTable() {
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<StockFilters>({ search: '', status: 'all' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQuantity, setEditQuantity] = useState(0);
  const [saving, setSaving] = useState<string | null>(null);
  const [alertOpen, setAlertOpen] = useState(false);

  const fetchStock = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.status !== 'all') params.set('stockStatus', filters.status);
      const response = await fetch(`/api/admin/stock?params.toString()`);
      const data: { stockItems?: ApiStockItem[]; error?: string } = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch stock');
      setStockItems(
        (data.stockItems ?? []).map(item => ({
          productId: item.productId,
          productName: item.productName,
          slug: item.productSlug,
          quantity: item.quantity,
          lowStockThreshold: LOW_STOCK_THRESHOLD,
          category: item.category?.label ?? '—',
          isLowStock: item.status === 'low',
          isOutOfStock: item.status === 'out',
        }))
      );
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
    setEditingId(item.productId);
    setEditQuantity(item.quantity);
  };

  const handleSaveQuantity = async (item: StockItem) => {
    if (editQuantity < 0) return;
    setSaving(item.productId);
    try {
      const response = await fetch('/api/admin/stock', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: [{ productId: item.productId, quantity: editQuantity }] }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update stock');
      fetchStock();
    } catch (err) {
      setAlertOpen(true);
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
        body: JSON.stringify({ updates }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to bulk update stock');
      fetchStock();
    } catch (err) {
      setAlertOpen(true);
    }
  };

  if (loading) {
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
        <div className="text-error" role="alert">Error: {error}</div>
        <button onClick={fetchStock} className="mt-4 px-4 py-2 bg-gold text-neutral-950 rounded-lg font-medium hover:bg-gold-dark transition-colors">Retry</button>
      </div>
    );
  }

  const lowStockCount = stockItems.filter(i => i.isLowStock && !i.isOutOfStock).length;
  const outOfStockCount = stockItems.filter(i => i.isOutOfStock).length;
  const filteredItems = stockItems;

  return (
    <div className="bg-white border border-sand rounded-xl overflow-hidden">
      {/* Filters */}
      <div className="p-4 border-b border-sand flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search products..."
              value={filters.search}
              onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full px-4 py-2 pl-10 border border-sand rounded-lg bg-white text-sm text-black placeholder:text-taupe hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-taupe" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <select
            value={filters.status}
            onChange={e => setFilters(prev => ({ ...prev, status: e.target.value as StockFilters['status'] }))}
            className="px-4 py-2 border border-sand rounded-lg bg-white text-sm text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors w-full sm:w-48"
          >
            <option value="all">All Stock</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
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
        <div className="p-4 border-b border-sand bg-gold/10">
          <button
            onClick={handleBulkUpdate}
            disabled={saving !== null}
            className="px-4 py-2 bg-gold text-neutral-950 rounded-lg text-sm font-medium shadow-sm hover:bg-gold-dark hover:shadow-md disabled:opacity-50 transition-all"
          >
            Restock Low/Out Items (+10 min)
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full" role="grid">
          <thead className="bg-cream border-b border-sand">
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
          <tbody className="divide-y divide-sand">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-taupe">No products found</td>
              </tr>
            ) : (
              filteredItems.map(item => (
                <tr key={item.productId} className="transition-colors hover:bg-gold/10">
                  <td className="px-4 py-4">
                    <div className="font-medium text-black">{item.productName}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-charcoal">{item.category}</td>
                  <td className="px-4 py-4 text-sm font-mono text-charcoal">{item.slug}</td>
                  <td className="px-4 py-4 text-center">
                    {editingId === item.productId ? (
                      <input
                        type="number"
                        value={editQuantity}
                        onChange={e => setEditQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-20 px-2 py-1 border border-sand rounded bg-white text-black text-sm text-center hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors"
                        min="0"
                        onKeyDown={e => e.key === 'Enter' && handleSaveQuantity(item)}
                        onBlur={() => handleSaveQuantity(item)}
                        autoFocus
                      />
                    ) : (
                      <span className="font-mono font-medium text-lg">{item.quantity}</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-charcoal font-mono">{item.lowStockThreshold}</td>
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
                      {editingId === item.productId ? (
                        <>
                          <button onClick={() => handleSaveQuantity(item)} disabled={saving === item.productId} className="px-3 py-1.5 text-sm font-medium text-gold-dark hover:text-gold-dark hover:bg-gold/15 rounded-lg transition-colors disabled:opacity-50">Save</button>
                          <button onClick={handleCancelEdit} className="px-3 py-1.5 text-sm font-medium text-taupe hover:text-black hover:bg-cream-dark rounded-lg transition-colors">Cancel</button>
                        </>
                      ) : (
                        <button onClick={() => handleStartEdit(item)} className="px-3 py-1.5 text-sm font-medium text-gold-dark hover:text-gold-dark hover:bg-gold/15 rounded-lg transition-colors">Edit</button>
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
        <div className="p-4 border-t border-sand text-sm text-taupe text-center">
          Showing {filteredItems.length} of {stockItems.length} products
        </div>
      )}
    </div>
  );
}