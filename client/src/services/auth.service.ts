
import api from "./api";

export type UserRole = "ADMIN" | "SALES_REP";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  managerId: string | null;
  createdAt?: string;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

// Fetch currently authenticated user
export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get<AuthResponse>("/auth/me");

  return response.data.data.user;
};

// Logout currently authenticated user
export const logoutUser = async (): Promise<void> => {
  await api.post("/auth/logout");
};
