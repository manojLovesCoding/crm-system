
import api from "./api";
import type {
  TeamMember,
  CreateTeamMemberInput,
  UpdateTeamMemberInput,
  TeamMembersResponse,
} from "@/types/team";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Get all team members
export const getAllTeamMembers = async (): Promise<TeamMembersResponse> => {
  const response = await api.get<ApiResponse<TeamMembersResponse>>(
    "/team"
  );

  return response.data.data;
};

// Get team member by ID
export const getTeamMemberById = async (
  id: string
): Promise<TeamMember> => {
  const response = await api.get<ApiResponse<{ teamMember: TeamMember }>>(
    `/team/${id}`
  );

  return response.data.data.teamMember;
};

// Create Sales Representative
export const createTeamMember = async (
  data: CreateTeamMemberInput
): Promise<TeamMember> => {
  const response = await api.post<ApiResponse<{ teamMember: TeamMember }>>(
    "/team",
    data
  );

  return response.data.data.teamMember;
};

// Update team member
export const updateTeamMember = async (
  id: string,
  data: UpdateTeamMemberInput
): Promise<TeamMember> => {
  const response = await api.patch<ApiResponse<{ teamMember: TeamMember }>>(
    `/team/${id}`,
    data
  );

  return response.data.data.teamMember;
};
