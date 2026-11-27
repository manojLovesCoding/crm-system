
export interface ReportOverview {
  totalLeads: number;
  totalCustomers: number;
  totalDeals: number;
  wonDeals: number;
  lostDeals: number;
  activeDeals: number;
  totalRevenue: number;
  pipelineValue: number;
}

export interface LeadStatusSummary {
  NEW: number;
  CONTACTED: number;
  QUALIFIED: number;
  UNQUALIFIED: number;
  CONVERTED: number;
}

export interface LeadSourceSummary {
  source: string;
  count: number;
}

export interface LeadReport {
  totalLeads: number;
  leadsByStatus: LeadStatusSummary;
  leadsBySource: LeadSourceSummary[];
}

export interface DealStageSummary {
  count: number;
  amount: number;
}

export interface DealReport {
  totalDeals: number;
  dealsByStage: {
    PROSPECTING: DealStageSummary;
    QUALIFICATION: DealStageSummary;
    PROPOSAL: DealStageSummary;
    NEGOTIATION: DealStageSummary;
    WON: DealStageSummary;
    LOST: DealStageSummary;
  };
  totalDealValue: number;
  averageDealValue: number;
}

export interface ActivityReport {
  totalActivities: number;
  activitiesByType: {
    CALL: number;
    EMAIL: number;
    MEETING: number;
    TASK: number;
    NOTE: number;
  };
  activitiesByStatus: {
    PENDING: number;
    COMPLETED: number;
    CANCELLED: number;
  };
}

export interface SalesPerformance {
  user: {
    id: string;
    name: string;
    email: string;
  };
  totalLeads: number;
  totalCustomers: number;
  totalDeals: number;
  wonDeals: number;
  totalActivities: number;
  totalRevenue: number;
  pipelineValue: number;
}

export interface PerformanceReport {
  performance: SalesPerformance[];
}
