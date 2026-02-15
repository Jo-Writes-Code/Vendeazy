import React, { useState, useMemo } from 'react';
import {
  Search, Package, AlertTriangle, TrendingUp, Clock, Filter,
  ChevronDown, RefreshCw, Star, ArrowDown, ArrowUp,
} from 'lucide-react';
import { inventory, machines, formatTZS } from '@/data/vendingData';
import type { InventoryItem } from '@/data/vendingData';

const InventorySystem: React.FC = () => {
  const [selectedMachine, setSelectedMachine] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'quantity' | 'velocity'>('quantity');
  const [showLowOnly, setShowLowOnly] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set(inventory.map(i => i.product.category));
    return ['all', ...Array.from(cats)];
  }, []);

  const filtered = useMemo(() => {
    let items = [...inventory];

    if (selectedMachine !== 'all') {
      items = items.filter(i => i.machineId === selectedMachine);
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      items = items.filter(i =>
        i.product.name.toLowerCase().includes(term) ||
        i.product.supplier.toLowerCase().includes(term)
      );
    }
    if (categoryFilter !== 'all') {
      items = items.filter(i => i.product.category === categoryFilter);
    }
    if (showLowOnly) {
      items = items.filter(i => i.quantity <= i.reorderThreshold);
    }

    items.sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.product.name.localeCompare(b.product.name);
        case 'quantity': return a.quantity - b.quantity;
        case 'velocity': return b.salesVelocity - a.salesVelocity;
        default: return 0;
      }
    });

    return items;
  }, [selectedMachine, searchTerm, categoryFilter, sortBy, showLowOnly]);

  const totalItems = filtered.reduce((s, i) => s + i.quantity, 0);
  const lowStockItems = filtered.filter(i => i.quantity <= i.reorderThreshold).length;
  const outOfStock = filtered.filter(i => i.quantity === 0).length;
  const bestSeller = filtered.reduce((best, item) =>
    item.salesVelocity > (best?.salesVelocity || 0) ? item : best, filtered[0]);

  const getStockLevel = (item: InventoryItem) => {
    const pct = (item.quantity / item.maxCapacity) * 100;
    if (pct === 0) return { color: 'bg-red-500', text: 'text-red-400', label: 'Out of Stock' };
    if (item.quantity <= item.reorderThreshold) return { color: 'bg-amber-500', text: 'text-amber-400', label: 'Low Stock' };
    if (pct > 70) return { color: 'bg-emerald-500', text: 'text-emerald-400', label: 'Well Stocked' };
    return { color: 'bg-sky-500', text: 'text-sky-400', label: 'Normal' };
  };

  const getDaysUntilEmpty = (item: InventoryItem) => {
    if (item.salesVelocity === 0) return 'N/A';
    const days = Math.floor(item.quantity / item.salesVelocity);
    return `${days}d`;
  };

  const getDaysUntilExpiry = (date: string) => {
    const diff = new Date(date).getTime() - new Date('2026-02-15').getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Inventory Management</h1>
          <p className="text-gray-400 text-sm mt-1">Real-time stock levels across all machines</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors">
          <RefreshCw className="w-4 h-4" />
          Sync Inventory
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-4 h-4 text-sky-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Total Items</span>
          </div>
          <p className="text-2xl font-bold text-white">{totalItems}</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Low Stock</span>
          </div>
          <p className="text-2xl font-bold text-amber-400">{lowStockItems}</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Out of Stock</span>
          </div>
          <p className="text-2xl font-bold text-red-400">{outOfStock}</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Best Seller</span>
          </div>
          <p className="text-sm font-bold text-white truncate">{bestSeller?.product.name || 'N/A'}</p>
          <p className="text-[11px] text-emerald-400">{bestSeller?.salesVelocity || 0} units/day</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search products or suppliers..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50"
          />
        </div>
        <select
          value={selectedMachine}
          onChange={e => setSelectedMachine(e.target.value)}
          className="px-3 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
        >
          <option value="all">All Machines</option>
          {machines.map(m => (
            <option key={m.id} value={m.id}>{m.id} - {m.name}</option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="px-3 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
        >
          {categories.map(c => (
            <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="px-3 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
        >
          <option value="quantity">Sort: Stock Level</option>
          <option value="name">Sort: Name</option>
          <option value="velocity">Sort: Sales Velocity</option>
        </select>
        <button
          onClick={() => setShowLowOnly(!showLowOnly)}
          className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors border ${
            showLowOnly
              ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
              : 'bg-[#141d2e] text-gray-400 border-white/5 hover:text-white'
          }`}
        >
          <AlertTriangle className="w-4 h-4 inline mr-1.5" />
          Low Stock Only
        </button>
      </div>

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((item, idx) => {
          const stock = getStockLevel(item);
          const daysLeft = getDaysUntilEmpty(item);
          const expiryDays = getDaysUntilExpiry(item.product.expiryDate);
          const stockPct = (item.quantity / item.maxCapacity) * 100;

          return (
            <div key={`${item.machineId}-${item.product.id}-${idx}`} className="bg-[#141d2e] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-semibold text-white truncate">{item.product.name}</h3>
                    {item.salesVelocity > 3 && (
                      <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-emerald-500/15 text-emerald-400 rounded text-[9px] font-bold uppercase flex-shrink-0">
                        <TrendingUp className="w-2.5 h-2.5" />
                        Hot
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500">{item.product.supplier}</p>
                </div>
                <span className="text-[10px] font-medium text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded flex-shrink-0">
                  {item.machineId}
                </span>
              </div>

              {/* Stock Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className={stock.text}>{stock.label}</span>
                  <span className="text-gray-400">{item.quantity}/{item.maxCapacity}</span>
                </div>
                <div className="h-2 bg-[#0f1623] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${stock.color}`}
                    style={{ width: `${stockPct}%` }}
                  />
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-[#0f1623] rounded-lg p-2">
                  <p className="text-gray-500">Cost / Sell</p>
                  <p className="text-white font-medium">{formatTZS(item.product.costPrice)} / {formatTZS(item.product.sellingPrice)}</p>
                </div>
                <div className="bg-[#0f1623] rounded-lg p-2">
                  <p className="text-gray-500">Margin</p>
                  <p className="text-emerald-400 font-medium">
                    {((item.product.sellingPrice - item.product.costPrice) / item.product.sellingPrice * 100).toFixed(0)}% ({formatTZS(item.product.sellingPrice - item.product.costPrice)})
                  </p>
                </div>
                <div className="bg-[#0f1623] rounded-lg p-2">
                  <p className="text-gray-500">Velocity</p>
                  <p className="text-white font-medium">{item.salesVelocity} units/day</p>
                </div>
                <div className="bg-[#0f1623] rounded-lg p-2">
                  <p className="text-gray-500">Est. Empty</p>
                  <p className={`font-medium ${daysLeft !== 'N/A' && parseInt(daysLeft) < 3 ? 'text-red-400' : 'text-white'}`}>{daysLeft}</p>
                </div>
              </div>

              {/* Expiry & Reorder */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-gray-500" />
                  <span className={`text-[11px] ${expiryDays < 90 ? 'text-amber-400' : 'text-gray-400'}`}>
                    Expires in {expiryDays}d
                  </span>
                </div>
                {item.quantity <= item.reorderThreshold && (
                  <button className="text-[10px] font-medium text-amber-400 bg-amber-500/10 px-2 py-1 rounded hover:bg-amber-500/20 transition-colors">
                    Reorder Now
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No inventory items match your filters</p>
        </div>
      )}
    </div>
  );
};

export default InventorySystem;
