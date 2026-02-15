import React from 'react';
import {
  LayoutDashboard,
  Monitor,
  Receipt,
  Package,
  Wrench,
  TrendingUp,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  Shield,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';


export type ViewType = 'dashboard' | 'machines' | 'transactions' | 'inventory' | 'maintenance' | 'analytics' | 'alerts' | 'settings';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  collapsed: boolean;
  onToggle: () => void;
  alertCount: number;
  userRole: string;
}

const navItems: { id: ViewType; label: string; icon: React.ElementType; roles: string[] }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['founder', 'operations'] },
  { id: 'machines', label: 'Machines', icon: Monitor, roles: ['founder', 'operations', 'technician'] },
  { id: 'transactions', label: 'Transactions', icon: Receipt, roles: ['founder', 'operations'] },
  { id: 'inventory', label: 'Inventory', icon: Package, roles: ['founder', 'operations', 'refill'] },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench, roles: ['founder', 'operations', 'technician'] },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp, roles: ['founder', 'operations'] },
  { id: 'alerts', label: 'Alerts', icon: Bell, roles: ['founder', 'operations'] },
  { id: 'settings', label: 'Settings', icon: Settings, roles: ['founder'] },
];

const roleColors: Record<string, string> = {
  founder: 'from-violet-500 to-purple-600',
  operations: 'from-sky-500 to-blue-600',
  refill: 'from-emerald-500 to-teal-600',
  technician: 'from-amber-500 to-orange-600',
};

const roleLabels: Record<string, string> = {
  founder: 'Founder',
  operations: 'Operations Mgr',
  refill: 'Refill Staff',
  technician: 'Technician',
};

const roleAccessLabels: Record<string, string> = {
  founder: 'Full Access',
  operations: 'Analytics & Ops',
  refill: 'Inventory Only',
  technician: 'Maintenance Only',
};

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, collapsed, onToggle, alertCount, userRole }) => {
  const { profile, signOut } = useAuth();
  const filteredItems = navItems.filter(item => item.roles.includes(userRole));

  const displayName = profile?.full_name || roleLabels[userRole] || 'User';
  const displayInitial = displayName.charAt(0).toUpperCase();
  const gradientClass = roleColors[userRole] || 'from-sky-500 to-blue-600';

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out flex flex-col
        ${collapsed ? 'w-[72px]' : 'w-[260px]'}
        bg-[#0f1623] border-r border-white/5`}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-white/5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-white font-bold text-lg leading-tight tracking-tight">Vendeazy</h1>
              <p className="text-[10px] text-sky-400/80 font-medium uppercase tracking-wider">Smart Vending</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {filteredItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative
                ${isActive
                  ? 'bg-sky-500/15 text-sky-400'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              title={collapsed ? item.label : undefined}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-sky-400 rounded-r-full" />
              )}
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-sky-400' : 'group-hover:text-white'}`} />
              {!collapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
              {item.id === 'alerts' && alertCount > 0 && (
                <span className={`${collapsed ? 'absolute -top-1 -right-1' : 'ml-auto'} bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1`}>
                  {alertCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User & Role */}
      <div className="border-t border-white/5 p-3 space-y-2">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center flex-shrink-0`}>
              <span className="text-white text-xs font-bold">{displayInitial}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-white font-medium truncate">{displayName}</p>
              <p className="text-[11px] text-gray-500">{roleAccessLabels[userRole] || userRole}</p>
            </div>
          </div>
        )}

        {/* Sign Out Button */}
        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          title={collapsed ? 'Sign Out' : undefined}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span className="text-xs">Sign Out</span>}
        </button>

        {/* Collapse Toggle */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
