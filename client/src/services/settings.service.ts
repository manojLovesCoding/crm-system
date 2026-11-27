
import api from "./api";
import type {
  UserProfile,
  UpdateProfileInput,
  ChangePasswordInput,
} from "@/types/settings";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getProfile = async (): Promise<UserProfile> => {
  const response = await api.get<ApiResponse<{ user: UserProfile }>>(
    "/settings/profile"
  );

  return response.data.data.user;
};

export const updateProfile = async (
  data: UpdateProfileInput
): Promise<UserProfile> => {
  const response = await api.patch<ApiResponse<{ user: UserProfile }>>(
    "/settings/profile",
    data
  );

  return response.data.data.user;
};

export const changePassword = async (
  data: ChangePasswordInput
): Promise<void> => {
  await api.patch("/settings/change-password", data);
};
