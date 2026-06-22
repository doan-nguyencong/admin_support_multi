import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Course {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  level: string;
  durationMonths: number;
  sessionsPerWeek: number;
  price: number;
  isFree: boolean;
  features: string[];
  thumbnailUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
}

export type CourseFormData = Omit<Course, "id" | "slug">;

export async function getCourses(): Promise<Result<Course[]>> {
  return apiClient.get<Course[]>("/courses");
}

export async function createCourse(data: CourseFormData): Promise<Result<Course>> {
  return apiClient.post<Course>("/courses", data);
}

export async function updateCourse(id: string, data: CourseFormData & { isActive: boolean; displayOrder?: number }): Promise<Result<Course>> {
  return apiClient.put<Course>(`/courses/${id}`, data);
}

export async function deleteCourse(id: string): Promise<Result<null>> {
  return apiClient.delete<null>(`/courses/${id}`);
}
