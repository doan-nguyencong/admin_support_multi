import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Faq {
  id: string;
  question: string;
  answer: string;
  tag: string | null;
  displayOrder: number;
  isActive: boolean;
}

export type FaqFormData = Omit<Faq, "id">;

export async function getFaqs(): Promise<Result<Faq[]>> {
  return apiClient.get<Faq[]>("/faqs");
}

export async function createFaq(data: FaqFormData): Promise<Result<string>> {
  return apiClient.post<string>("/faqs", data);
}

export async function updateFaq(id: string, data: FaqFormData): Promise<Result<Faq>> {
  return apiClient.put<Faq>(`/faqs/${id}`, data);
}

export async function deleteFaq(id: string): Promise<Result<null>> {
  return apiClient.delete<null>(`/faqs/${id}`);
}
