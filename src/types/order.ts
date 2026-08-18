export type OrderPriority = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'LOW';

export type FulfillmentStatus = 
  | 'PENDING'
  | 'ALLOCATED'
  | 'PICKING'
  | 'PACKED'
  | 'STAGED'
  | 'SHIPPED'
  | 'DELAYED'
  | 'ON_HOLD';

export type CustomerTier = 
  | 'ENTERPRISE_VIP'
  | 'B2B_WHOLESALE'
  | 'ECOMMERCE_EXPRESS'
  | 'STANDARD';

export interface OrderItem {
  skuId: string;
  skuCode: string;
  name: string;
  quantity: number;
  unitPrice: number;
  allocatedUnits: number;
  isShortage: boolean;
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerTier: CustomerTier;
  priority: OrderPriority;
  status: FulfillmentStatus;
  items: OrderItem[];
  totalAmount: number;
  orderDate: string;
  slaDeadline: string; // ISO date string
  allocatedWaveId?: string;
  shippingCarrier: 'FedEx Express' | 'UPS Next Day' | 'DHL Freight' | 'Standard Ground';
  trackingNumber?: string;
  destinationCity: string;
  atRisk: boolean;
  notes?: string;
}

export interface WaveAllocationResult {
  waveId: string;
  timestamp: string;
  algorithm: 'FIFO' | 'PRIORITY_URGENCY';
  allocatedOrdersCount: number;
  totalUnitsAllocated: number;
  shortageOrdersCount: number;
  totalShortageUnits: number;
  affectedOrders: {
    orderId: string;
    orderNumber: string;
    allocatedRatio: number; // 0 to 1
    hasShortage: boolean;
  }[];
}
