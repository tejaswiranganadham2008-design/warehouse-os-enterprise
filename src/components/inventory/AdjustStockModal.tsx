import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { InventorySKU, StockAdjustment } from '../../types/inventory';

interface AdjustStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  sku: InventorySKU | null;
  onAdjust: (adjustment: StockAdjustment) => { success: boolean; message: string };
}

export const AdjustStockModal: React.FC<AdjustStockModalProps> = ({
  isOpen,
  onClose,
  sku,
  onAdjust,
}) => {
  const [delta, setDelta] = useState<number>(0);
  const [reasonCode, setReasonCode] = useState<StockAdjustment['reasonCode']>('CYCLE_COUNT_DISCREPANCY');
  const [operator, setOperator] = useState<string>('Marcus T. (Lead)');
  const [notes, setNotes] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!sku) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (delta === 0) {
      setErrorMessage('Quantity change must be non-zero.');
      return;
    }

    const res = onAdjust({
      skuId: sku.id,
      quantityDelta: Number(delta),
      reasonCode,
      operator,
      notes,
      timestamp: new Date().toISOString(),
    });

    if (!res.success) {
      setErrorMessage(res.message);
    } else {
      setErrorMessage(null);
      setDelta(0);
      setNotes('');
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Adjust Inventory: ${sku.sku}`}
      description={`Current Physical Stock: ${sku.currentStock} units • Reserved: ${sku.reservedStock} • Max Capacity: ${sku.maxCapacity}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/50 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div>
          <label htmlFor="adjust-delta" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Quantity Delta (+ Inbound / - Scrap Variance)
          </label>
          <input
            id="adjust-delta"
            type="number"
            value={delta || ''}
            onChange={(e) => {
              setDelta(Number(e.target.value));
              setErrorMessage(null);
            }}
            placeholder="e.g. +50 or -10"
            required
            className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Resulting total stock will be: <span className="font-mono font-bold text-white">{sku.currentStock + Number(delta)}</span> units.
          </p>
        </div>

        <div>
          <label htmlFor="adjust-reason" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Adjustment Reason Code
          </label>
          <select
            id="adjust-reason"
            value={reasonCode}
            onChange={(e) => setReasonCode(e.target.value as StockAdjustment['reasonCode'])}
            className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="CYCLE_COUNT_DISCREPANCY">Cycle Count Physical Audit Discrepancy</option>
            <option value="SCRAP_DAMAGE">Scrap / Damaged Goods Write-Off</option>
            <option value="EMERGENCY_INBOUND">Emergency Inbound Cross-Dock Receipt</option>
            <option value="TRANSFER">Inter-Zone Transfer</option>
            <option value="RETURN">Customer RMA Return Restock</option>
          </select>
        </div>

        <div>
          <label htmlFor="adjust-operator" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Authorized Operator / Sign-off
          </label>
          <input
            id="adjust-operator"
            type="text"
            value={operator}
            onChange={(e) => setOperator(e.target.value)}
            required
            className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <div>
          <label htmlFor="adjust-notes" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Audit Notes
          </label>
          <textarea
            id="adjust-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Provide context or investigation ticket reference..."
            className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/25 transition-all focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Confirm Adjustment
          </button>
        </div>
      </form>
    </Modal>
  );
};
