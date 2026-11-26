
export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "UNQUALIFIED";

export interface LeadUser {
  id: string;
  name: string;
  email: string;
}

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;
  source: string | null;
  status: LeadStatus;
  notes: string | null;
  assignedToId: string | null;
  createdById: string;
  assignedTo: LeadUser | null;
  createdBy: LeadUser;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  source?: string;
  status?: LeadStatus;
  notes?: string;
  assignedToId?: string;
}

export type UpdateLeadInput = Partial<CreateLeadInput>;

export interface LeadsResponse {
  leads: Lead[];
  total: number;
}
