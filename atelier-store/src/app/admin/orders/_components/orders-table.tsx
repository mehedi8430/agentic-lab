'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Order {
  id: string;
  customer: { id: string; name: string | null; email: string } | null;
  status: string;
  totalCents: number;
  currency: string;
  createdAt: string;
  itemCount: number;
}

interface OrdersFilters {
  search: string;
  status: string;
  dateFrom: string;
  dateTo: string;
}

export function OrdersTable() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<OrdersFilters>({ search: '', status: '', dateFrom: '', dateTo: '' });
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('page', pagination.page.toString());
      params.set('limit', pagination.limit.toString());
      if (filters.search) params.set('search', filters.search);
      if (filters.status) params.set('status', filters.status);
      if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.set('dateTo', filters.dateTo);
      const response = await fetch(`/api/admin/orders?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch orders');
      setOrders(data.orders);
      setPagination(prev => ({ ...prev, ...data.pagination }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [pagination.page, filters]);

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const formatCurrency = (cents: number, currency: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-amber-100 text-amber-700',
      succeeded: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
      cancelled: 'bg-cream-dark text-charcoal',
    };
    return styles[status] || 'bg-cream-dark text-charcoal';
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
        <button onClick={fetchOrders} className="mt-4 px-4 py-2 bg-gold text-neutral-950 rounded-lg font-medium hover:bg-gold-dark transition-colors">Retry</button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-sand rounded-xl overflow-hidden">
      {/* Filters */}
      <form onSubmit={handleSearch} className="p-4 border-b border-sand space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search orders, customers..."
              value={filters.search}
              onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full px-4 py-2 pl-10 border border-sand rounded-lg bg-white text-sm text-black placeholder:text-taupe hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-taupe" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <select
            value={filters.status}
            onChange={e => { setFilters(prev => ({ ...prev, status: e.target.value })); setPagination(prev => ({ ...prev, page: 1 })); }}
            className="px-4 py-2 border border-sand rounded-lg bg-white text-sm text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors w-full sm:w-40"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="succeeded">Succeeded</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input
            type="date"
            value={filters.dateFrom}
            onChange={e => { setFilters(prev => ({ ...prev, dateFrom: e.target.value })); setPagination(prev => ({ ...prev, page: 1 })); }}
            className="px-4 py-2 border border-sand rounded-lg bg-white text-sm text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors w-full sm:w-40"
          />
          <input
            type="date"
            value={filters.dateTo}
            onChange={e => { setFilters(prev => ({ ...prev, dateTo: e.target.value })); setPagination(prev => ({ ...prev, page: 1 })); }}
            className="px-4 py-2 border border-sand rounded-lg bg-white text-sm text-black hover:border-stone focus:border-gold focus:ring-gold focus:outline-none focus:ring-1 transition-colors w-full sm:w-40"
          />
        </div>
      </form>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full" role="grid">
          <thead className="bg-cream border-b border-sand">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Order ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Customer</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-taupe uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-taupe uppercase tracking-wider">Items</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-taupe uppercase tracking-wider">Total</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-taupe uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-taupe uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-taupe">No orders found</td>
              </tr>
            ) : (
              orders.map(order => (
                <tr key={order.id} className="transition-colors hover:bg-gold/10">
                  <td className="px-4 py-4">
                    <Link href={`/admin/orders/${order.id}`} className="font-mono text-sm font-medium text-gold-dark hover:text-gold-dark underline-offset-2 hover:underline">
                      {order.id.slice(0, 8)}...
                    </Link>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-black">{order.customer?.name || 'Guest'}</div>
                    <div className="text-sm text-taupe">{order.customer?.email || 'No email'}</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-charcoal">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-4 text-center font-mono">{order.itemCount}</td>
                  <td className="px-4 py-4 text-right font-medium">{formatCurrency(order.totalCents, order.currency)}</td>
                  <td className="px-4 py-4 text-center">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link href={`/admin/orders/${order.id}`} className="px-3 py-1.5 text-sm font-medium text-gold-dark hover:text-gold-dark hover:bg-gold/15 rounded-lg transition-colors">View</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="p-4 border-t border-sand flex items-center justify-between">
          <div className="text-sm text-taupe">
            Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} orders
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-3 py-1.5 border border-sand text-sm font-medium text-charcoal rounded-lg hover:bg-cream disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>
            <span className="px-3 py-1.5 text-sm font-medium text-charcoal">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="px-3 py-1.5 border border-sand text-sm font-medium text-charcoal rounded-lg hover:bg-cream disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}