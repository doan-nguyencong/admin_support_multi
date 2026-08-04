import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

// ── Types ────────────────────────────────────────────────────────────────────

export interface BranchCoachSummary {
  coachId: string;
  fullName: string;
  avatarUrl: string | null;
  title: string;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  shortName: string | null;
  address: string | null;
  area: string | null;
  thumbnail: string | null;
  latitude: number | null;
  longitude: number | null;
  schedule: string | null;
  fee: string | null;
  isFree: boolean;
  description: string | null;
  isActive: boolean;
  activeStudentCount: number;
  coaches: BranchCoachSummary[];
}

export interface BranchGalleryItem {
  id: string;
  mediaUrl: string;
  mediaType: "Image" | "Video";
  caption: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface BranchDetail extends Branch {
  galleries: BranchGalleryItem[];
  studentLeaders: { studentId: string; studentCode: string; fullName: string; role: string }[];
}

export interface CoachOption {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  title: string;
  isActive: boolean;
}

export interface BranchListResponse {
  items: Branch[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
}

export type BranchFormData = Omit<Branch, "id" | "activeStudentCount" | "coaches">;

// ── Branch CRUD ──────────────────────────────────────────────────────────────

export async function getBranches(params?: {
  pageNumber?: number;
  pageSize?: number;
  searchTerm?: string;
  isActive?: boolean;
}): Promise<Result<BranchListResponse>> {
  return apiClient.get<BranchListResponse>("/branches", {
    params: { pageNumber: 1, pageSize: 50, ...params },
  });
}

export async function getBranchDetail(id: string): Promise<Result<BranchDetail>> {
  return apiClient.get<BranchDetail>(`/branches/${id}`);
}

export async function createBranch(data: BranchFormData): Promise<Result<string>> {
  return apiClient.post<string>("/branches", data);
}

export async function updateBranch(id: string, data: BranchFormData): Promise<Result<boolean>> {
  return apiClient.put<boolean>(`/branches/${id}`, data);
}

export async function deleteBranch(id: string): Promise<Result<boolean>> {
  return apiClient.delete<boolean>(`/branches/${id}`);
}

// ── Gallery ──────────────────────────────────────────────────────────────────

export async function addGalleryItem(
  branchId: string,
  data: { mediaUrl: string; mediaType: string; caption?: string; displayOrder?: number }
): Promise<Result<BranchGalleryItem>> {
  return apiClient.post<BranchGalleryItem>(`/branches/${branchId}/gallery`, data);
}

export async function updateGalleryItem(
  branchId: string,
  galleryId: string,
  data: { caption?: string; displayOrder: number; isActive: boolean }
): Promise<Result<BranchGalleryItem>> {
  return apiClient.put<BranchGalleryItem>(`/branches/${branchId}/gallery/${galleryId}`, data);
}

export async function removeGalleryItem(branchId: string, galleryId: string): Promise<Result<void>> {
  return apiClient.delete<void>(`/branches/${branchId}/gallery/${galleryId}`);
}

// ── Coach assignment ─────────────────────────────────────────────────────────

export async function assignCoach(
  branchId: string,
  data: { coachId: string; title: string }
): Promise<Result<BranchCoachSummary>> {
  return apiClient.post<BranchCoachSummary>(`/branches/${branchId}/coaches`, data);
}

export async function updateCoachTitle(
  branchId: string,
  coachId: string,
  title: string
): Promise<Result<boolean>> {
  return apiClient.patch<boolean>(`/branches/${branchId}/coaches/${coachId}`, { title });
}

export async function removeCoach(branchId: string, coachId: string): Promise<Result<void>> {
  return apiClient.delete<void>(`/branches/${branchId}/coaches/${coachId}`);
}

// ── Coach list (for assignment search) ──────────────────────────────────────

export async function getAvailableCoaches(): Promise<Result<CoachOption[]>> {
  return apiClient.get<CoachOption[]>("/coaches", { params: { isActive: true } });
}

// ── Media upload ─────────────────────────────────────────────────────────────

export async function uploadMedia(file: File): Promise<Result<{ url: string; thumbnailUrl: string | null; fileName: string; fileSize: number }>> {
  const form = new FormData();
  form.append("file", file);
  return apiClient.post<{ url: string; thumbnailUrl: string | null; fileName: string; fileSize: number }>("/media/upload", form);
}
