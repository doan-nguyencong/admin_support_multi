import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Testimonial {
  id: string;
  authorName: string;
  avatarInitials: string | null;
  avatarColor: string | null;
  role: string | null;
  content: string;
  rating: number;
  source: "Google" | "Facebook";
  reviewDate: string;
  isActive: boolean;
  displayOrder: number;
}

export type TestimonialFormData = Omit<Testimonial, "id">;

export async function getTestimonials(): Promise<Result<Testimonial[]>> {
  return apiClient.get<Testimonial[]>("/testimonials");
}

export async function createTestimonial(data: TestimonialFormData): Promise<Result<string>> {
  return apiClient.post<string>("/testimonials", data);
}

export async function updateTestimonial(id: string, data: TestimonialFormData): Promise<Result<Testimonial>> {
  return apiClient.put<Testimonial>(`/testimonials/${id}`, data);
}

export async function deleteTestimonial(id: string): Promise<Result<null>> {
  return apiClient.delete<null>(`/testimonials/${id}`);
}
