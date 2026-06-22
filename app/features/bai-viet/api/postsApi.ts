import { apiClient } from "@/app/lib/api/client";
import { type Result } from "@/app/lib/api/result";

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  featuredImageUrl: string | null;
  thumbnailUrl: string | null;
  status: "Draft" | "Published" | "Archived";
  isFeatured: boolean;
  publishedAt: string | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  authorName: string;
  categoryName: string | null;
  createdAt: string;
}

export interface PostListResponse {
  items: Post[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
}

export interface PostDetail extends Post {
  content: string;
  tags: string[];
  images: Array<{ id: string; imageUrl: string; caption?: string }>;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  excerpt?: string;
  featuredImageUrl?: string;
  categoryId?: string;
  tags: string[];
  imageUrls: string[];
  isFeatured: boolean;
  publishNow: boolean;
}

export interface UpdatePostRequest extends Omit<CreatePostRequest, "publishNow"> {}

export async function getPosts(params: {
  pageNumber?: number;
  pageSize?: number;
  status?: string;
  searchTerm?: string;
}): Promise<Result<PostListResponse>> {
  return apiClient.get<PostListResponse>("/posts", { params });
}

export async function getPostById(id: string): Promise<Result<PostDetail>> {
  return apiClient.get<PostDetail>(`/posts/${id}`);
}

export async function createPost(data: CreatePostRequest): Promise<Result<string>> {
  return apiClient.post<string>("/posts", data);
}

export async function updatePost(id: string, data: UpdatePostRequest): Promise<Result<PostDetail>> {
  return apiClient.put<PostDetail>(`/posts/${id}`, data);
}

export async function publishPost(id: string): Promise<Result<PostDetail>> {
  return apiClient.post<PostDetail>(`/posts/${id}/publish`);
}

export async function deletePost(id: string): Promise<Result<void>> {
  return apiClient.delete<void>(`/posts/${id}`);
}

export async function uploadImage(file: File): Promise<Result<{ url: string }>> {
  const formData = new FormData();
  formData.append("file", file);
  // Do NOT pass Content-Type manually — apiClient detects FormData and lets
  // the browser set it automatically (including the required multipart boundary).
  return apiClient.post<{ url: string }>("/media/upload", formData);
}
