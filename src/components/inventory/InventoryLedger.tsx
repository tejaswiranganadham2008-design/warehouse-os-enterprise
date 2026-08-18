import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Edit3, 
  Thermometer, 
  Flame, 
  PackagePlus
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { InventorySKU, StockHealthStatus } from '../../types/inventory';
import { Badge } from '../common/Badge';
import { AdjustStockModal } from './AdjustStockModal';
import { ReorderModal } from './ReorderModal';

export const InventoryLedger: React.FC = () => {
  const { skus, adjustStock } = useWarehouse();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StockHealthStatus>('ALL');
  const [zoneFilter, setZoneFilter] = useState<string>('ALL');

  const [selectedSkuForAdjust, setSelectedSkuForAdjust] = useState<InventorySKU | null>(null);
  const [selectedSkuForReorder, setSelectedSkuForReorder] = useState<string | undefined>(undefined);
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);

  const filteredSkus = skus.filter(s => {
    const matchesSearch = 
      s.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.binLocation.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    const matchesZone = zoneFilter === 'ALL' || s.zone === zoneFilter;

    return matchesSearch && matchesStatus && matchesZone;
  });

  const getStatusBadge = (status: StockHealthStatus) => {
    switch (status) {
      case 'HEALTHY':
        return <Badge variant="success" size="sm">Healthy</Badge>;
      case 'LOW_STOCK':
        return <Badge variant="warning" size="sm">Low Stock</Badge>;
      case 'CRITICAL':
        return <Badge variant="danger" size="sm" pulse>Critical</Badge>;
      case 'OUT_OF_STOCK':
        return <Badge variant="critical" size="sm" pulse>Stockout</Badge>;
      case 'OVERSTOCK':
        return <Badge variant="purple" size="sm">Overstock</Badge>;
    }
  };

  return (
    <section aria-labelledby="inventory-ledger-heading" className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <Package className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id="inventory-ledger-heading" className="text-xl font-bold text-white tracking-tight">
              Enterprise Inventory Ledger & SKU Catalog
            </h1>
            <p className="text-xs text-slate-400">
              Live bin locations, reserved stock, reorder thresholds, and hazardous/cold-chain compliance matrix.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSelectedSkuForReorder(undefined);
              setIsReorderModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-purple-500/25 transition-all focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <PackagePlus className="w-4 h-4" aria-hidden="true" />
            <span>Create Purchase Order</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by SKU, name, or bin..."
            aria-label="Filter inventory by SKU, name, or bin location"
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Status & Zone Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            aria-label="Filter inventory by health status"
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="ALL">All Health Statuses</option>
            <option value="HEALTHY">Healthy</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="CRITICAL">Critical</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            aria-label="Filter inventory by warehouse zone"
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="ALL">All Zones</option>
            <option value="ZONE-A">Zone A (Fast Moving)</option>
            <option value="ZONE-B">Zone B (High Bay)</option>
            <option value="ZONE-C">Zone C (Cold Chain)</option>
            <option value="ZONE-D">Zone D (Hazardous)</option>
          </select>
        </div>
      </div>

      {/* Main SKU Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
              <tr>
                <th scope="col" className="p-3.5">SKU & Item Name</th>
                <th scope="col" className="p-3.5">Category & Zone</th>
                <th scope="col" className="p-3.5">Bin Location</th>
                <th scope="col" className="p-3.5 text-right">Physical / Reserved</th>
                <th scope="col" className="p-3.5 text-right">Available Stock</th>
                <th scope="col" className="p-3.5">Stock Health</th>
                <th scope="col" className="p-3.5 text-right">Unit Price</th>
                <th scope="col" className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {filteredSkus.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No SKUs matching criteria found.
                  </td>
                </tr>
              ) : (
                filteredSkus.map(sku => (
                  <tr key={sku.id} className="hover:bg-slate-800/40 transition-colors">
                    
                    {/* SKU & Name */}
                    <td className="p-3.5 font-medium">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-400">{sku.sku}</span>
                        {sku.isHazardous && (
                          <span title="Hazardous Material (HazMat Vault Only)">
                            <Flame className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
                          </span>
                        )}
                        {sku.temperatureCelsius !== undefined && (
                          <span title={`Cold-Chain Monitored (${sku.temperatureCelsius}°C)`}>
                            <Thermometer className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <p className="text-white font-medium truncate max-w-xs">{sku.name}</p>
                    </td>

                    {/* Category & Zone */}
                    <td className="p-3.5 text-slate-400">
                      <span className="block text-slate-300">{sku.category}</span>
                      <span className="text-[10px] font-mono text-slate-500">{sku.zone}</span>
                    </td>

                    {/* Bin */}
                    <td className="p-3.5 font-mono text-slate-300 font-semibold">
                      {sku.binLocation}
                    </td>

                    {/* Current & Reserved */}
                    <td className="p-3.5 text-right font-mono text-slate-400">
                      <span>{sku.currentStock}</span>
                      <span className="text-amber-400 text-[10px] block">({sku.reservedStock} res)</span>
                    </td>

                    {/* Available */}
                    <td className="p-3.5 text-right font-mono font-bold text-white text-sm">
                      <span className={sku.availableStock <= sku.safetyStock ? 'text-red-400' : 'text-emerald-400'}>
                        {sku.availableStock}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="p-3.5">
                      {getStatusBadge(sku.status)}
                    </td>

                    {/* Price */}
                    <td className="p-3.5 text-right font-mono text-slate-300">
                      ${sku.unitPrice}
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedSkuForAdjust(sku)}
                          aria-label={`Adjust physical stock for ${sku.sku}`}
                          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                          title="Adjust Stock"
                        >
                          <Edit3 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedSkuForReorder(sku.id);
                            setIsReorderModalOpen(true);
                          }}
                          aria-label={`Trigger purchase order for ${sku.sku}`}
                          className="p-1.5 text-purple-400 hover:text-purple-300 rounded-lg hover:bg-purple-500/20 transition-colors"
                          title="Reorder SKU"
                        >
                          <PackagePlus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      <AdjustStockModal
        isOpen={!!selectedSkuForAdjust}
        onClose={() => setSelectedSkuForAdjust(null)}
        sku={selectedSkuForAdjust}
        onAdjust={adjustStock}
      />

      {/* Reorder Modal */}
      <ReorderModal
        isOpen={isReorderModalOpen}
        onClose={() => setIsReorderModalOpen(false)}
        selectedSkuId={selectedSkuForReorder}
      />

    </section>
  );
};
