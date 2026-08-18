import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useWarehouse } from '../../context/WarehouseContext';
import { evaluateReorderTriggers } from '../../services/inventoryEngine';

interface ReorderModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSkuId?: string;
}

export const ReorderModal: React.FC<ReorderModalProps> = ({
  isOpen,
  onClose,
  selectedSkuId,
}) => {
  const { skus, triggerReorder } = useWarehouse();
  const reorderTriggers = evaluateReorderTriggers(skus);

  const [activeSkuId, setActiveSkuId] = useState<string>(
    selectedSkuId || reorderTriggers[0]?.skuId || skus[0]?.id
  );
  const [quantity, setQuantity] = useState<number>(100);

  const selectedTrigger = reorderTriggers.find(t => t.skuId === activeSkuId);
  const targetSku = skus.find(s => s.id === activeSkuId);

  const handleReorder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSku || quantity <= 0) return;

    triggerReorder(targetSku.id, Number(quantity));
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Expedited Supplier Purchase Order"
      description="Automated replenish trigger with dynamic safety stock recommendations."
      maxWidth="lg"
    >
      <form onSubmit={handleReorder} className="space-y-4">
        
        {/* SKU Selector */}
        <div>
          <label htmlFor="reorder-sku-select" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Select Inventory SKU
          </label>
          <select
            id="reorder-sku-select"
            value={activeSkuId}
            onChange={(e) => {
              const newId = e.target.value;
              setActiveSkuId(newId);
              const trig = reorderTriggers.find(t => t.skuId === newId);
              if (trig) setQuantity(trig.suggestedReorderQuantity);
            }}
            className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400 font-mono"
          >
            {skus.map(s => (
              <option key={s.id} value={s.id}>
                {s.sku} - {s.name} ({s.status}, Avail: {s.availableStock})
              </option>
            ))}
          </select>
        </div>

        {targetSku && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Supplier</span>
              <span className="text-xs font-semibold text-white">{targetSku.supplierName}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Lead Time</span>
              <span className="text-xs font-semibold text-white">{targetSku.supplierLeadDays} Days</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Unit Cost</span>
              <span className="text-xs font-semibold text-emerald-400 font-mono">${targetSku.unitCost}</span>
            </div>
          </div>
        )}

        {/* Quantity Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="reorder-qty" className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Purchase Order Quantity
            </label>
            {selectedTrigger && (
              <button
                type="button"
                onClick={() => setQuantity(selectedTrigger.suggestedReorderQuantity)}
                className="text-[11px] text-purple-400 hover:text-purple-300 font-semibold"
              >
                Use AI Recommended ({selectedTrigger.suggestedReorderQuantity} units)
              </button>
            )}
          </div>
          <input
            id="reorder-qty"
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            required
            className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>

        {targetSku && (
          <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/30 flex items-center justify-between text-xs">
            <span className="text-slate-300">Estimated Total Inbound Cost:</span>
            <span className="text-base font-bold font-mono text-purple-300">
              ${(quantity * targetSku.unitCost).toLocaleString()}
            </span>
          </div>
        )}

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
            className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-500/25 transition-all focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            Dispatch Purchase Order
          </button>
        </div>
      </form>
    </Modal>
  );
};
