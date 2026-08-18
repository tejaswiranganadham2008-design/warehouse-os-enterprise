import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useWarehouse } from '../../context/WarehouseContext';
import { ExceptionType, ExceptionSeverity } from '../../types/exception';

interface LogExceptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LogExceptionModal: React.FC<LogExceptionModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { logException } = useWarehouse();

  const [type, setType] = useState<ExceptionType>('DAMAGED_ITEM');
  const [severity, setSeverity] = useState<ExceptionSeverity>('HIGH');
  const [skuCode, setSkuCode] = useState<string>('ELC-9021');
  const [orderNumber, setOrderNumber] = useState<string>('');
  const [quantityAffected, setQuantityAffected] = useState<number>(1);
  const [reportedBy, setReportedBy] = useState<string>('Marcus T. (QA Bay)');
  const [description, setDescription] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || description.trim().length < 5) {
      setErrorMessage('Please provide a detailed description (at least 5 characters).');
      return;
    }

    const res = logException({
      type,
      severity,
      skuCode: skuCode || undefined,
      orderNumber: orderNumber || undefined,
      quantityAffected: Number(quantityAffected),
      reportedBy,
      description,
    });

    if (!res.success) {
      setErrorMessage(res.message);
    } else {
      setErrorMessage(null);
      setDescription('');
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log Warehouse Discrepancy / Exception Ticket"
      description="Report damaged items, carrier delays, missing stock, or quality inspection failures."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/50 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="exc-type" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Exception Type
            </label>
            <select
              id="exc-type"
              value={type}
              onChange={(e) => setType(e.target.value as ExceptionType)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="DAMAGED_ITEM">Damaged Inventory</option>
              <option value="DELAYED_CARRIER">Carrier Dispatch Delay</option>
              <option value="MISSING_STOCK">Missing / Ledger Discrepancy</option>
              <option value="TEMP_EXCURSION">Cold-Chain Temp Excursion</option>
              <option value="INCORRECT_PICK">Incorrect Mispick</option>
            </select>
          </div>

          <div>
            <label htmlFor="exc-sev" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Severity Level
            </label>
            <select
              id="exc-sev"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as ExceptionSeverity)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="CRITICAL">Critical (Immediate Halt)</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="exc-sku" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Related SKU Code
            </label>
            <input
              id="exc-sku"
              type="text"
              value={skuCode}
              onChange={(e) => setSkuCode(e.target.value)}
              placeholder="e.g. ELC-9021"
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label htmlFor="exc-order" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Related Order Number
            </label>
            <input
              id="exc-order"
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. ORD-9021-ENT"
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="exc-qty" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Units Affected
            </label>
            <input
              id="exc-qty"
              type="number"
              min={1}
              value={quantityAffected}
              onChange={(e) => setQuantityAffected(Number(e.target.value))}
              required
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <div>
            <label htmlFor="exc-reported-by" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Reported By
            </label>
            <input
              id="exc-reported-by"
              type="text"
              value={reportedBy}
              onChange={(e) => setReportedBy(e.target.value)}
              required
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
        </div>

        <div>
          <label htmlFor="exc-desc" className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
            Root Cause & Incident Description
          </label>
          <textarea
            id="exc-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what occurred, barcode scans, or visible physical damage..."
            required
            className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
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
            className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-500/25 transition-all focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            Submit Exception Ticket
          </button>
        </div>
      </form>
    </Modal>
  );
};
