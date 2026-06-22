import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Student {
  id: string;
  userId: string | null;
  fullName: string;
  email: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  address: string | null;
  branchId: string | null;
  branchName: string | null;
  currentBeltRank: string | null;
  learningStatus: "active" | "inactive" | "graduated" | "pending";
  classRole: string | null;
  enrollmentDate: string | null;
  avatarUrl: string | null;
  notes: string | null;
}

export interface StudentListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  branchId?: string;
  beltRank?: string;
  learningStatus?: string;
  classRole?: string;
  fromDate?: string;
  toDate?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export type StudentFormData = Omit<Student, "id" | "branchName">;

export async function getStudents(params?: StudentListParams): Promise<Result<PagedResult<Student>>> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.pageSize) query.set("pageSize", String(params.pageSize));
  if (params?.search) query.set("search", params.search);
  if (params?.branchId) query.set("branchId", params.branchId);
  if (params?.beltRank) query.set("beltRank", params.beltRank);
  if (params?.learningStatus) query.set("learningStatus", params.learningStatus);
  if (params?.classRole) query.set("classRole", params.classRole);
  if (params?.fromDate) query.set("fromDate", params.fromDate);
  if (params?.toDate) query.set("toDate", params.toDate);
  return apiClient.get<PagedResult<Student>>(`/students?${query.toString()}`);
}

export async function getStudentById(id: string): Promise<Result<Student>> {
  return apiClient.get<Student>(`/students/${id}`);
}

export async function createStudent(data: StudentFormData): Promise<Result<Student>> {
  return apiClient.post<Student>("/students", data);
}

export async function updateStudent(id: string, data: Partial<StudentFormData>): Promise<Result<Student>> {
  return apiClient.put<Student>(`/students/${id}`, data);
}

export async function deleteStudent(id: string): Promise<Result<void>> {
  return apiClient.delete<void>(`/students/${id}`);
}
