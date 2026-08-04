import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Coach {
  id: string;
  fullName: string;
  title: string;
  bio: string | null;
  specialization: string | null;
  yearsOfExperience: number;
  certifications: string[];
  achievements: string[];
  avatarUrl: string | null;
  displayOrder: number;
  isActive: boolean;
}

export type CoachFormData = Omit<Coach, "id">;

export async function getCoaches(): Promise<Result<Coach[]>> {
  return apiClient.get<Coach[]>("/coaches");
}

export async function createCoach(data: CoachFormData): Promise<Result<string>> {
  return apiClient.post<string>("/coaches", data);
}

export async function updateCoach(id: string, data: CoachFormData): Promise<Result<Coach>> {
  return apiClient.put<Coach>(`/coaches/${id}`, data);
}

export async function deleteCoach(id: string): Promise<Result<null>> {
  return apiClient.delete<null>(`/coaches/${id}`);
}
