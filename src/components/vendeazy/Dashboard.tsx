import React, { useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  Monitor,
  Package,
  Wrench,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Zap,
  Target,
  Activity,
  ShoppingCart,
  CreditCard,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import StatsCard from './StatsCard';
import {
  machines, transactions, alerts, dailyRevenue, weeklyRevenue, monthlyRevenue,
  revenueByMachine, paymentMethodBreakdown, topProducts, formatTZS, inventory,
  getSeverityColor,
} from '@/data/vendingData';

interface DashboardProps {
  onNavigate: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [revenueView, setRevenueView] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const totalDailyRevenue = transactions
    .filter(t => t.timestamp.startsWith('2026-02-15'))
    .reduce((sum, t) => sum + t.sellingPrice, 0);

  const totalWeeklyRevenue = 2233000;
  const totalMonthlyRevenue = 8550000;
  const netProfit = 4275000;

  const topMachine = machines.reduce((a, b) => a.currentRevenue > b.currentRevenue ? a : b);
  const lowMachine = machines.reduce((a, b) => a.currentRevenue < b.currentRevenue ? a : b);

  const lowStockCount = inventory.filter(i => i.quantity <= i.reorderThreshold).length;
  const unreadAlerts = alerts.filter(a => !a.read).length;

  const revenueData = revenueView === 'daily' ? dailyRevenue :
    revenueView === 'weekly' ? weeklyRevenue.map(w => ({ date: w.week, revenue: w.revenue, profit: w.profit })) :
    monthlyRevenue.map(m => ({ date: m.month, revenue: m.revenue, profit: m.profit }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a2332] border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-gray-400 text-xs mb-1">{label}</p>
          {payload.map((p: any, i: number) => (
            <p key={i} className="text-sm font-medium" style={{ color: p.color }}>
              {p.name}: {formatTZS(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Executive Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Sunday, February 15, 2026 — 1:49 PM EAT</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/15 text-emerald-400 rounded-full text-xs font-medium border border-emerald-500/20">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Live
          </span>
          <button
            onClick={() => onNavigate('alerts')}
            className="relative px-3 py-1.5 bg-[#141d2e] text-gray-300 rounded-lg text-xs font-medium border border-white/5 hover:border-white/10 transition-colors"
          >
            <AlertTriangle className="w-4 h-4 inline mr-1.5" />
            {unreadAlerts} Alerts
            {unreadAlerts > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Today's Revenue"
          value={formatTZS(totalDailyRevenue)}
          change={12.5}
          changeLabel="vs yesterday"
          icon={DollarSign}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/15"
        />
        <StatsCard
          title="Weekly Revenue"
          value={formatTZS(totalWeeklyRevenue)}
          change={8.2}
          changeLabel="vs last week"
          icon={TrendingUp}
          iconColor="text-sky-400"
          iconBg="bg-sky-500/15"
        />
        <StatsCard
          title="Monthly Revenue"
          value={formatTZS(totalMonthlyRevenue)}
          change={4.5}
          changeLabel="vs last month"
          icon={Calendar}
          iconColor="text-violet-400"
          iconBg="bg-violet-500/15"
        />
        <StatsCard
          title="Net Profit"
          value={formatTZS(netProfit)}
          change={6.1}
          changeLabel="50% margin"
          icon={Zap}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/15"
        />
      </div>

      {/* Second Row Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Active Machines"
          value={`${machines.filter(m => m.status === 'active').length}/${machines.length}`}
          icon={Monitor}
          iconColor="text-sky-400"
          iconBg="bg-sky-500/15"
          subtitle="All systems operational"
          onClick={() => onNavigate('machines')}
        />
        <StatsCard
          title="Top Machine"
          value={topMachine.id}
          icon={ArrowUpRight}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/15"
          subtitle={formatTZS(topMachine.currentRevenue)}
          onClick={() => onNavigate('machines')}
        />
        <StatsCard
          title="Low Stock Alerts"
          value={String(lowStockCount)}
          icon={Package}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/15"
          subtitle="Items below threshold"
          onClick={() => onNavigate('inventory')}
        />
        <StatsCard
          title="Avg Uptime"
          value={`${(machines.reduce((s, m) => s + m.uptime, 0) / machines.length).toFixed(1)}%`}
          icon={Activity}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/15"
          subtitle="Target: 95%+"
          onClick={() => onNavigate('maintenance')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-[#141d2e] border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Revenue Trend</h3>
            <div className="flex bg-[#0f1623] rounded-lg p-0.5 border border-white/5">
              {(['daily', 'weekly', 'monthly'] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setRevenueView(v)}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    revenueView === v ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0ea5e9" fill="url(#revGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" fill="url(#profGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods */}
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Payment Methods</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={paymentMethodBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                dataKey="value"
                stroke="none"
              >
                {paymentMethodBreakdown.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => [`${value}%`, name]}
                contentStyle={{ backgroundColor: '#1a2332', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#e2e8f0' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {paymentMethodBreakdown.map((pm) => (
              <div key={pm.method} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pm.color }} />
                  <span className="text-xs text-gray-300">{pm.method}</span>
                </div>
                <span className="text-xs font-medium text-white">{pm.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue by Machine */}
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Revenue vs Target</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueByMachine} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={85} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" fill="#0ea5e9" radius={[0, 4, 4, 0]} barSize={16} />
              <Bar dataKey="target" name="Target" fill="#1e293b" radius={[0, 4, 4, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products */}
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Top Products</h3>
            <button onClick={() => onNavigate('inventory')} className="text-xs text-sky-400 hover:text-sky-300 transition-colors">View All</button>
          </div>
          <div className="space-y-3">
            {topProducts.map((product, i) => (
              <div key={product.name} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  i === 0 ? 'bg-amber-500/20 text-amber-400' :
                  i === 1 ? 'bg-gray-400/20 text-gray-300' :
                  i === 2 ? 'bg-orange-500/20 text-orange-400' :
                  'bg-white/5 text-gray-500'
                }`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{product.name}</p>
                  <p className="text-[11px] text-gray-500">{product.units} units</p>
                </div>
                <span className="text-sm font-medium text-emerald-400">{formatTZS(product.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Recent Alerts</h3>
            <button onClick={() => onNavigate('alerts')} className="text-xs text-sky-400 hover:text-sky-300 transition-colors">View All</button>
          </div>
          <div className="space-y-3">
            {alerts.slice(0, 5).map(alert => (
              <div key={alert.id} className={`flex items-start gap-3 p-2.5 rounded-lg border ${getSeverityColor(alert.severity)}`}>
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-relaxed">{alert.message}</p>
                  <p className="text-[10px] opacity-60 mt-1">
                    {new Date(alert.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
