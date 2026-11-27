
import api from "./api";

import {
  Activity,
  CreateActivityInput,
  UpdateActivityInput,
  ActivitiesResponse,
} from "@/types/activity";

interface ActivityResponse {
  success: boolean;
  message: string;
  data: {
    activity: Activity;
  };
}

interface ActivitiesListResponse {
  success: boolean;
  message: string;
  data: ActivitiesResponse;
}

// Get all activities
export const getAllActivities = async (): Promise<Activity[]> => {
  const response = await api.get<ActivitiesListResponse>("/activities");

  return response.data.data.activities;
};

// Get activity by ID
export const getActivityById = async (
  id: string
): Promise<Activity> => {
  const response = await api.get<ActivityResponse>(
    `/activities/${id}`
  );

  return response.data.data.activity;
};

// Create activity
export const createActivity = async (
  data: CreateActivityInput
): Promise<Activity> => {
  const response = await api.post<ActivityResponse>(
    "/activities",
    data
  );

  return response.data.data.activity;
};

// Update activity
export const updateActivity = async (
  id: string,
  data: UpdateActivityInput
): Promise<Activity> => {
  const response = await api.patch<ActivityResponse>(
    `/activities/${id}`,
    data
  );

  return response.data.data.activity;
};

// Delete activity
export const deleteActivity = async (
  id: string
): Promise<void> => {
  await api.delete(`/activities/${id}`);
};
