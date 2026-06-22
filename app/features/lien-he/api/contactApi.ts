import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface ContactSubmission {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  courseName: string | null;
  message: string;
  status: string;
  createdAt: string;
}

export interface ContactListResponse {
  items: ContactSubmission[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
}

export interface ContactQueryParams {
  pageNumber?: number;
  pageSize?: number;
}

export async function getContacts(params: ContactQueryParams = {}): Promise<Result<ContactListResponse>> {
  return apiClient.get<ContactListResponse>("/contact", {
    params: {
      pageNumber: params.pageNumber ?? 1,
      pageSize: params.pageSize ?? 20,
    },
  });
}
