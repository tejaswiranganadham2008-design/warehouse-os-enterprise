import React, { useState } from 'react';
import { Play, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useWarehouse } from '../../context/WarehouseContext';
import { WaveAllocationResult } from '../../types/order';

interface WaveAllocationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WaveAllocationModal: React.FC<WaveAllocationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { runWaveAllocation, orders } = useWarehouse();
  const [algorithm, setAlgorithm] = useState<'FIFO' | 'PRIORITY_URGENCY'>('PRIORITY_URGENCY');
  const [lastResult, setLastResult] = useState<WaveAllocationResult | null>(null);

  const pendingOrders = orders.filter(o => o.status !== 'SHIPPED');

  const handleExecute = () => {
    const res = runWaveAllocation(algorithm);
    setLastResult(res);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setLastResult(null);
        onClose();
      }}
      title="Intelligent Wave Allocation Engine"
      description="Release batch fulfillment wave using automated stock allocation algorithms."
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            onClick={() => {
              setLastResult(null);
              onClose();
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            {lastResult ? 'Done' : 'Cancel'}
          </button>
          {!lastResult ? (
            <button
              onClick={handleExecute}
              aria-label={`Execute wave allocation using ${algorithm}`}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/25 transition-all focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Release Wave ({pendingOrders.length} Orders)</span>
            </button>
          ) : (
            <button
              onClick={() => {
                setLastResult(null);
                onClose();
              }}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/25 transition-all"
            >
              Close & View Orders
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        
        {/* Algorithm Selection */}
        {!lastResult && (
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              Select Allocation Algorithm
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              
              {/* Option 1: Priority & Urgency */}
              <button
                type="button"
                onClick={() => setAlgorithm('PRIORITY_URGENCY')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  algorithm === 'PRIORITY_URGENCY'
                    ? 'bg-blue-950/50 border-blue-500 text-white ring-1 ring-blue-500'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold font-sans">Smart Priority & SLA Urgency</span>
                  <span className="text-[10px] font-bold text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded">
                    RECOMMENDED
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Allocates scarce inventory to Enterprise VIP customers and imminent SLA deadlines first. Minimizes penalty fees.
                </p>
              </button>

              {/* Option 2: FIFO */}
              <button
                type="button"
                onClick={() => setAlgorithm('FIFO')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  algorithm === 'FIFO'
                    ? 'bg-blue-950/50 border-blue-500 text-white ring-1 ring-blue-500'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold font-sans">First-In, First-Out (FIFO)</span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    Standard
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Strictly chronological order placement sequencing regardless of customer tier or margin.
                </p>
              </button>

            </div>
          </div>
        )}

        {/* Wave Execution Result Summary */}
        {lastResult && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                Wave #{lastResult.waveId} Successfully Dispatched
              </div>
              <p className="text-xs text-slate-300">
                Executed algorithm: <span className="font-bold text-white">{lastResult.algorithm}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Fully Allocated</span>
                <span className="text-lg font-bold font-mono text-emerald-400">{lastResult.allocatedOrdersCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Units Allocated</span>
                <span className="text-lg font-bold font-mono text-blue-400">{lastResult.totalUnitsAllocated}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Shortage Orders</span>
                <span className="text-lg font-bold font-mono text-amber-400">{lastResult.shortageOrdersCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Shortage Units</span>
                <span className="text-lg font-bold font-mono text-rose-400">{lastResult.totalShortageUnits}</span>
              </div>
            </div>

            {/* Affected Orders List */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 p-2 rounded-xl bg-slate-950/60 border border-slate-800">
              {lastResult.affectedOrders.map(ord => (
                <div key={ord.orderId} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-900/60">
                  <span className="font-mono text-slate-300">{ord.orderNumber}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400">{(ord.allocatedRatio * 100).toFixed(0)}% Filled</span>
                    {ord.hasShortage ? (
                      <span className="text-[10px] font-semibold text-rose-400 bg-rose-500/20 px-1.5 py-0.5 rounded">Shortage</span>
                    ) : (
                      <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded">Ready</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </Modal>
  );
};
