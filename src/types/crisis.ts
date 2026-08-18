export type IssueSeverity = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';

export type CrisisType = 
  | 'INVENTORY_SHORTFALL' 
  | 'SLA_BREACH_RISK' 
  | 'DOCK_BOTTLENECK' 
  | 'COLD_CHAIN_EXCURSION' 
  | 'CARRIER_DELAY';

export interface CrisisIssue {
  id: string;
  type: CrisisType;
  severity: IssueSeverity;
  title: string;
  description: string;
  affectedEntities: {
    type: 'SKU' | 'ORDER' | 'DOCK_BAY' | 'ZONE';
    id: string;
    label: string;
  }[];
  revenueAtRisk: number;
  customerTrustImpact: number; // e.g. -12%
  slaBreachCount: number;
  detectedAt: string;
  status: 'ACTIVE' | 'RESOLVED' | 'DISMISSED';
}

export type ExecutionActionType = 
  | 'AUTO_REALLOCATE' 
  | 'EXPRESS_REROUTE' 
  | 'EMERGENCY_PO' 
  | 'DOCK_CLEAR' 
  | 'TEMP_OVERRIDE'
  | 'SPLIT_SHIPMENT';

export interface AIRecommendation {
  id: string;
  issueId: string;
  title: string;
  severity: IssueSeverity;
  whatIsWrong: string;
  whyItMatters: string;
  recommendedAction: string;
  expectedOutcome: string;
  confidenceScore: number; // 0 - 100%
  executionType: ExecutionActionType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: Record<string, any>;
  isExecuted: boolean;
  executedAt?: string;
}

export interface ActionResolutionResult {
  recommendationId: string;
  issueId: string;
  success: boolean;
  message: string;
  revenueProtected: number;
  ordersSaved: number;
  timestamp: string;
}
