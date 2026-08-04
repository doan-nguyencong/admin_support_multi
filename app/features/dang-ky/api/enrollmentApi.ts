import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface CourseEnrollment {
  id: string;
  courseId: string;
  courseName: string;
  fullName: string;
  phone: string;
  email: string | null;
  message: string | null;
  status: string;
  enrolledAt: string;
}

export interface EnrollmentListResponse {
  items: CourseEnrollment[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export async function getEnrollments(params: { pageNumber?: number; pageSize?: number } = {}): Promise<Result<EnrollmentListResponse>> {
  return apiClient.get<EnrollmentListResponse>("/course-enrollments", {
    params: { pageNumber: params.pageNumber ?? 1, pageSize: params.pageSize ?? 20 },
  });
}

export type EnrollmentStatus = "Pending" | "Approved" | "Rejected" | "Completed";

export async function updateEnrollmentStatus(
  id: string,
  status: EnrollmentStatus,
  adminNotes?: string
): Promise<Result<null>> {
  return apiClient.patch<null>(`/course-enrollments/${id}/status`, { status, adminNotes });
}
