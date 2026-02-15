import React, { useState } from 'react';
import {
  MapPin, Calendar, DollarSign, Target, Activity, Clock,
  ChevronRight, Search, Filter, Plus, Settings, Wifi,
  Thermometer, Battery, X,
} from 'lucide-react';
import { machines, formatTZS, getStatusBg } from '@/data/vendingData';

const MachineGrid: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedMachine, setSelectedMachine] = useState<string | null>(null);

  const filtered = machines.filter(m => {
    const matchesSearch = m.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const selected = selectedMachine ? machines.find(m => m.id === selectedMachine) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Machine Management</h1>
          <p className="text-gray-400 text-sm mt-1">{machines.length} machines across {new Set(machines.map(m => m.location)).size} locations</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" />
          Add Machine
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search machines by ID, name, or location..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#141d2e] border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-colors"
          />
        </div>
        <div className="flex bg-[#141d2e] rounded-lg p-0.5 border border-white/5">
          {['all', 'active', 'maintenance', 'offline'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors capitalize ${
                statusFilter === s ? 'bg-sky-500/20 text-sky-400' : 'text-gray-400 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Machine Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(machine => {
          const revenuePercent = Math.min(100, (machine.currentRevenue / machine.revenueTarget) * 100);
          const isOverTarget = machine.currentRevenue >= machine.revenueTarget;

          return (
            <div
              key={machine.id}
              onClick={() => setSelectedMachine(machine.id === selectedMachine ? null : machine.id)}
              className={`bg-[#141d2e] border rounded-xl overflow-hidden cursor-pointer transition-all duration-200 hover:border-sky-500/30 ${
                selectedMachine === machine.id ? 'border-sky-500/50 ring-1 ring-sky-500/20' : 'border-white/5'
              }`}
            >
              {/* Machine Image */}
              <div className="relative h-40 overflow-hidden">
                <img src={machine.image} alt={machine.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141d2e] via-transparent to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusBg(machine.status)}`}>
                    {machine.status}
                  </span>
                </div>
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <span className="flex items-center gap-1 px-2 py-1 bg-black/50 backdrop-blur-sm rounded-full text-[10px] text-white font-medium">
                    <Wifi className="w-3 h-3 text-emerald-400" />
                    Online
                  </span>
                </div>
                <div className="absolute bottom-3 left-3">
                  <p className="text-white font-bold text-lg">{machine.id}</p>
                  <p className="text-gray-300 text-xs">{machine.name}</p>
                </div>
              </div>

              {/* Machine Details */}
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2 text-gray-400 text-xs">
                  <MapPin className="w-3.5 h-3.5" />
                  <span className="truncate">{machine.sublocation}</span>
                </div>

                {/* Revenue Progress */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-gray-400">Revenue vs Target</span>
                    <span className={`font-medium ${isOverTarget ? 'text-emerald-400' : 'text-sky-400'}`}>
                      {revenuePercent.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 bg-[#0f1623] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOverTarget ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-sky-600 to-sky-400'
                      }`}
                      style={{ width: `${Math.min(100, revenuePercent)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-500 mt-1">
                    <span>{formatTZS(machine.currentRevenue)}</span>
                    <span>Target: {formatTZS(machine.revenueTarget)}</span>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
                  <div className="text-center">
                    <p className="text-white text-sm font-bold">{machine.uptime}%</p>
                    <p className="text-gray-500 text-[10px]">Uptime</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white text-sm font-bold">{machine.totalTransactions.toLocaleString()}</p>
                    <p className="text-gray-500 text-[10px]">Transactions</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white text-sm font-bold">{formatTZS(machine.monthlyRent + machine.electricityCost)}</p>
                    <p className="text-gray-500 text-[10px]">Monthly Cost</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Machine Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedMachine(null)}>
          <div className="bg-[#141d2e] border border-white/10 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="relative h-48 overflow-hidden rounded-t-2xl">
              <img src={selected.image} alt={selected.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141d2e] to-transparent" />
              <button onClick={() => setSelectedMachine(null)} className="absolute top-4 right-4 w-8 h-8 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors">
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-6">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusBg(selected.status)}`}>
                  {selected.status}
                </span>
                <h2 className="text-white text-2xl font-bold mt-2">{selected.id}</h2>
                <p className="text-gray-300 text-sm">{selected.name}</p>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <InfoRow icon={MapPin} label="Location" value={selected.sublocation} />
                <InfoRow icon={Calendar} label="Installed" value={new Date(selected.installDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
                <InfoRow icon={DollarSign} label="Monthly Rent" value={formatTZS(selected.monthlyRent)} />
                <InfoRow icon={Thermometer} label="Electricity" value={formatTZS(selected.electricityCost)} />
                <InfoRow icon={Target} label="Revenue Target" value={formatTZS(selected.revenueTarget)} />
                <InfoRow icon={DollarSign} label="Current Revenue" value={formatTZS(selected.currentRevenue)} />
                <InfoRow icon={Activity} label="Uptime" value={`${selected.uptime}%`} />
                <InfoRow icon={Clock} label="Last Refill" value={new Date(selected.lastRefill).toLocaleDateString()} />
              </div>
              <div className="flex gap-3 pt-4 border-t border-white/5">
                <button className="flex-1 px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors">
                  View Inventory
                </button>
                <button className="flex-1 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors border border-white/10">
                  Maintenance Log
                </button>
                <button className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors border border-white/10">
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoRow: React.FC<{ icon: React.ElementType; label: string; value: string }> = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 p-3 bg-[#0f1623] rounded-lg">
    <Icon className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
    <div>
      <p className="text-[11px] text-gray-500 uppercase tracking-wider">{label}</p>
      <p className="text-sm text-white font-medium mt-0.5">{value}</p>
    </div>
  </div>
);

export default MachineGrid;
