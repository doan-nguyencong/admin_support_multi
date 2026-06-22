import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  parentName: string | null;
  displayOrder: number;
  isActive: boolean;
  postCount: number;
  children: Category[];
}

export interface CreateCategoryDto {
  name: string;
  description: string | null;
  parentId: string | null;
  displayOrder: number;
  isActive: boolean;
}

export type UpdateCategoryDto = CreateCategoryDto;

export async function getCategories(includeChildren = true): Promise<Result<Category[]>> {
  return apiClient.get<Category[]>("/categories", { params: { includeChildren } });
}

export async function createCategory(data: CreateCategoryDto): Promise<Result<string>> {
  return apiClient.post<string>("/categories", data);
}

export async function updateCategory(id: string, data: UpdateCategoryDto): Promise<Result<Category>> {
  return apiClient.put<Category>(`/categories/${id}`, data);
}

export async function deleteCategory(id: string): Promise<Result<null>> {
  return apiClient.delete<null>(`/categories/${id}`);
}
