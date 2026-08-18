import { ExceptionTicket, NewExceptionInput, ExceptionType } from '../types/exception';
import { InventorySKU } from '../types/inventory';
import { CustomerOrder } from '../types/order';

/**
 * Creates and logs a new warehouse exception ticket
 */
export function createExceptionTicket(
  input: NewExceptionInput,
  skus: InventorySKU[],
  orders: CustomerOrder[]
): { ticket: ExceptionTicket; error?: string } {
  if (!input.description || input.description.trim().length < 5) {
    return { ticket: {} as ExceptionTicket, error: 'Description must be at least 5 characters long.' };
  }

  if (input.quantityAffected <= 0) {
    return { ticket: {} as ExceptionTicket, error: 'Quantity affected must be greater than 0.' };
  }

  let financialImpact = 0;
  let skuId: string | undefined;

  if (input.skuCode) {
    const sku = skus.find(s => s.sku.toLowerCase() === input.skuCode?.toLowerCase());
    if (sku) {
      skuId = sku.id;
      financialImpact = input.quantityAffected * sku.unitPrice;
    }
  }

  let orderId: string | undefined;
  if (input.orderNumber) {
    const order = orders.find(o => o.orderNumber.toLowerCase() === input.orderNumber?.toLowerCase());
    if (order) {
      orderId = order.id;
      if (financialImpact === 0) {
        financialImpact = Math.round(order.totalAmount * 0.25);
      }
    }
  }

  if (financialImpact === 0) {
    // Default estimated impact based on type
    const impactMap: Record<ExceptionType, number> = {
      DAMAGED_ITEM: 850,
      DELAYED_CARRIER: 2500,
      MISSING_STOCK: 450,
      TEMP_EXCURSION: 3200,
      INCORRECT_PICK: 300,
    };
    financialImpact = (impactMap[input.type] || 500) * input.quantityAffected;
  }

  const ticket: ExceptionTicket = {
    id: `exc-${Date.now()}`,
    ticketNumber: `EXC-2026-${Math.floor(100 + Math.random() * 900)}`,
    type: input.type,
    severity: input.severity,
    status: 'OPEN',
    skuId,
    skuCode: input.skuCode,
    orderId,
    orderNumber: input.orderNumber,
    zoneId: input.zoneId,
    quantityAffected: input.quantityAffected,
    reportedBy: input.reportedBy || 'Warehouse Staff',
    reportedAt: new Date().toISOString(),
    description: input.description.trim(),
    financialImpact,
  };

  return { ticket };
}

/**
 * Resolves an existing exception ticket and calculates cost reclamation
 */
export function resolveExceptionTicket(
  ticket: ExceptionTicket,
  resolutionAction: string,
  resolvedBy: string = 'Ops Manager'
): { resolvedTicket: ExceptionTicket; financialRecovered: number } {
  let financialRecovered = 0;

  // If delayed carrier or insurance claim, recover portion of loss
  if (ticket.type === 'DELAYED_CARRIER') {
    financialRecovered = Math.round(ticket.financialImpact * 0.7); // 70% carrier SLA rebate
  } else if (ticket.type === 'DAMAGED_ITEM') {
    financialRecovered = Math.round(ticket.financialImpact * 0.5); // Salvage / Supplier RMA refund
  }

  const resolvedTicket: ExceptionTicket = {
    ...ticket,
    status: 'RESOLVED',
    resolutionAction,
    resolvedBy,
    resolvedAt: new Date().toISOString(),
  };

  return {
    resolvedTicket,
    financialRecovered,
  };
}
