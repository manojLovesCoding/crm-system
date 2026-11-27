import api from "./api";

import type {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
  CustomersResponse,
} from "@/types/customer";

interface CustomerResponse {
  success: boolean;
  message: string;
  data: {
    customer: Customer;
  };
}

interface CustomersListResponse {
  success: boolean;
  message: string;
  data: CustomersResponse;
}

// Get all customers
export const getAllCustomers = async (): Promise<CustomersResponse> => {
  const response = await api.get<CustomersListResponse>("/customers");

  return response.data.data;
};

// Get customer by ID
export const getCustomerById = async (id: string): Promise<Customer> => {
  const response = await api.get<CustomerResponse>(`/customers/${id}`);

  return response.data.data.customer;
};

// Create customer
export const createCustomer = async (
  data: CreateCustomerInput,
): Promise<Customer> => {
  const response = await api.post<CustomerResponse>("/customers", data);

  return response.data.data.customer;
};

// Update customer
export const updateCustomer = async (
  id: string,
  data: UpdateCustomerInput,
): Promise<Customer> => {
  const response = await api.patch<CustomerResponse>(`/customers/${id}`, data);

  return response.data.data.customer;
};

// Delete customer
export const deleteCustomer = async (id: string): Promise<void> => {
  await api.delete(`/customers/${id}`);
};
