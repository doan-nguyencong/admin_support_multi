import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface KnowledgeDoc {
  id: string;
  title: string | null;
  content: string;
  source: string;
  createdAt: string;
}

export interface CreateKnowledgeDocRequest {
  content: string;
  source: string;
  title?: string;
}

export async function getKnowledgeDocs(): Promise<Result<KnowledgeDoc[]>> {
  return apiClient.get<KnowledgeDoc[]>("/knowledge-base");
}

export async function createKnowledgeDoc(data: CreateKnowledgeDocRequest): Promise<Result<KnowledgeDoc>> {
  return apiClient.post<KnowledgeDoc>("/knowledge-base", data);
}

export async function updateKnowledgeDoc(id: string, data: CreateKnowledgeDocRequest): Promise<Result<KnowledgeDoc>> {
  return apiClient.put<KnowledgeDoc>(`/knowledge-base/${id}`, data);
}

export async function deleteKnowledgeDoc(id: string): Promise<Result<void>> {
  return apiClient.delete<void>(`/knowledge-base/${id}`);
}

export async function seedKnowledgeBase(): Promise<Result<{ seededCount: number }>> {
  return apiClient.post<{ seededCount: number }>("/knowledge-base/seed");
}
