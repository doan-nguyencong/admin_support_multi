import { apiClient } from "@/app/lib/api/client";
import { isOk } from "@/app/lib/api/result";

export interface DashboardStats {
  totalUsers: number;
  totalContacts: number;
  totalEnrollments: number;
  pendingChats: number;
}

async function fetchCount(endpoint: string): Promise<number> {
  const result = await apiClient.get<{ items: unknown[]; totalCount: number }>(endpoint, {
    params: { pageNumber: 1, pageSize: 1 },
  });
  if (isOk(result)) return result.data.totalCount ?? 0;
  return 0;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [totalUsers, totalContacts, totalEnrollments, pendingChatResult] = await Promise.all([
    fetchCount("/users"),
    fetchCount("/contact"),
    fetchCount("/course-enrollments"),
    apiClient.get<{ count: number }>("/admin/pending-count"),
  ]);

  const pendingChats = isOk(pendingChatResult) ? pendingChatResult.data.count : 0;

  return { totalUsers, totalContacts, totalEnrollments, pendingChats };
}
