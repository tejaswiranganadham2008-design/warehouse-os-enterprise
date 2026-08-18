import { describe, it, expect } from 'vitest';
import { createExceptionTicket, resolveExceptionTicket } from '../services/exceptionEngine';
import { NewExceptionInput } from '../types/exception';
import { INITIAL_SKUS, INITIAL_ORDERS } from '../services/mockData';

describe('Exception Engine - Discrepancy Creation & Recovery Resolution', () => {

  it('should create new exception ticket with auto-calculated financial impact', () => {
    const input: NewExceptionInput = {
      type: 'DAMAGED_ITEM',
      severity: 'HIGH',
      skuCode: 'ELC-9021', // unitPrice: 340
      quantityAffected: 3,
      reportedBy: 'Elena R.',
      description: 'Found broken corner packaging during staging.',
    };

    const { ticket, error } = createExceptionTicket(input, INITIAL_SKUS, INITIAL_ORDERS);

    expect(error).toBeUndefined();
    expect(ticket.ticketNumber).toMatch(/^EXC-2026-\d{3}$/);
    expect(ticket.financialImpact).toBe(3 * 340); // 1020
    expect(ticket.status).toBe('OPEN');
  });

  it('should reject tickets with insufficient description', () => {
    const input: NewExceptionInput = {
      type: 'DAMAGED_ITEM',
      severity: 'LOW',
      quantityAffected: 1,
      reportedBy: 'Staff',
      description: 'Bad',
    };

    const { error } = createExceptionTicket(input, INITIAL_SKUS, INITIAL_ORDERS);
    expect(error).toContain('at least 5 characters');
  });

  it('should resolve exception ticket and calculate insurance/rebate financial recovery', () => {
    const input: NewExceptionInput = {
      type: 'DELAYED_CARRIER',
      severity: 'CRITICAL',
      orderNumber: 'ORD-9021-ENT',
      quantityAffected: 60,
      reportedBy: 'Dispatcher',
      description: 'FedEx freight linehaul delay beyond cutoff.',
    };

    const { ticket } = createExceptionTicket(input, INITIAL_SKUS, INITIAL_ORDERS);
    const { resolvedTicket, financialRecovered } = resolveExceptionTicket(
      ticket,
      'Carrier penalty rebate agreed with FedEx representative'
    );

    expect(resolvedTicket.status).toBe('RESOLVED');
    expect(resolvedTicket.resolvedAt).toBeDefined();
    expect(financialRecovered).toBeGreaterThan(0);
  });

});
