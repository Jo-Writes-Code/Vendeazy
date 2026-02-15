import React, { useState } from 'react';
import {
  Search, Bell, User, ChevronDown, Menu, X,
  Settings, LogOut, HelpCircle, Shield,
} from 'lucide-react';
import { alerts } from '@/data/vendingData';
import { useAuth } from '@/contexts/AuthContext';

interface TopBarProps {
  onMenuToggle: () => void;
  onNavigate: (view: string) => void;
  currentView: string;
}

const viewLabels: Record<string, string> = {
  dashboard: 'Executive Dashboard',
  machines: 'Machine Management',
  transactions: 'Transaction Stream',
  inventory: 'Inventory Management',
  maintenance: 'Maintenance Tracker',
  analytics: 'Expansion Analytics',
  alerts: 'Alert Center',
  settings: 'Settings',
};

const roleColors: Record<string, string> = {
  founder: 'from-violet-500 to-purple-600',
  operations: 'from-sky-500 to-blue-600',
  refill: 'from-emerald-500 to-teal-600',
  technician: 'from-amber-500 to-orange-600',
};

const roleLabels: Record<string, string> = {
  founder: 'Founder',
  operations: 'Operations Manager',
  refill: 'Refill Staff',
  technician: 'Technician',
};

const TopBar: React.FC<TopBarProps> = ({ onMenuToggle, onNavigate, currentView }) => {
  const { profile, signOut } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadAlerts = alerts.filter(a => !a.read).length;

  const displayName = profile?.full_name || 'User';
  const displayInitial = displayName.charAt(0).toUpperCase();
  const userRole = profile?.role || 'founder';
  const gradientClass = roleColors[userRole] || 'from-sky-500 to-blue-600';

  const searchResults = searchTerm.length > 1 ? [
    { label: 'VEN-AIR-01 - Airport Old Terminal', view: 'machines' },
    { label: 'VEN-AIR-02 - Airport New Terminal', view: 'machines' },
    { label: 'VEN-SLP-01 - The Slipway', view: 'machines' },
    { label: 'Coca-Cola 500ml', view: 'inventory' },
    { label: 'Red Bull 250ml', view: 'inventory' },
    { label: 'Transaction History', view: 'transactions' },
    { label: 'Maintenance Logs', view: 'maintenance' },
  ].filter(r => r.label.toLowerCase().includes(searchTerm.toLowerCase())) : [];

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    await signOut();
  };

  return (
    <header className="h-16 bg-[#0f1623]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button onClick={onMenuToggle} className="lg:hidden p-2 text-gray-400 hover:text-white transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:block">
          <h2 className="text-white font-semibold text-sm">{viewLabels[currentView] || 'Dashboard'}</h2>
        </div>
      </div>

      {/* Center - Search */}
      <div className="relative flex-1 max-w-md mx-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search machines, products, transactions..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          onFocus={() => setSearchOpen(true)}
          onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
          className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/5 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-colors"
        />
        {searchOpen && searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-[#141d2e] border border-white/10 rounded-lg shadow-xl overflow-hidden z-50">
            {searchResults.map((result, i) => (
              <button
                key={i}
                onMouseDown={() => {
                  onNavigate(result.view);
                  setSearchTerm('');
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors text-left"
              >
                <Search className="w-3.5 h-3.5 text-gray-500" />
                {result.label}
                <span className="ml-auto text-[10px] text-gray-500 uppercase">{result.view}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(!notifOpen); setUserMenuOpen(false); }}
            className="relative p-2 text-gray-400 hover:text-white transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadAlerts > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadAlerts}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-full mt-1 w-80 bg-[#141d2e] border border-white/10 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-3 border-b border-white/5 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Notifications</span>
                <button onClick={() => { onNavigate('alerts'); setNotifOpen(false); }} className="text-xs text-sky-400 hover:text-sky-300">View All</button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {alerts.slice(0, 4).map(alert => (
                  <div key={alert.id} className={`px-3 py-2.5 border-b border-white/5 hover:bg-white/[0.02] ${!alert.read ? 'bg-white/[0.02]' : ''}`}>
                    <p className="text-xs text-gray-300 leading-relaxed">{alert.message}</p>
                    <p className="text-[10px] text-gray-500 mt-1">
                      {new Date(alert.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => { setUserMenuOpen(!userMenuOpen); setNotifOpen(false); }}
            className="flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
          >
            <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center`}>
              <span className="text-white text-xs font-bold">{displayInitial}</span>
            </div>
            <span className="text-sm text-gray-300 hidden sm:block max-w-[120px] truncate">{displayName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
          </button>
          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-56 bg-[#141d2e] border border-white/10 rounded-xl shadow-xl z-50 overflow-hidden">
              {/* User Info Header */}
              <div className="px-4 py-3 border-b border-white/5">
                <p className="text-sm text-white font-medium truncate">{displayName}</p>
                <p className="text-[11px] text-gray-500 truncate">{profile?.email}</p>
                <span className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-gradient-to-r ${gradientClass} text-white`}>
                  <Shield className="w-3 h-3" />
                  {roleLabels[userRole]}
                </span>
              </div>
              <div className="py-1">
                {[
                  { icon: User, label: 'Profile', action: () => setUserMenuOpen(false) },
                  { icon: Settings, label: 'Settings', action: () => { onNavigate('settings'); setUserMenuOpen(false); } },
                  { icon: HelpCircle, label: 'Help & Support', action: () => setUserMenuOpen(false) },
                ].map(item => (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                  >
                    <item.icon className="w-4 h-4 text-gray-500" />
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="border-t border-white/5 py-1">
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
