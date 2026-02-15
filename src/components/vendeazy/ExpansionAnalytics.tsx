import React, { useState } from 'react';
import {
  TrendingUp, Target, Award, MapPin, DollarSign, Calendar,
  CheckCircle, XCircle, ArrowRight, BarChart3, Gauge, Zap,
  Building2, GraduationCap,
} from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { machines, expansionData, formatTZS, revenueByMachine } from '@/data/vendingData';

const ExpansionAnalytics: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  const avgROI = expansionData.reduce((s, d) => s + d.roi, 0) / expansionData.length;
  const totalNetMargin = expansionData.reduce((s, d) => s + d.monthlyNetMargin, 0);
  const readyCount = expansionData.filter(d => d.expansionReady).length;

  const radarData = expansionData.map(d => ({
    machine: d.machineId,
    ROI: d.roi,
    Stability: d.stabilityScore,
    Revenue: Math.min(100, (machines.find(m => m.id === d.machineId)?.currentRevenue || 0) / (machines.find(m => m.id === d.machineId)?.revenueTarget || 1) * 100),
    Uptime: machines.find(m => m.id === d.machineId)?.uptime || 0,
  }));

  const comparisonData = expansionData.map(d => {
    const machine = machines.find(m => m.id === d.machineId);
    return {
      name: d.machineId,
      investment: d.totalInvestment,
      returns: d.totalReturn,
      netMargin: d.monthlyNetMargin,
    };
  });

  const futureLocations = [
    { name: 'Mlimani City Mall', type: 'Mall', readiness: 85, estimatedROI: 35, icon: Building2 },
    { name: 'Diamond Plaza', type: 'Mall', readiness: 72, estimatedROI: 28, icon: Building2 },
    { name: 'IST International School', type: 'School', readiness: 60, estimatedROI: 22, icon: GraduationCap },
    { name: 'JNIA Terminal 3', type: 'Airport', readiness: 90, estimatedROI: 45, icon: MapPin },
  ];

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
      <div>
        <h1 className="text-2xl font-bold text-white">Expansion Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">ROI analysis, stability scores, and growth readiness</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Avg ROI</span>
          </div>
          <p className="text-2xl font-bold text-emerald-400">{avgROI.toFixed(1)}%</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-sky-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Total Net Margin</span>
          </div>
          <p className="text-2xl font-bold text-white">{formatTZS(totalNetMargin)}</p>
          <p className="text-[11px] text-gray-500 mt-1">Monthly combined</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">Ready to Duplicate</span>
          </div>
          <p className="text-2xl font-bold text-amber-400">{readyCount}/{expansionData.length}</p>
          <p className="text-[11px] text-gray-500 mt-1">Locations validated</p>
        </div>
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-violet-400" />
            <span className="text-xs text-gray-400 uppercase tracking-wider">2028 Target</span>
          </div>
          <p className="text-2xl font-bold text-violet-400">50+</p>
          <p className="text-[11px] text-gray-500 mt-1">Machines nationwide</p>
        </div>
      </div>

      {/* Machine ROI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {expansionData.map(data => {
          const machine = machines.find(m => m.id === data.machineId);
          return (
            <div
              key={data.machineId}
              className={`bg-[#141d2e] border rounded-xl p-5 transition-all cursor-pointer hover:border-sky-500/30 ${
                selectedLocation === data.machineId ? 'border-sky-500/50 ring-1 ring-sky-500/20' : 'border-white/5'
              }`}
              onClick={() => setSelectedLocation(selectedLocation === data.machineId ? null : data.machineId)}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-white font-bold">{data.machineId}</h3>
                  <p className="text-xs text-gray-400">{machine?.name}</p>
                </div>
                {data.expansionReady ? (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-500/15 text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-500/20">
                    <CheckCircle className="w-3 h-3" />
                    READY
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/15 text-amber-400 rounded-full text-[10px] font-bold border border-amber-500/20">
                    <XCircle className="w-3 h-3" />
                    MATURING
                  </span>
                )}
              </div>

              {/* Stability Score Gauge */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-gray-400">Stability Score</span>
                  <span className={`font-bold ${data.stabilityScore >= 80 ? 'text-emerald-400' : data.stabilityScore >= 60 ? 'text-amber-400' : 'text-red-400'}`}>
                    {data.stabilityScore}/100
                  </span>
                </div>
                <div className="h-3 bg-[#0f1623] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      data.stabilityScore >= 80 ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' :
                      data.stabilityScore >= 60 ? 'bg-gradient-to-r from-amber-600 to-amber-400' :
                      'bg-gradient-to-r from-red-600 to-red-400'
                    }`}
                    style={{ width: `${data.stabilityScore}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#0f1623] rounded-lg p-2.5">
                  <p className="text-gray-500 mb-0.5">ROI</p>
                  <p className="text-emerald-400 font-bold text-lg">{data.roi}%</p>
                </div>
                <div className="bg-[#0f1623] rounded-lg p-2.5">
                  <p className="text-gray-500 mb-0.5">Net Margin</p>
                  <p className="text-white font-bold">{formatTZS(data.monthlyNetMargin)}</p>
                  <p className="text-gray-500 text-[10px]">per month</p>
                </div>
                <div className="bg-[#0f1623] rounded-lg p-2.5">
                  <p className="text-gray-500 mb-0.5">Invested</p>
                  <p className="text-white font-medium">{formatTZS(data.totalInvestment)}</p>
                </div>
                <div className="bg-[#0f1623] rounded-lg p-2.5">
                  <p className="text-gray-500 mb-0.5">Returns</p>
                  <p className="text-emerald-400 font-medium">{formatTZS(data.totalReturn)}</p>
                </div>
              </div>

              {data.expansionReady && (
                <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  <p className="text-emerald-400 text-xs font-medium flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    Location model ready for duplication
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Investment vs Returns */}
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Investment vs Returns</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="investment" name="Investment" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={24} />
              <Bar dataKey="returns" name="Returns" fill="#10b981" radius={[4, 4, 0, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Radar */}
        <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Performance Comparison</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={[
              { metric: 'ROI', 'VEN-AIR-01': radarData[0]?.ROI || 0, 'VEN-AIR-02': radarData[1]?.ROI || 0, 'VEN-SLP-01': radarData[2]?.ROI || 0 },
              { metric: 'Stability', 'VEN-AIR-01': radarData[0]?.Stability || 0, 'VEN-AIR-02': radarData[1]?.Stability || 0, 'VEN-SLP-01': radarData[2]?.Stability || 0 },
              { metric: 'Revenue %', 'VEN-AIR-01': radarData[0]?.Revenue || 0, 'VEN-AIR-02': radarData[1]?.Revenue || 0, 'VEN-SLP-01': radarData[2]?.Revenue || 0 },
              { metric: 'Uptime', 'VEN-AIR-01': radarData[0]?.Uptime || 0, 'VEN-AIR-02': radarData[1]?.Uptime || 0, 'VEN-SLP-01': radarData[2]?.Uptime || 0 },
            ]}>
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 9 }} domain={[0, 100]} />
              <Radar name="VEN-AIR-01" dataKey="VEN-AIR-01" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.15} />
              <Radar name="VEN-AIR-02" dataKey="VEN-AIR-02" stroke="#10b981" fill="#10b981" fillOpacity={0.15} />
              <Radar name="VEN-SLP-01" dataKey="VEN-SLP-01" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-4 mt-2">
            <span className="flex items-center gap-1.5 text-xs text-sky-400"><span className="w-2 h-2 rounded-full bg-sky-400" />VEN-AIR-01</span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-400"><span className="w-2 h-2 rounded-full bg-emerald-400" />VEN-AIR-02</span>
            <span className="flex items-center gap-1.5 text-xs text-amber-400"><span className="w-2 h-2 rounded-full bg-amber-400" />VEN-SLP-01</span>
          </div>
        </div>
      </div>

      {/* Future Locations */}
      <div className="bg-[#141d2e] border border-white/5 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">Expansion Pipeline</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {futureLocations.map(loc => {
            const LocIcon = loc.icon;
            return (
              <div key={loc.name} className="bg-[#0f1623] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/15 flex items-center justify-center">
                    <LocIcon className="w-4 h-4 text-sky-400" />
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium">{loc.name}</p>
                    <p className="text-[10px] text-gray-500 uppercase">{loc.type}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-gray-400">Readiness</span>
                      <span className="text-white font-medium">{loc.readiness}%</span>
                    </div>
                    <div className="h-1.5 bg-[#141d2e] rounded-full overflow-hidden">
                      <div className="h-full bg-sky-500 rounded-full" style={{ width: `${loc.readiness}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-gray-400">Est. ROI</span>
                    <span className="text-emerald-400 font-medium">{loc.estimatedROI}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ExpansionAnalytics;
