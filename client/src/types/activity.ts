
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

export interface ActivityUser {
  id: string;
  name: string;
  email: string;
}

export interface ActivityLead {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  company: string | null;
}

export interface ActivityCustomer {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  company: string | null;
}

export interface ActivityDeal {
  id: string;
  title: string;
  amount: number | string;
  stage: string;
}

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string | null;
  status: ActivityStatus;
  dueDate: string | null;
  completedAt: string | null;

  userId: string;
  user: ActivityUser;

  leadId: string | null;
  lead: ActivityLead | null;

  customerId: string | null;
  customer: ActivityCustomer | null;

  dealId: string | null;
  deal: ActivityDeal | null;

  createdAt: string;
  updatedAt: string;
}

export interface CreateActivityInput {
  type: ActivityType;
  title: string;
  description?: string;
  status?: ActivityStatus;
  dueDate?: string | null;
  userId?: string;
  leadId?: string | null;
  customerId?: string | null;
  dealId?: string | null;
}

export type UpdateActivityInput = Partial<CreateActivityInput>;

export interface ActivitiesResponse {
  activities: Activity[];
  total: number;
}
