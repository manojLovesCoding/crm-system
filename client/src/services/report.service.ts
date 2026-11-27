
import api from "./api";

import type {
  ReportOverview,
  LeadReport,
  DealReport,
  ActivityReport,
  PerformanceReport,
} from "@/types/report";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getReportOverview = async (): Promise<ReportOverview> => {
  const response = await api.get<ApiResponse<{ summary: ReportOverview }>>(
    "/reports/overview"
  );

  return response.data.data.summary;
};

export const getLeadReport = async (): Promise<LeadReport> => {
  const response = await api.get<ApiResponse<LeadReport>>(
    "/reports/leads"
  );

  return response.data.data;
};

export const getDealReport = async (): Promise<DealReport> => {
  const response = await api.get<ApiResponse<DealReport>>(
    "/reports/deals"
  );

  return response.data.data;
};

export const getActivityReport = async (): Promise<ActivityReport> => {
  const response = await api.get<ApiResponse<ActivityReport>>(
    "/reports/activities"
  );

  return response.data.data;
};

export const getPerformanceReport =
  async (): Promise<PerformanceReport> => {
    const response = await api.get<ApiResponse<PerformanceReport>>(
      "/reports/performance"
    );

    return response.data.data;
  };
