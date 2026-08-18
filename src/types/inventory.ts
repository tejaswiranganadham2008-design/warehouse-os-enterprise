export type WarehouseZoneId = 'ZONE-A' | 'ZONE-B' | 'ZONE-C' | 'ZONE-D' | 'STAGING' | 'DOCK';

export type StockHealthStatus = 'HEALTHY' | 'LOW_STOCK' | 'CRITICAL' | 'OUT_OF_STOCK' | 'OVERSTOCK';

export interface InventorySKU {
  id: string;
  sku: string;
  name: string;
  category: 'Consumer Electronics' | 'Perishables & Pharma' | 'Industrial Supplies' | 'Apparel & FMCG' | 'Hazardous Chemicals';
  zone: WarehouseZoneId;
  binLocation: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  reorderPoint: number;
  safetyStock: number;
  maxCapacity: number;
  unitCost: number;
  unitPrice: number;
  status: StockHealthStatus;
  supplierName: string;
  supplierLeadDays: number;
  temperatureCelsius?: number;
  targetTempCelsius?: number;
  isHazardous?: boolean;
}

export interface StockAdjustment {
  skuId: string;
  quantityDelta: number;
  reasonCode: 'SCRAP_DAMAGE' | 'CYCLE_COUNT_DISCREPANCY' | 'EMERGENCY_INBOUND' | 'TRANSFER' | 'RETURN';
  operator: string;
  timestamp: string;
  notes?: string;
}

export interface ReorderTriggerResult {
  skuId: string;
  sku: string;
  name: string;
  currentAvailable: number;
  reorderPoint: number;
  suggestedReorderQuantity: number;
  estimatedCost: number;
  supplier: string;
  leadDays: number;
  isUrgent: boolean;
}
