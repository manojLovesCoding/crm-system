
import api from "./api";
import type {
  Lead,
  CreateLeadInput,
  UpdateLeadInput,
  LeadsResponse,
} from "@/types/lead";

interface LeadResponse {
  success: boolean;
  message: string;
  data: {
    lead: Lead;
  };
}

interface LeadsListResponse {
  success: boolean;
  message: string;
  data: LeadsResponse;
}

// Get all leads
export const getAllLeads = async (): Promise<LeadsResponse> => {
  const response = await api.get<LeadsListResponse>("/leads");
  return response.data.data;
};

// Get a single lead
export const getLeadById = async (id: string): Promise<Lead> => {
  const response = await api.get<LeadResponse>(`/leads/${id}`);
  return response.data.data.lead;
};

// Create a lead
export const createLead = async (
  data: CreateLeadInput
): Promise<Lead> => {
  const response = await api.post<LeadResponse>("/leads", data);
  return response.data.data.lead;
};

// Update a lead
export const updateLead = async (
  id: string,
  data: UpdateLeadInput
): Promise<Lead> => {
  const response = await api.patch<LeadResponse>(
    `/leads/${id}`,
    data
  );

  return response.data.data.lead;
};

// Delete a lead
export const deleteLead = async (id: string): Promise<void> => {
  await api.delete(`/leads/${id}`);
};
