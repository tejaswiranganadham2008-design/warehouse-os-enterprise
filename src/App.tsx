import React, { useEffect } from 'react';
import { clsx } from 'clsx';
import { WarehouseProvider, useWarehouse, NavigationTab } from './context/WarehouseContext';
import { Header } from './components/common/Header';
import { Navigation } from './components/common/Navigation';
import { LiveAlertFeed } from './components/common/LiveAlertFeed';

import { CommandCenter } from './components/dashboard/CommandCenter';
import { CrisisCenter } from './components/crisis/CrisisCenter';
import { WhatIfSimulator } from './components/simulator/WhatIfSimulator';
import { ProfitMonitor } from './components/financial/ProfitMonitor';
import { WarehouseFloorMap } from './components/map/WarehouseFloorMap';
import { InventoryLedger } from './components/inventory/InventoryLedger';
import { OrderManagement } from './components/orders/OrderManagement';
import { ExceptionHub } from './components/exceptions/ExceptionHub';
import { AuditLogViewer } from './components/audit/AuditLogViewer';

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, highContrastMode } = useWarehouse();

  // Global Keyboard Shortcuts (1-9 for tabs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input/textarea
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      const keyMap: Record<string, NavigationTab> = {
        '1': 'command-center',
        '2': 'crisis-center',
        '3': 'what-if-simulator',
        '4': 'profit-monitor',
        '5': 'floor-map',
        '6': 'inventory',
        '7': 'orders',
        '8': 'exceptions',
        '9': 'audit-logs',
      };

      if (keyMap[e.key]) {
        setActiveTab(keyMap[e.key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveTab]);

  return (
    <div className={clsx('min-h-screen flex flex-col bg-[#0a0d14]', highContrastMode && 'high-contrast')}>
      
      {/* 1. Landmark Header */}
      <Header />

      {/* 2. Landmark Primary Navigation */}
      <Navigation />

      {/* 3. Live System Telemetry Alert Region */}
      <LiveAlertFeed />

      {/* 4. Semantic Main Content Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 focus:outline-none">
        {activeTab === 'command-center' && <CommandCenter />}
        {activeTab === 'crisis-center' && <CrisisCenter />}
        {activeTab === 'what-if-simulator' && <WhatIfSimulator />}
        {activeTab === 'profit-monitor' && <ProfitMonitor />}
        {activeTab === 'floor-map' && <WarehouseFloorMap />}
        {activeTab === 'inventory' && <InventoryLedger />}
        {activeTab === 'orders' && <OrderManagement />}
        {activeTab === 'exceptions' && <ExceptionHub />}
        {activeTab === 'audit-logs' && <AuditLogViewer />}
      </main>

      {/* 5. Semantic Footer */}
      <footer className="w-full bg-slate-950 border-t border-slate-800/80 py-4 px-4 sm:px-6 lg:px-8 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          <span className="text-slate-400 font-medium">WarehouseOS Enterprise v2.4 • System Active</span>
          <span className="text-slate-600">|</span>
          <span>WCAG 2.1 AA Compliant</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400 font-mono text-[11px]">
          <span>Press 1-9 for Tab Switch</span>
          <span>•</span>
          <span>Press ? for Shortcuts</span>
        </div>
      </footer>

    </div>
  );
};

export function App() {
  return (
    <WarehouseProvider>
      <AppContent />
    </WarehouseProvider>
  );
}

export default App;
