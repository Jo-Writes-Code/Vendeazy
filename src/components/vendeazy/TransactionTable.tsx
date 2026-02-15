import React, { useState, useMemo } from 'react';
import {
  Search, Filter, Download, Banknote, CreditCard, Smartphone,
  Phone, Wallet, ArrowUpDown, ChevronLeft, ChevronRight, Calendar,
} from 'lucide-react';
import { transactions, machines, formatTZS, getPaymentLabel } from '@/data/vendingData';
import type { Transaction } from '@/data/vendingData';

const paymentIcons: Record<string, React.ElementType> = {
  cash: Banknote,
  card: CreditCard,
  mpesa: Smartphone,
  airtel: Phone,
  tigopesa: Wallet,
};

const paymentColors: Record<string, string> = {
  cash: 'text-sky-400 bg-sky-500/15',
  card: 'text-violet-400 bg-violet-500/15',
  mpesa: 'text-emerald-400 bg-emerald-500/15',
  airtel: 'text-amber-400 bg-amber-500/15',
  tigopesa: 'text-red-400 bg-red-500/15',
};

const TransactionTable: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [machineFilter, setMachineFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [sortField, setSortField] = useState<keyof Transaction>('timestamp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const perPage = 15;

  const filtered = useMemo(() => {
    let result = [...transactions];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(t =>
        t.id.toLowerCase().includes(term) ||
        t.product.toLowerCase().includes(term) ||
        t.machineId.toLowerCase().includes(term)
      );
    }
    if (machineFilter !== 'all') {
      result = result.filter(t => t.machineId === machineFilter);
    }
    if (paymentFilter !== 'all') {
      result = result.filter(t => t.paymentMethod === paymentFilter);
    }

    result.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortDir === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

    return result;
  }, [searchTerm, machineFilter, paymentFilter, sortField, sortDir]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const totalRevenue = filtered.reduce((s, t) => s + t.sellingPrice, 0);
  const totalProfit = filtered.reduce((s, t) => s + t.profit, 0);

  const handleSort = (field: keyof Transaction) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Machine', 'Product', 'Date/Time', 'Payment', 'Selling Price', 'Cost Price', 'Profit'];
    const rows = filtered.map(t => [
      t.id, t.machineId, t.product,
      new Date(t.timestamp).toLocaleString(),
      getPaymentLabel(t.paymentMethod),
      t.sellingPrice, t.costPrice, t.profit,
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vendeazy-transactions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Transaction Stream</h1>
          <p className="text-gray-400 text-sm mt-1">{filtered.length} transactions recorded</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 rounded-lg text-sm font-medium transition-colors border border-emerald-500/20"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Total Revenue</p>
          <p className="text-xl font-bold text-white mt-1">{formatTZS(totalRevenue)}</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Total Profit</p>
          <p className="text-xl font-bold text-emerald-400 mt-1">{formatTZS(totalProfit)}</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Avg Profit Margin</p>
          <p className="text-xl font-bold text-sky-400 mt-1">{totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0}%</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by ID, product, or machine..."
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50"
          />
        </div>
        <select
          value={machineFilter}
          onChange={e => { setMachineFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
        >
          <option value="all">All Machines</option>
          {machines.map(m => (
            <option key={m.id} value={m.id}>{m.id}</option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={e => { setPaymentFilter(e.target.value); setPage(1); }}
          className="px-3 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
        >
          <option value="all">All Payments</option>
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="mpesa">M-Pesa</option>
          <option value="airtel">Airtel Money</option>
          <option value="tigopesa">Tigo Pesa</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#141d2e] border border-white/5 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                {[
                  { key: 'id', label: 'Transaction ID' },
                  { key: 'machineId', label: 'Machine' },
                  { key: 'product', label: 'Product' },
                  { key: 'timestamp', label: 'Date/Time' },
                  { key: 'paymentMethod', label: 'Payment' },
                  { key: 'sellingPrice', label: 'Price' },
                  { key: 'costPrice', label: 'Cost' },
                  { key: 'profit', label: 'Profit' },
                ].map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key as keyof Transaction)}
                    className="px-4 py-3 text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-1">
                      {col.label}
                      <ArrowUpDown className="w-3 h-3" />
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginated.map(txn => {
                const PayIcon = paymentIcons[txn.paymentMethod] || Banknote;
                return (
                  <tr key={txn.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 text-xs text-gray-300 font-mono">{txn.id}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">{txn.machineId}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-white">{txn.product}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {new Date(txn.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
                      {new Date(txn.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium ${paymentColors[txn.paymentMethod]}`}>
                        <PayIcon className="w-3 h-3" />
                        {getPaymentLabel(txn.paymentMethod)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-white font-medium">{formatTZS(txn.sellingPrice)}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">{formatTZS(txn.costPrice)}</td>
                    <td className="px-4 py-3 text-xs text-emerald-400 font-medium">{formatTZS(txn.profit)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
          <p className="text-xs text-gray-500">
            Showing {(page - 1) * perPage + 1}-{Math.min(page * perPage, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                    page === pageNum ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionTable;
