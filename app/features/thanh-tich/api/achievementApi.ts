import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Achievement {
  id: string;
  title: string;
  description: string | null;
  achievementDate: string;
  type: "Competition" | "Certification" | "Milestone" | "Award";
  imageUrl: string | null;
  coachId: string | null;
  coachName: string | null;
  participantNames: string | null;
  isFeatured: boolean;
  displayOrder: number;
}

export type AchievementFormData = Omit<Achievement, "id" | "coachName">;

export async function getAchievements(): Promise<Result<Achievement[]>> {
  return apiClient.get<Achievement[]>("/achievements");
}

export async function createAchievement(data: AchievementFormData): Promise<Result<string>> {
  return apiClient.post<string>("/achievements", data);
}

export async function updateAchievement(id: string, data: AchievementFormData): Promise<Result<Achievement>> {
  return apiClient.put<Achievement>(`/achievements/${id}`, data);
}

export async function deleteAchievement(id: string): Promise<Result<null>> {
  return apiClient.delete<null>(`/achievements/${id}`);
}
