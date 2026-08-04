import { apiClient } from "@/app/lib/api/client";
import { isOk, type Result } from "@/app/lib/api/result";
import { type User, type PaginatedResponse } from "@/app/types/user";
import { type UserQueryParams, type AssignRoleRequest } from "../types/api";

/**
 * Lấy thông tin user hiện tại.
 * Trả về User object (đã unwrap từ ApiResponse) hoặc null nếu lỗi/chưa đăng nhập.
 */
export async function getCurrentUser(): Promise<User | null> {
  const result = await apiClient.get<User>("/users/me");
  if (isOk(result)) return result.data;
  return null;
}

/**
 * Lấy danh sách users với filter và pagination
 * 
 * @example
 * ```ts
 * const result = await getUsers({
 *   pageNumber: 1,
 *   pageSize: 10,
 *   searchTerm: "nguyen",
 *   role: "Student",
 *   status: "Active"
 * });
 * ```
 */
export async function getUsers(
  params: UserQueryParams
): Promise<Result<PaginatedResponse<User>>> {
  return apiClient.get<PaginatedResponse<User>>("/users", {
    params: {
      pageNumber: params.pageNumber,
      pageSize: params.pageSize,
      searchTerm: params.searchTerm,
      role: params.role,
      status: params.status,
    },
  });
}

/**
 * Phân quyền (assign role) cho user
 * 
 * @example
 * ```ts
 * const result = await assignRole("user-id-123", { role: UserRole.SubAdmin });
 * if (isOk(result)) {
 *   console.log("Phân quyền thành công");
 * }
 * ```
 */
export async function assignRole(
  userId: string,
  data: AssignRoleRequest
): Promise<Result<User>> {
  return apiClient.post<User>(`/users/${userId}/assign-role`, data);
}

/**
 * Xóa user
 * 
 * @example
 * ```ts
 * const result = await deleteUser("user-id-123");
 * if (isOk(result)) {
 *   console.log("Xóa user thành công");
 * }
 * ```
 */
export async function deleteUser(userId: string): Promise<Result<void>> {
  return apiClient.delete<void>(`/users/${userId}`);
}

/**
 * Thay đổi trạng thái tài khoản user.
 * Dùng apiClient để được auto token-refresh và Result<T> đúng type.
 */
export async function changeUserStatus(
  userId: string,
  status: "Active" | "Inactive" | "Suspended"
): Promise<Result<null>> {
  return apiClient.patch<null>(`/users/${userId}/status`, { status });
}
