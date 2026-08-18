import React from 'react';
import { 
  X, 
  Thermometer, 
  Layers, 
  Users, 
  Package
} from 'lucide-react';
import { StorageZone, DockBay } from '../../types/warehouseMap';
import { InventorySKU } from '../../types/inventory';
import { Badge } from '../common/Badge';

interface ZoneDetailDrawerProps {
  selectedZone: StorageZone | null;
  selectedBay: DockBay | null;
  skus: InventorySKU[];
  onClose: () => void;
}

export const ZoneDetailDrawer: React.FC<ZoneDetailDrawerProps> = ({
  selectedZone,
  selectedBay,
  skus,
  onClose,
}) => {
  if (!selectedZone && !selectedBay) return null;

  // If a zone is selected
  if (selectedZone) {
    const zoneSkus = skus.filter(s => s.zone === selectedZone.id);

    return (
      <div 
        role="dialog"
        aria-label={`Zone Details for ${selectedZone.name}`}
        className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-700 shadow-2xl p-6 overflow-y-auto space-y-5 animate-slideLeft"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-bold font-mono rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {selectedZone.id}
              </span>
              <Badge variant={selectedZone.status === 'OPTIMAL' ? 'success' : 'warning'}>
                {selectedZone.status}
              </Badge>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              {selectedZone.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close details drawer"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Telemetry Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium mb-1 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-400" aria-hidden="true" />
              Occupancy Utilization
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {selectedZone.occupancyPct}%
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {selectedZone.currentUnits.toLocaleString()} / {selectedZone.totalCapacityUnits.toLocaleString()} units
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium mb-1 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-400" aria-hidden="true" />
              Active Pickers
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {selectedZone.activePickersCount} Assigned
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">{selectedZone.aislesCount} active aisles</p>
          </div>
        </div>

        {/* Temperature Sensor if cold chain */}
        {selectedZone.tempCelsius !== undefined && (
          <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                Live Thermal Sensor Node
              </span>
              <span className="text-sm font-mono font-bold text-cyan-200">
                {selectedZone.tempCelsius.toFixed(1)}°C
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Target Setpoint: {selectedZone.targetTempCelsius}°C. Tolerance band: ±1.0°C.
            </p>
          </div>
        )}

        {/* SKU Inventory List */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-400" aria-hidden="true" />
            Stored SKUs in Zone ({zoneSkus.length})
          </h4>

          <div className="space-y-2">
            {zoneSkus.map(sku => (
              <div key={sku.id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-blue-400">{sku.sku}</span>
                  <Badge variant={sku.status === 'HEALTHY' ? 'success' : sku.status === 'LOW_STOCK' ? 'warning' : 'danger'} size="sm">
                    {sku.status}
                  </Badge>
                </div>
                <p className="text-xs text-white font-medium truncate">{sku.name}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono pt-1">
                  <span>Bin: {sku.binLocation}</span>
                  <span>Avail: {sku.availableStock} / {sku.currentStock} units</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // If a Dock Bay is selected
  if (selectedBay) {
    return (
      <div 
        role="dialog"
        aria-label={`Bay Details for ${selectedBay.name}`}
        className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-700 shadow-2xl p-6 overflow-y-auto space-y-5 animate-slideLeft"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-bold font-mono rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Bay #{selectedBay.bayNumber}
              </span>
              <Badge variant={selectedBay.status === 'IDLE' ? 'neutral' : selectedBay.status === 'CONGESTED' ? 'danger' : 'info'}>
                {selectedBay.status}
              </Badge>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              {selectedBay.name} ({selectedBay.type})
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close details drawer"
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Telemetry Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium mb-1">
              Dwell Time
            </div>
            <div className={`text-xl font-bold font-mono ${selectedBay.dwellTimeMinutes > 60 ? 'text-rose-400' : 'text-white'}`}>
              {selectedBay.dwellTimeMinutes} Mins
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">Threshold: 45 min max</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <div className="text-xs text-slate-400 font-medium mb-1">
              Loading Progress
            </div>
            <div className="text-xl font-bold font-mono text-emerald-400">
              {selectedBay.progressPct}%
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">ETA: {selectedBay.etaMinutes}m remaining</p>
          </div>
        </div>

        {/* Active Trailer & Manifest */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Active Carrier Dispatch
          </h4>
          <div className="text-xs text-slate-300 space-y-1">
            <p>Carrier: <span className="font-semibold text-white">{selectedBay.carrier || 'No active truck docked'}</span></p>
            <p>Truck ID: <span className="font-mono text-blue-400">{selectedBay.currentTruckId || 'N/A'}</span></p>
            <p>Assigned Workers: <span className="font-semibold text-white">{selectedBay.assignedWorkers} personnel</span></p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
