import React, { useState } from 'react';
import { 
  Truck, 
  Layers, 
  Thermometer, 
  Flame, 
  ShieldCheck
} from 'lucide-react';
import { clsx } from 'clsx';
import { useWarehouse } from '../../context/WarehouseContext';
import { StorageZone, DockBay } from '../../types/warehouseMap';
import { ZoneDetailDrawer } from './ZoneDetailDrawer';
import { Badge } from '../common/Badge';

export const WarehouseFloorMap: React.FC = () => {
  const { zones, dockBays, skus } = useWarehouse();

  const [selectedZone, setSelectedZone] = useState<StorageZone | null>(null);
  const [selectedBay, setSelectedBay] = useState<DockBay | null>(null);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [showPickers, setShowPickers] = useState<boolean>(true);

  const inboundBays = dockBays.filter(b => b.type === 'INBOUND');
  const outboundBays = dockBays.filter(b => b.type === 'OUTBOUND');

  return (
    <section aria-labelledby="floor-map-heading" className="space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id="floor-map-heading" className="text-xl font-bold text-white tracking-tight">
              Digital 2D Warehouse Floor Map & Thermal Telemetry
            </h1>
            <p className="text-xs text-slate-400">
              Interactive physical twin layout showing dock bay loading, zone occupancy, AMRs, and thermal nodes.
            </p>
          </div>
        </div>

        {/* View Controls & Toggles */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={(e) => setShowHeatmap(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-blue-500 focus:ring-blue-400"
            />
            <span>Congestion Heatmap</span>
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={showPickers}
              onChange={(e) => setShowPickers(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-purple-500 focus:ring-purple-400"
            />
            <span>AMR / Forklift Pickers</span>
          </label>
        </div>
      </div>

      {/* Main Floor Map Canvas Container */}
      <div className="relative rounded-2xl bg-[#070a10] border border-slate-800 shadow-2xl p-6 overflow-hidden min-h-[580px]">
        
        {/* Subtle grid background */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-6">
          
          {/* TOP: Inbound Dock Bays */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-blue-400">
                <Truck className="w-4 h-4" aria-hidden="true" />
                Inbound Receiving Docks (Bays 1 - 3)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {inboundBays.map(bay => (
                <button
                  key={bay.id}
                  onClick={() => {
                    setSelectedBay(bay);
                    setSelectedZone(null);
                  }}
                  className={clsx(
                    'p-3.5 rounded-xl border text-left transition-all hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-blue-400 outline-none',
                    bay.status === 'UNLOADING'
                      ? 'bg-blue-950/40 border-blue-500/40 hover:border-blue-400'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono">{bay.name}</span>
                    <Badge variant={bay.status === 'UNLOADING' ? 'info' : 'neutral'} size="sm">
                      {bay.status}
                    </Badge>
                  </div>
                  <div className="mt-2 text-xs text-slate-400">
                    {bay.carrier ? (
                      <div className="space-y-0.5">
                        <p className="text-slate-300 font-medium">{bay.carrier} ({bay.currentTruckId})</p>
                        <div className="flex justify-between font-mono text-[10px]">
                          <span>Progress: {bay.progressPct}%</span>
                          <span>ETA: {bay.etaMinutes}m</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-500 italic">Dock Available (Idle)</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* MIDDLE: Core Storage Zones & Aisles */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-[320px]">
            
            {/* Zone A: Fast-Moving FMCG */}
            {zones.find(z => z.id === 'ZONE-A') && (
              <button
                onClick={() => {
                  setSelectedZone(zones.find(z => z.id === 'ZONE-A')!);
                  setSelectedBay(null);
                }}
                className={clsx(
                  'relative rounded-xl p-4 border text-left flex flex-col justify-between transition-all hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-blue-400 outline-none overflow-hidden group',
                  showHeatmap && 'bg-gradient-to-b from-blue-950/40 via-slate-900/80 to-slate-950/90 border-blue-500/40 hover:border-blue-400 shadow-lg'
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/40 text-[10px] font-bold font-mono">
                      ZONE A
                    </span>
                    <Badge variant="warning" size="sm" pulse>82% Full</Badge>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">Fast-Moving Racks</h4>
                  <p className="text-[11px] text-slate-400 mt-1">12 Aisles (A-01 to A-12) • High Flow</p>
                </div>

                {/* Simulated Aisle Racks Visualizer */}
                <div className="grid grid-cols-4 gap-1.5 my-3 py-2 border-y border-slate-800/80">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className={`h-8 rounded bg-blue-900/30 border ${i === 3 ? 'border-red-500/60 bg-red-950/40' : 'border-blue-500/30'} flex items-center justify-center text-[9px] font-mono text-slate-400`}>
                      A-0{i+1}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>6 Active Pickers</span>
                  <span className="text-blue-400 group-hover:underline">Inspect →</span>
                </div>
              </button>
            )}

            {/* Zone B: High-Bay Ambient Industrial */}
            {zones.find(z => z.id === 'ZONE-B') && (
              <button
                onClick={() => {
                  setSelectedZone(zones.find(z => z.id === 'ZONE-B')!);
                  setSelectedBay(null);
                }}
                className="relative rounded-xl p-4 border text-left flex flex-col justify-between transition-all hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none overflow-hidden group bg-gradient-to-b from-emerald-950/30 via-slate-900/80 to-slate-950/90 border-emerald-500/40 hover:border-emerald-400 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold font-mono">
                      ZONE B
                    </span>
                    <Badge variant="success" size="sm">65% Full</Badge>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2">High-Bay Ambient</h4>
                  <p className="text-[11px] text-slate-400 mt-1">16 Aisles (B-01 to B-16) • Heavy Storage</p>
                </div>

                {/* Simulated Aisle Racks Visualizer */}
                <div className="grid grid-cols-4 gap-1.5 my-3 py-2 border-y border-slate-800/80">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-8 rounded bg-emerald-900/20 border border-emerald-500/30 flex items-center justify-center text-[9px] font-mono text-slate-400">
                      B-0{i+1}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>4 Forklifts</span>
                  <span className="text-emerald-400 group-hover:underline">Inspect →</span>
                </div>
              </button>
            )}

            {/* Zone C: Cold-Chain Deep Freeze & Chilled */}
            {zones.find(z => z.id === 'ZONE-C') && (
              <button
                onClick={() => {
                  setSelectedZone(zones.find(z => z.id === 'ZONE-C')!);
                  setSelectedBay(null);
                }}
                className="relative rounded-xl p-4 border text-left flex flex-col justify-between transition-all hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-cyan-400 outline-none overflow-hidden group bg-gradient-to-b from-cyan-950/40 via-slate-900/80 to-slate-950/90 border-cyan-500/40 hover:border-cyan-400 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold font-mono">
                      ZONE C
                    </span>
                    <Badge variant="warning" size="sm" pulse>-19.2°C</Badge>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2 flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                    Cold-Chain Vault
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">6 Aisles • -20°C & 4°C Pharma Buffer</p>
                </div>

                {/* Thermal Sensor Visual */}
                <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/40 my-3 text-center space-y-1">
                  <div className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider">
                    Thermal Telemetry: Optimal
                  </div>
                  <div className="text-xs font-mono font-bold text-white">
                    Sensor C-02: -19.2°C (Target -20°C)
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>3 Cryo Pickers</span>
                  <span className="text-cyan-400 group-hover:underline">Inspect →</span>
                </div>
              </button>
            )}

            {/* Zone D: Hazardous & High-Security Vault */}
            {zones.find(z => z.id === 'ZONE-D') && (
              <button
                onClick={() => {
                  setSelectedZone(zones.find(z => z.id === 'ZONE-D')!);
                  setSelectedBay(null);
                }}
                className="relative rounded-xl p-4 border text-left flex flex-col justify-between transition-all hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-purple-400 outline-none overflow-hidden group bg-gradient-to-b from-purple-950/30 via-slate-900/80 to-slate-950/90 border-purple-500/40 hover:border-purple-400 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold font-mono">
                      ZONE D
                    </span>
                    <Badge variant="purple" size="sm">HazMat Vault</Badge>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-2 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-purple-400" aria-hidden="true" />
                    Hazardous & Security
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">4 Isolated Vaults • Fire-Suppression</p>
                </div>

                {/* Hazmat Safety Seal */}
                <div className="p-2 rounded-lg bg-purple-950/60 border border-purple-500/40 my-3 text-center space-y-1">
                  <div className="text-[10px] font-bold text-purple-300 uppercase tracking-wider flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                    GDP / Hazmat Compliance
                  </div>
                  <div className="text-xs font-mono text-slate-300">
                    Occupancy: 42.0% (Secured)
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>1 HazMat Lead</span>
                  <span className="text-purple-400 group-hover:underline">Inspect →</span>
                </div>
              </button>
            )}

          </div>

          {/* BOTTOM: Outbound Shipping Bays */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Truck className="w-4 h-4" aria-hidden="true" />
                Outbound Shipping Docks (Bays 4 - 6)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {outboundBays.map(bay => (
                <button
                  key={bay.id}
                  onClick={() => {
                    setSelectedBay(bay);
                    setSelectedZone(null);
                  }}
                  className={clsx(
                    'p-3.5 rounded-xl border text-left transition-all hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-emerald-400 outline-none',
                    bay.status === 'CONGESTED'
                      ? 'bg-red-950/40 border-red-500/50 hover:border-red-400 animate-pulse'
                      : bay.status === 'LOADING'
                      ? 'bg-emerald-950/30 border-emerald-500/40 hover:border-emerald-400'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono">{bay.name}</span>
                    <Badge 
                      variant={bay.status === 'CONGESTED' ? 'critical' : bay.status === 'LOADING' ? 'success' : 'neutral'} 
                      size="sm"
                    >
                      {bay.status}
                    </Badge>
                  </div>
                  <div className="mt-2 text-xs text-slate-400">
                    {bay.carrier ? (
                      <div className="space-y-0.5">
                        <p className="text-slate-300 font-medium">{bay.carrier} ({bay.currentTruckId})</p>
                        <div className="flex justify-between font-mono text-[10px]">
                          <span>Dwell: {bay.dwellTimeMinutes}m</span>
                          <span>Progress: {bay.progressPct}%</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-500 italic">Dock Available (Idle)</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Zone / Bay Drilldown Drawer */}
      <ZoneDetailDrawer
        selectedZone={selectedZone}
        selectedBay={selectedBay}
        skus={skus}
        onClose={() => {
          setSelectedZone(null);
          setSelectedBay(null);
        }}
      />

    </section>
  );
};
