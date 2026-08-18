import React from 'react';
import { 
  LayoutDashboard, 
  AlertOctagon, 
  Sparkles, 
  TrendingUp, 
  Map, 
  Package, 
  ShoppingCart, 
  ShieldAlert, 
  FileText 
} from 'lucide-react';
import { clsx } from 'clsx';
import { useWarehouse, NavigationTab } from '../../context/WarehouseContext';

interface NavItem {
  id: NavigationTab;
  label: string;
  icon: React.ElementType;
  badge?: number | string;
  badgeVariant?: 'danger' | 'purple' | 'info';
  shortcut: string;
}

export const Navigation: React.FC = () => {
  const { activeTab, setActiveTab, crisisIssues, orders, exceptions, skus } = useWarehouse();

  const activeCrises = crisisIssues.filter(c => c.status === 'ACTIVE').length;
  const pendingOrders = orders.filter(o => o.status !== 'SHIPPED').length;
  const openExceptions = exceptions.filter(e => e.status !== 'RESOLVED').length;
  const criticalSkus = skus.filter(s => s.status === 'CRITICAL' || s.status === 'OUT_OF_STOCK').length;

  const navItems: NavItem[] = [
    {
      id: 'command-center',
      label: 'Command Center',
      icon: LayoutDashboard,
      shortcut: '1',
    },
    {
      id: 'crisis-center',
      label: 'Crisis Center',
      icon: AlertOctagon,
      badge: activeCrises > 0 ? activeCrises : undefined,
      badgeVariant: 'danger',
      shortcut: '2',
    },
    {
      id: 'what-if-simulator',
      label: 'What-If Simulator',
      icon: Sparkles,
      badge: 'AI',
      badgeVariant: 'purple',
      shortcut: '3',
    },
    {
      id: 'profit-monitor',
      label: 'Profit & Loss Monitor',
      icon: TrendingUp,
      shortcut: '4',
    },
    {
      id: 'floor-map',
      label: 'Digital 2D Map',
      icon: Map,
      shortcut: '5',
    },
    {
      id: 'inventory',
      label: 'Inventory Ledger',
      icon: Package,
      badge: criticalSkus > 0 ? criticalSkus : undefined,
      badgeVariant: 'danger',
      shortcut: '6',
    },
    {
      id: 'orders',
      label: 'Orders & Waves',
      icon: ShoppingCart,
      badge: pendingOrders > 0 ? pendingOrders : undefined,
      badgeVariant: 'info',
      shortcut: '7',
    },
    {
      id: 'exceptions',
      label: 'Exceptions Hub',
      icon: ShieldAlert,
      badge: openExceptions > 0 ? openExceptions : undefined,
      badgeVariant: 'danger',
      shortcut: '8',
    },
    {
      id: 'audit-logs',
      label: 'Audit & Logs',
      icon: FileText,
      shortcut: '9',
    },
  ];

  return (
    <nav
      aria-label="Primary Warehouse Modules"
      className="bg-slate-900/80 border-b border-slate-800 px-4 sm:px-6 lg:px-8 backdrop-blur-sm"
    >
      <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={clsx(
                'relative flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 focus-visible:ring-2 focus-visible:ring-blue-400 outline-none',
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40 shadow-sm font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
              )}
            >
              <Icon
                className={clsx(
                  'w-4 h-4',
                  isActive ? 'text-blue-400' : 'text-slate-400'
                )}
                aria-hidden="true"
              />
              <span>{item.label}</span>

              {item.badge !== undefined && (
                <span
                  className={clsx(
                    'px-1.5 py-0.2 rounded-full text-[10px] font-bold font-mono',
                    item.badgeVariant === 'danger' && 'bg-rose-500/30 text-rose-300 border border-rose-500/40 animate-pulse',
                    item.badgeVariant === 'purple' && 'bg-purple-500/30 text-purple-300 border border-purple-500/40',
                    item.badgeVariant === 'info' && 'bg-blue-500/30 text-blue-300 border border-blue-500/40'
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
