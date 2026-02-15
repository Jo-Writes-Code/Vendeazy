import React, { useState } from 'react';
import {
  Bell, AlertTriangle, Package, Wrench, DollarSign, Shield,
  CheckCircle, X, Filter, Search, Clock, Eye, EyeOff,
} from 'lucide-react';
import { alerts as initialAlerts, getSeverityColor, machines } from '@/data/vendingData';
import type { Alert } from '@/data/vendingData';

const typeIcons: Record<string, React.ElementType> = {
  stock: Package,
  maintenance: Wrench,
  revenue: DollarSign,
  security: Shield,
};

const typeLabels: Record<string, string> = {
  stock: 'Stock Alert',
  maintenance: 'Maintenance',
  revenue: 'Revenue',
  security: 'Security',
};

const AlertPanel: React.FC = () => {
  const [alertList, setAlertList] = useState<Alert[]>(initialAlerts);
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [showReadOnly, setShowReadOnly] = useState(false);

  const filtered = alertList.filter(a => {
    if (typeFilter !== 'all' && a.type !== typeFilter) return false;
    if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
    if (showReadOnly && a.read) return false;
    return true;
  });

  const markAsRead = (id: string) => {
    setAlertList(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  };

  const markAllRead = () => {
    setAlertList(prev => prev.map(a => ({ ...a, read: true })));
  };

  const dismissAlert = (id: string) => {
    setAlertList(prev => prev.filter(a => a.id !== id));
  };

  const unreadCount = alertList.filter(a => !a.read).length;
  const criticalCount = alertList.filter(a => a.severity === 'critical' && !a.read).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Alert Center</h1>
          <p className="text-gray-400 text-sm mt-1">
            {unreadCount} unread alerts
            {criticalCount > 0 && <span className="text-red-400 ml-1">({criticalCount} critical)</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowReadOnly(!showReadOnly)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors border ${
              showReadOnly
                ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                : 'bg-[#141d2e] text-gray-400 border-white/5 hover:text-white'
            }`}
          >
            {showReadOnly ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showReadOnly ? 'Unread Only' : 'Show All'}
          </button>
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 rounded-lg text-xs font-medium transition-colors border border-emerald-500/20"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            Mark All Read
          </button>
        </div>
      </div>

      {/* Severity Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#141d2e] border border-red-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Critical</span>
          </div>
          <p className="text-2xl font-bold text-red-400">{alertList.filter(a => a.severity === 'critical').length}</p>
        </div>
        <div className="bg-[#141d2e] border border-amber-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Warning</span>
          </div>
          <p className="text-2xl font-bold text-amber-400">{alertList.filter(a => a.severity === 'warning').length}</p>
        </div>
        <div className="bg-[#141d2e] border border-sky-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-sky-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Info</span>
          </div>
          <p className="text-2xl font-bold text-sky-400">{alertList.filter(a => a.severity === 'info').length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex bg-[#141d2e] rounded-lg p-0.5 border border-white/5">
          {['all', 'stock', 'maintenance', 'revenue', 'security'].map(t => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors capitalize ${
                typeFilter === t ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex bg-[#141d2e] rounded-lg p-0.5 border border-white/5">
          {['all', 'critical', 'warning', 'info'].map(s => (
            <button
              key={s}
              onClick={() => setSeverityFilter(s)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors capitalize ${
                severityFilter === s ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {filtered.map(alert => {
          const TypeIcon = typeIcons[alert.type] || Bell;
          return (
            <div
              key={alert.id}
              className={`bg-[#141d2e] border rounded-xl p-4 transition-all hover:border-white/10 ${
                !alert.read ? 'border-white/10' : 'border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getSeverityColor(alert.severity)}`}>
                  <TypeIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                    <span className="text-[11px] text-gray-500 uppercase tracking-wider">{typeLabels[alert.type]}</span>
                    <span className="text-xs font-medium text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">{alert.machineId}</span>
                    {!alert.read && (
                      <span className="w-2 h-2 bg-sky-400 rounded-full" />
                    )}
                  </div>
                  <p className="text-sm text-white mb-1">{alert.message}</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {new Date(alert.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
                    {new Date(alert.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {!alert.read && (
                    <button
                      onClick={() => markAsRead(alert.id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                      title="Mark as read"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => dismissAlert(alert.id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Dismiss"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle className="w-12 h-12 text-emerald-500/30 mx-auto mb-3" />
          <p className="text-gray-400">No alerts to display</p>
          <p className="text-gray-500 text-sm mt-1">All caught up!</p>
        </div>
      )}
    </div>
  );
};

export default AlertPanel;
