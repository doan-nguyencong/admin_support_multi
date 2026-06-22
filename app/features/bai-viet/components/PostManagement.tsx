"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Badge, Button, Skeleton, Text } from "@/app/components";
import {
  getPosts, deletePost, publishPost, type Post,
} from "../api/postsApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, Eye, ChevronLeft, ChevronRight, Send } from "lucide-react";
import Link from "next/link";

const PAGE_SIZE = 15;

const STATUS_MAP: Record<string, { label: string; variant: "success" | "warning" | "default" }> = {
  Published: { label: "Đã đăng",  variant: "success" },
  Draft:     { label: "Nháp",     variant: "warning" },
  Archived:  { label: "Lưu trữ", variant: "default" },
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("vi-VN");
}

export function PostManagement() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage  = parseInt(searchParams.get("page") ?? "1", 10);
  const statusFilter = searchParams.get("status") ?? "";

  const [posts, setPosts]         = useState<Post[]>([]);
  const [totalCount, setTotal]    = useState(0);
  const [loading, setLoading]     = useState(true);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    const result = await getPosts({
      pageNumber: currentPage,
      pageSize: PAGE_SIZE,
      ...(statusFilter ? { status: statusFilter } : {}),
    });
    if (isOk(result)) {
      setPosts(result.data.items);
      setTotal(result.data.totalCount);
    }
    setLoading(false);
  }, [currentPage, statusFilter]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const updateParam = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams.toString());
    if (value) p.set(key, value); else p.delete(key);
    if (key !== "page") p.delete("page");
    router.replace(`${pathname}?${p.toString()}`);
  };

  const handlePublish = async (post: Post) => {
    if (!confirm(`Xuất bản bài "${post.title}"?`)) return;
    const result = await publishPost(post.id);
    if (isOk(result)) fetchPosts();
    else alert("Xuất bản thất bại.");
  };

  const handleDelete = async (post: Post) => {
    if (!confirm(`Xóa bài "${post.title}"? Không thể hoàn tác.`)) return;
    const result = await deletePost(post.id);
    if (isOk(result)) fetchPosts();
    else alert("Xóa thất bại.");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Bài viết</Text>
          <Text size="sm" color="muted">Tổng: {totalCount} bài viết</Text>
        </div>
        <Link href="/bai-viet/tao-moi">
          <Button size="sm"><Plus size={14} /> Tạo bài mới</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { label: "Tất cả", value: "" },
          { label: "Đã đăng", value: "Published" },
          { label: "Nháp", value: "Draft" },
          { label: "Lưu trữ", value: "Archived" },
        ].map(({ label, value }) => (
          <button
            key={value}
            onClick={() => updateParam("status", value)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              statusFilter === value
                ? "bg-primary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Tiêu đề", "Danh mục", "Trạng thái", "Ngày đăng", "Lượt xem", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                  ))}</tr>
                ))
                : posts.map((post) => {
                  const st = STATUS_MAP[post.status] ?? STATUS_MAP.Draft;
                  return (
                    <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 max-w-xs">
                        <p className="font-medium text-gray-900 truncate">{post.title}</p>
                        <p className="text-xs text-gray-400 truncate">{post.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{post.categoryName ?? "—"}</td>
                      <td className="px-4 py-3">
                        <Badge variant={st.variant} size="sm">{st.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{formatDate(post.publishedAt ?? post.createdAt)}</td>
                      <td className="px-4 py-3 text-gray-500">{post.viewCount.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Link href={`/bai-viet/${post.id}`} title="Sửa">
                            <button className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                              <Edit2 size={14} />
                            </button>
                          </Link>
                          {post.status === "Draft" && (
                            <button
                              onClick={() => handlePublish(post)}
                              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Xuất bản"
                            >
                              <Send size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(post)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <Text size="sm" color="muted">Trang {currentPage} / {totalPages}</Text>
            <div className="flex gap-1">
              <button disabled={currentPage <= 1} onClick={() => updateParam("page", String(currentPage - 1))}
                className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40">
                <ChevronLeft size={16} />
              </button>
              <button disabled={currentPage >= totalPages} onClick={() => updateParam("page", String(currentPage + 1))}
                className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
