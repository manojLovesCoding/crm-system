export type TeamMemberRole = "ADMIN" | "SALES_REP";

export interface TeamManager {
  id: string;
  name: string;
  email: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamMemberRole;
  managerId: string | null;
  manager?: TeamManager | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateTeamMemberInput {
  name: string;
  email: string;
  password: string;
}

export interface UpdateTeamMemberInput {
  name?: string;
  email?: string;
  isActive?: boolean;
}

export interface TeamMembersResponse {
  teamMembers: TeamMember[];
  total: number;
}