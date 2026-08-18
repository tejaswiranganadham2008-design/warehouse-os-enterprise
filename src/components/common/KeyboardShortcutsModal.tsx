import React from 'react';
import { Modal } from './Modal';
import { useWarehouse } from '../../context/WarehouseContext';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { setActiveTab } = useWarehouse();

  const shortcuts: { key: string; description: string; action?: () => void }[] = [
    { key: '1', description: 'Command Center Dashboard', action: () => { setActiveTab('command-center'); onClose(); } },
    { key: '2', description: 'Crisis Center & AI Decision Desk', action: () => { setActiveTab('crisis-center'); onClose(); } },
    { key: '3', description: 'What-If Multi-Variable Simulator', action: () => { setActiveTab('what-if-simulator'); onClose(); } },
    { key: '4', description: 'Financial Intelligence & P&L Monitor', action: () => { setActiveTab('profit-monitor'); onClose(); } },
    { key: '5', description: 'Digital 2D Interactive Warehouse Floor Map', action: () => { setActiveTab('floor-map'); onClose(); } },
    { key: '6', description: 'Inventory Ledger & SKU Matrix', action: () => { setActiveTab('inventory'); onClose(); } },
    { key: '7', description: 'Orders & Wave Allocation Engine', action: () => { setActiveTab('orders'); onClose(); } },
    { key: '8', description: 'Exception & Discrepancy Hub', action: () => { setActiveTab('exceptions'); onClose(); } },
    { key: '9', description: 'Audit & Operational Activity Logs', action: () => { setActiveTab('audit-logs'); onClose(); } },
    { key: '?', description: 'Open Keyboard Shortcuts Help' },
    { key: 'Esc', description: 'Close any active dialog or modal' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="WarehouseOS Keyboard Shortcuts"
      description="Power-user keyboard navigation matrix for rapid warehouse dispatch operations."
      maxWidth="md"
    >
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2">
          {shortcuts.map((sc) => (
            <div
              key={sc.key}
              onClick={sc.action}
              className="flex items-center justify-between p-2 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span className="text-xs text-slate-300 font-medium">
                {sc.description}
              </span>
              <kbd className="px-2 py-1 text-xs font-mono font-bold bg-slate-900 text-blue-400 border border-slate-700 rounded shadow-inner">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};
