
import api from "./api";

// Lead status types
export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "UNQUALIFIED"
  | "CONVERTED";

// Activity types
export type ActivityType =
  | "CALL"
  | "EMAIL"
  | "MEETING"
  | "TASK"
  | "NOTE";

export type ActivityStatus =
  | "PENDING"
  | "COMPLETED"
  | "CANCELLED";

// Dashboard summary
export interface DashboardSummary {
  totalLeads: number;
  totalCustomers: number;
  activeDeals: number;
  pipelineValue: number;
}

// Lead status summary
export type LeadsByStatus = Record<LeadStatus, number>;

// Recent activity
export interface RecentActivity {
  id: string;
  type: ActivityType;
  title: string;
  status: ActivityStatus;
  dueDate: string | null;
  createdAt: string;

  user: {
    id: string;
    name: string;
  };

  lead: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;

  customer: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;

  deal: {
    id: string;
    title: string;
  } | null;
}

// Dashboard API response
export interface DashboardOverview {
  summary: DashboardSummary;
  leadsByStatus: LeadsByStatus;
  recentActivities: RecentActivity[];
}

// Fetch dashboard overview
export const getDashboardOverview =
  async (): Promise<DashboardOverview> => {
    const response = await api.get<{
      success: boolean;
      message: string;
      data: DashboardOverview;
    }>("/dashboard/overview");

    return response.data.data;
  };
