
import api from "./api";

import type {
  Deal,
  CreateDealInput,
  UpdateDealInput,
  DealsResponse,
} from "@/types/deal";

interface DealResponse {
  success: boolean;
  message: string;
  data: {
    deal: Deal;
  };
}

interface DealsListResponse {
  success: boolean;
  message: string;
  data: DealsResponse;
}

// Get All Deals
export const getAllDeals = async (): Promise<DealsResponse> => {
  const response = await api.get<DealsListResponse>("/deals");
  return response.data.data;
};

// Get Deal By ID
export const getDealById = async (id: string): Promise<Deal> => {
  const response = await api.get<DealResponse>(`/deals/${id}`);
  return response.data.data.deal;
};

// Create Deal
export const createDeal = async (
  data: CreateDealInput
): Promise<Deal> => {
  const response = await api.post<DealResponse>("/deals", data);
  return response.data.data.deal;
};

// Update Deal
export const updateDeal = async (
  id: string,
  data: UpdateDealInput
): Promise<Deal> => {
  const response = await api.patch<DealResponse>(
    `/deals/${id}`,
    data
  );

  return response.data.data.deal;
};

// Delete Deal
export const deleteDeal = async (id: string): Promise<void> => {
  await api.delete(`/deals/${id}`);
};
