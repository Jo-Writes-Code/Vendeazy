import React from 'react';
import { X, Zap } from 'lucide-react';
import Sidebar, { ViewType } from './Sidebar';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  alertCount: number;
  userRole: string;
}

const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen, onClose, currentView, onViewChange, alertCount, userRole,
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        onClick={onClose}
      />
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 lg:hidden">
        <Sidebar
          currentView={currentView}
          onViewChange={(view) => {
            onViewChange(view);
            onClose();
          }}
          collapsed={false}
          onToggle={onClose}
          alertCount={alertCount}
          userRole={userRole}
        />
      </div>
    </>
  );
};

export default MobileSidebar;
