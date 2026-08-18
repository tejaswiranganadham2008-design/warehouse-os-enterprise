export type ExceptionType = 
  | 'DAMAGED_ITEM'
  | 'DELAYED_CARRIER'
  | 'MISSING_STOCK'
  | 'TEMP_EXCURSION'
  | 'INCORRECT_PICK';

export type ExceptionSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type ExceptionStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'WRITTEN_OFF';

export interface ExceptionTicket {
  id: string;
  ticketNumber: string;
  type: ExceptionType;
  severity: ExceptionSeverity;
  status: ExceptionStatus;
  skuId?: string;
  skuCode?: string;
  orderId?: string;
  orderNumber?: string;
  zoneId?: string;
  quantityAffected: number;
  reportedBy: string;
  reportedAt: string;
  description: string;
  financialImpact: number;
  rootCause?: string;
  resolutionAction?: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface NewExceptionInput {
  type: ExceptionType;
  severity: ExceptionSeverity;
  skuCode?: string;
  orderNumber?: string;
  zoneId?: string;
  quantityAffected: number;
  reportedBy: string;
  description: string;
}
