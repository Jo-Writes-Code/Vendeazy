import React, { useState, useCallback, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar, { ViewType } from './vendeazy/Sidebar';
import TopBar from './vendeazy/TopBar';
import MobileSidebar from './vendeazy/MobileSidebar';
import Dashboard from './vendeazy/Dashboard';
import MachineGrid from './vendeazy/MachineGrid';
import TransactionTable from './vendeazy/TransactionTable';
import InventorySystem from './vendeazy/InventorySystem';
import MaintenanceTracker from './vendeazy/MaintenanceTracker';
import ExpansionAnalytics from './vendeazy/ExpansionAnalytics';
import AlertPanel from './vendeazy/AlertPanel';
import SettingsPanel from './vendeazy/SettingsPanel';
import LoginPage from './vendeazy/LoginPage';
import { alerts } from '@/data/vendingData';
import { Loader2, Zap } from 'lucide-react';

// Map roles to their default landing view
const roleDefaultView: Record<string, ViewType> = {
  founder: 'dashboard',
  operations: 'dashboard',
  refill: 'inventory',
  technician: 'maintenance',
};

// Map roles to allowed views
const roleAllowedViews: Record<string, ViewType[]> = {
  founder: ['dashboard', 'machines', 'transactions', 'inventory', 'maintenance', 'analytics', 'alerts', 'settings'],
  operations: ['dashboard', 'machines', 'transactions', 'inventory', 'maintenance', 'analytics', 'alerts'],
  refill: ['inventory', 'machines'],
  technician: ['maintenance', 'machines'],
};

const AppLayout: React.FC = () => {
  const { sidebarOpen, toggleSidebar } = useAppContext();
  const isMobile = useIsMobile();
  const { user, profile, loading } = useAuth();

  const userRole = profile?.role || 'founder';
  const defaultView = roleDefaultView[userRole] || 'dashboard';

  const [currentView, setCurrentView] = useState<ViewType>(defaultView);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const unreadAlerts = alerts.filter(a => !a.read).length;

  // Reset view to role-appropriate default when profile changes
  useEffect(() => {
    if (profile) {
      const allowed = roleAllowedViews[profile.role] || [];
      if (!allowed.includes(currentView)) {
        setCurrentView(roleDefaultView[profile.role] || 'dashboard');
      }
    }
  }, [profile?.role]);

  const handleNavigate = useCallback((view: string) => {
    const allowed = roleAllowedViews[userRole] || [];
    if (allowed.includes(view as ViewType)) {
      setCurrentView(view as ViewType);
    }
  }, [userRole]);

  const handleViewChange = useCallback((view: ViewType) => {
    setCurrentView(view);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/25 animate-pulse">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 text-sky-400 animate-spin" />
            <span className="text-sm text-gray-400">Loading Vendeazy...</span>
          </div>
        </div>
      </div>
    );
  }

  // Not authenticated - show login page
  if (!user || !profile) {
    return <LoginPage />;
  }

  const renderView = () => {
    // Check if user has access to the current view
    const allowed = roleAllowedViews[userRole] || [];
    const viewToRender = allowed.includes(currentView) ? currentView : defaultView;

    switch (viewToRender) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'machines':
        return <MachineGrid />;
      case 'transactions':
        return <TransactionTable />;
      case 'inventory':
        return <InventorySystem />;
      case 'maintenance':
        return <MaintenanceTracker />;
      case 'analytics':
        return <ExpansionAnalytics />;
      case 'alerts':
        return <AlertPanel />;
      case 'settings':
        return <SettingsPanel />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar
          currentView={currentView}
          onViewChange={handleViewChange}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          alertCount={unreadAlerts}
          userRole={userRole}
        />
      </div>

      {/* Mobile Sidebar */}
      <MobileSidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        currentView={currentView}
        onViewChange={handleViewChange}
        alertCount={unreadAlerts}
        userRole={userRole}
      />

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[260px]'}`}>
        <TopBar
          onMenuToggle={() => setMobileSidebarOpen(true)}
          onNavigate={handleNavigate}
          currentView={currentView}
        />
        <main className="p-4 lg:p-6 max-w-[1600px]">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
