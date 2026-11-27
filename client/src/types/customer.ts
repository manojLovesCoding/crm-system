export type CustomerStatus = "ACTIVE" | "INACTIVE";

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;

  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;

  status: CustomerStatus;
  notes: string | null;

  assignedToId: string | null;
  createdById: string;

  assignedTo: CustomerUser | null;
  createdBy: CustomerUser;

  leadId: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;

  address?: string;
  city?: string;
  state?: string;
  country?: string;

  status?: CustomerStatus;
  notes?: string;
  assignedToId?: string;
}

export type UpdateCustomerInput = Partial<CreateCustomerInput>;

export interface CustomersResponse {
  customers: Customer[];
  total: number;
}