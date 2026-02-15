import React, { useState } from 'react';
import {
  Wrench, RefreshCw, AlertTriangle, CheckCircle, Clock, Phone,
  User, Calendar, DollarSign, Plus, Filter, Search, ChevronDown,
  Eye, FileText, Camera,
} from 'lucide-react';
import { maintenanceLogs, machines, formatTZS } from '@/data/vendingData';

const typeColors: Record<string, string> = {
  refill: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  service: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
  breakdown: 'bg-red-500/15 text-red-400 border-red-500/30',
  inspection: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
};

const typeIcons: Record<string, React.ElementType> = {
  refill: RefreshCw,
  service: Wrench,
  breakdown: AlertTriangle,
  inspection: Eye,
};

const statusColors: Record<string, string> = {
  completed: 'bg-emerald-500/15 text-emerald-400',
  'in-progress': 'bg-amber-500/15 text-amber-400',
  scheduled: 'bg-sky-500/15 text-sky-400',
};

const MaintenanceTracker: React.FC = () => {
  const [machineFilter, setMachineFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLog, setNewLog] = useState({
    machineId: 'VEN-AIR-01',
    type: 'refill',
    description: '',
    technicianName: '',
    technicianPhone: '',
  });

  const filtered = maintenanceLogs.filter(log => {
    if (machineFilter !== 'all' && log.machineId !== machineFilter) return false;
    if (typeFilter !== 'all' && log.type !== typeFilter) return false;
    return true;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalDowntime = maintenanceLogs.reduce((s, l) => s + l.downtimeHours, 0);
  const totalRepairCost = maintenanceLogs.reduce((s, l) => s + l.repairCost, 0);
  const avgUptime = machines.reduce((s, m) => s + m.uptime, 0) / machines.length;
  const openIssues = maintenanceLogs.filter(l => l.status === 'in-progress').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowAddForm(false);
    setNewLog({ machineId: 'VEN-AIR-01', type: 'refill', description: '', technicianName: '', technicianPhone: '' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Maintenance Tracker</h1>
          <p className="text-gray-400 text-sm mt-1">Track service, refills, and breakdowns</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Log Maintenance
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Avg Uptime</span>
          </div>
          <p className={`text-2xl font-bold ${avgUptime >= 95 ? 'text-emerald-400' : 'text-amber-400'}`}>{avgUptime.toFixed(1)}%</p>
          <p className="text-[11px] text-gray-500 mt-1">Target: 95%+</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Total Downtime</span>
          </div>
          <p className="text-2xl font-bold text-white">{totalDowntime}h</p>
          <p className="text-[11px] text-gray-500 mt-1">This month</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-red-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Repair Costs</span>
          </div>
          <p className="text-2xl font-bold text-white">{formatTZS(totalRepairCost)}</p>
          <p className="text-[11px] text-gray-500 mt-1">This month</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Open Issues</span>
          </div>
          <p className="text-2xl font-bold text-amber-400">{openIssues}</p>
          <p className="text-[11px] text-gray-500 mt-1">Requires attention</p>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-[#141d2e] border border-sky-500/20 rounded-xl p-5 space-y-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <FileText className="w-4 h-4 text-sky-400" />
            New Maintenance Log
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Machine</label>
              <select
                value={newLog.machineId}
                onChange={e => setNewLog({ ...newLog, machineId: e.target.value })}
                className="w-full px-3 py-2 bg-[#0f1623] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50"
              >
                {machines.map(m => <option key={m.id} value={m.id}>{m.id}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Type</label>
              <select
                value={newLog.type}
                onChange={e => setNewLog({ ...newLog, type: e.target.value })}
                className="w-full px-3 py-2 bg-[#0f1623] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50"
              >
                <option value="refill">Refill</option>
                <option value="service">Service</option>
                <option value="breakdown">Breakdown</option>
                <option value="inspection">Inspection</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Technician</label>
              <input
                type="text"
                value={newLog.technicianName}
                onChange={e => setNewLog({ ...newLog, technicianName: e.target.value })}
                placeholder="Technician name"
                className="w-full px-3 py-2 bg-[#0f1623] border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Description</label>
            <textarea
              value={newLog.description}
              onChange={e => setNewLog({ ...newLog, description: e.target.value })}
              placeholder="Describe the maintenance activity..."
              rows={3}
              className="w-full px-3 py-2 bg-[#0f1623] border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors">
              Save Log
            </button>
            <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg text-sm font-medium transition-colors">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={machineFilter}
          onChange={e => setMachineFilter(e.target.value)}
          className="px-3 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500/50 appearance-none cursor-pointer"
        >
          <option value="all">All Machines</option>
          {machines.map(m => <option key={m.id} value={m.id}>{m.id}</option>)}
        </select>
        <div className="flex bg-[#141d2e] rounded-lg p-0.5 border border-white/5">
          {['all', 'refill', 'service', 'breakdown', 'inspection'].map(t => (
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
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {filtered.map((log, idx) => {
          const TypeIcon = typeIcons[log.type] || Wrench;
          return (
            <div key={log.id} className="relative flex gap-4">
              {/* Timeline line */}
              {idx < filtered.length - 1 && (
                <div className="absolute left-5 top-12 bottom-0 w-px bg-white/5" />
              )}

              {/* Icon */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border ${typeColors[log.type]}`}>
                <TypeIcon className="w-4 h-4" />
              </div>

              {/* Content */}
              <div className="flex-1 bg-[#141d2e] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${typeColors[log.type]}`}>
                      {log.type}
                    </span>
                    <span className="text-xs font-medium text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
                      {log.machineId}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${statusColors[log.status]}`}>
                      {log.status}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {' '}
                    {new Date(log.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <p className="text-sm text-gray-300 mb-3">{log.description}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    {log.technicianName}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" />
                    {log.technicianPhone}
                  </span>
                  {log.downtimeHours > 0 && (
                    <span className="flex items-center gap-1.5 text-amber-400">
                      <Clock className="w-3.5 h-3.5" />
                      {log.downtimeHours}h downtime
                    </span>
                  )}
                  {log.repairCost > 0 && (
                    <span className="flex items-center gap-1.5 text-red-400">
                      <DollarSign className="w-3.5 h-3.5" />
                      {formatTZS(log.repairCost)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Wrench className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No maintenance logs match your filters</p>
        </div>
      )}
    </div>
  );
};

export default MaintenanceTracker;
