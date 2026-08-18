export type UserPersona = 
  | 'AI_DECISION_ENGINE' 
  | 'OPS_DIRECTOR' 
  | 'INVENTORY_LEAD' 
  | 'LOGISTICS_DISPATCHER' 
  | 'SYSTEM_AUTOMATION';

export type ActionCategory = 
  | 'AI_AUTO_ACTION' 
  | 'INVENTORY_ADJUST' 
  | 'WAVE_RELEASE' 
  | 'SIMULATION_COMMIT' 
  | 'EXCEPTION_RESOLVED' 
  | 'REORDER_TRIGGERED'
  | 'ORDER_OVERRIDE';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userPersona: UserPersona;
  actionCategory: ActionCategory;
  title: string;
  details: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata?: Record<string, any>;
  impactAmount?: number;
  badgeColor: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'cyan';
}
