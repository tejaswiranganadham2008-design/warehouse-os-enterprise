export type DockBayType = 'INBOUND' | 'OUTBOUND';
export type DockBayStatus = 'IDLE' | 'UNLOADING' | 'LOADING' | 'CONGESTED' | 'MAINTENANCE';

export interface DockBay {
  id: string;
  bayNumber: number;
  name: string;
  type: DockBayType;
  status: DockBayStatus;
  currentTruckId?: string;
  carrier?: string;
  manifestSkus?: string[];
  totalPallets?: number;
  completedPallets?: number;
  progressPct: number;
  etaMinutes: number;
  assignedWorkers: number;
  dwellTimeMinutes: number;
}

export interface StorageZone {
  id: string;
  code: string;
  name: string;
  type: 'FAST_MOVING' | 'HIGH_BAY' | 'COLD_CHAIN' | 'HAZARDOUS' | 'STAGING' | 'QA_INSPECTION';
  totalCapacityUnits: number;
  currentUnits: number;
  occupancyPct: number;
  tempCelsius?: number;
  targetTempCelsius?: number;
  status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
  activePickersCount: number;
  aislesCount: number;
  colorHex: string;
}

export interface PickerEntity {
  id: string;
  name: string;
  type: 'AMR_ROBOT' | 'FORKLIFT' | 'HUMAN_OPERATOR';
  zoneId: string;
  currentTask: string;
  batteryPct?: number;
  xPos: number; // 0 to 100% relative coordinates for 2D map
  yPos: number;
  status: 'BUSY' | 'IDLE' | 'CHARGING';
}

export interface MapAlertNode {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  x: number;
  y: number;
  zoneId: string;
  description: string;
}
