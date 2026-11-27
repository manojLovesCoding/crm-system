
export type DealStage =
  | "PROSPECTING"
  | "QUALIFICATION"
  | "PROPOSAL"
  | "NEGOTIATION"
  | "WON"
  | "LOST";

export interface DealUser {
  id: string;
  name: string;
  email: string;
}

export interface DealCustomer {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  company: string | null;
}

export interface DealLead {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  company: string | null;
}

export interface Deal {
  id: string;
  title: string;
  description: string | null;
  amount: number | string;
  stage: DealStage;
  expectedCloseDate: string | null;
  actualCloseDate: string | null;

  customerId: string | null;
  customer: DealCustomer | null;

  leadId: string | null;
  lead: DealLead | null;

  assignedToId: string | null;
  assignedTo: DealUser | null;

  createdById: string;
  createdBy: DealUser;

  createdAt: string;
  updatedAt: string;
}

export interface CreateDealInput {
  title: string;
  description?: string;
  amount?: number;
  stage?: DealStage;
  expectedCloseDate?: string | null;
  actualCloseDate?: string | null;
  customerId?: string | null;
  leadId?: string | null;
  assignedToId?: string | null;
}

export type UpdateDealInput = Partial<CreateDealInput>;

export interface DealsResponse {
  deals: Deal[];
  total: number;
}
