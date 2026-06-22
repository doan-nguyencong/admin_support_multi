"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Skeleton, Text } from "@/app/components";
import { getEnrollments, updateEnrollmentStatus, type CourseEnrollment, type EnrollmentStatus } from "../api/enrollmentApi";
import { isOk } from "@/app/lib/api/result";
import { ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, Award } from "lucide-react";

const PAGE_SIZE = 20;

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  Pending:   { label: "Chờ duyệt", className: "bg-yellow-50 text-yellow-700 border border-yellow-200" },
  Approved:  { label: "Đã duyệt",  className: "bg-green-50 text-green-700 border border-green-200" },
  Rejected:  { label: "Từ chối",   className: "bg-red-50 text-red-700 border border-red-200" },
  Completed: { label: "Hoàn thành",className: "bg-blue-50 text-blue-700 border border-blue-200" },
};

export function EnrollmentManagement() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPage = parseInt(searchParams.get("page") ?? "1", 10);

  const [items, setItems] = useState<CourseEnrollment[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const result = await getEnrollments({ pageNumber: currentPage, pageSize: PAGE_SIZE });
    if (isOk(result)) {
      setItems(result.data.items);
      setTotalCount(result.data.totalCount);
    }
    setLoading(false);
  }, [currentPage]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const goPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", p.toString());
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleStatusChange = async (id: string, status: EnrollmentStatus) => {
    setUpdating(id);
    const result = await updateEnrollmentStatus(id, status);
    if (isOk(result)) {
      setItems((prev) => prev.map((item) => item.id === id ? { ...item, status } : item));
    } else {
      alert("Cập nhật trạng thái thất bại. Vui lòng thử lại.");
    }
    setUpdating(null);
  };

  return (
    <div className="space-y-4">
      <div>
        <Text size="xl" weight="bold">Danh sách Đăng ký học</Text>
        <Text size="sm" color="muted">Tổng: {totalCount} yêu cầu đăng ký</Text>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Học viên", "Điện thoại", "Email", "Khóa học", "Tin nhắn", "Trạng thái", "Ngày đăng ký", "Hành động"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 8 }).map((_, j) => (
                    <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                  ))}</tr>
                ))
                : items.map((item) => {
                  const statusCfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.Pending;
                  const isUpdating = updating === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{item.fullName}</td>
                      <td className="px-4 py-3">
                        <a href={`tel:${item.phone}`} className="text-primary hover:underline">{item.phone}</a>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{item.email ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap">
                          {item.courseName || "Chưa chọn khóa"}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-[160px]">
                        <p className="truncate text-gray-600">{item.message ?? "—"}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap ${statusCfg.className}`}>
                          {statusCfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">{formatDate(item.enrolledAt)}</td>
                      <td className="px-4 py-3">
                        {item.status === "Pending" && (
                          <div className="flex items-center gap-1">
                            <button
                              disabled={isUpdating}
                              onClick={() => handleStatusChange(item.id, "Approved")}
                              title="Duyệt"
                              className="p-1.5 rounded-md hover:bg-green-50 text-green-600 disabled:opacity-40 transition-colors"
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              disabled={isUpdating}
                              onClick={() => handleStatusChange(item.id, "Rejected")}
                              title="Từ chối"
                              className="p-1.5 rounded-md hover:bg-red-50 text-red-500 disabled:opacity-40 transition-colors"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        )}
                        {item.status === "Approved" && (
                          <div className="flex items-center gap-1">
                            <button
                              disabled={isUpdating}
                              onClick={() => handleStatusChange(item.id, "Completed")}
                              title="Đánh dấu hoàn thành"
                              className="p-1.5 rounded-md hover:bg-blue-50 text-blue-600 disabled:opacity-40 transition-colors"
                            >
                              <Award size={16} />
                            </button>
                            <button
                              disabled={isUpdating}
                              onClick={() => handleStatusChange(item.id, "Pending")}
                              title="Đặt lại chờ duyệt"
                              className="p-1.5 rounded-md hover:bg-yellow-50 text-yellow-600 disabled:opacity-40 transition-colors"
                            >
                              <Clock size={16} />
                            </button>
                          </div>
                        )}
                        {(item.status === "Rejected" || item.status === "Completed") && (
                          <button
                            disabled={isUpdating}
                            onClick={() => handleStatusChange(item.id, "Pending")}
                            title="Đặt lại chờ duyệt"
                            className="p-1.5 rounded-md hover:bg-yellow-50 text-yellow-600 disabled:opacity-40 transition-colors"
                          >
                            <Clock size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>

        {!loading && items.length === 0 && (
          <div className="text-center py-12">
            <Text color="muted">Chưa có đăng ký nào</Text>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <Text size="sm" color="muted">Trang {currentPage} / {totalPages} — {totalCount} kết quả</Text>
            <div className="flex items-center gap-1">
              <button disabled={currentPage <= 1} onClick={() => goPage(currentPage - 1)}
                className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed">
                <ChevronLeft size={16} />
              </button>
              <button disabled={currentPage >= totalPages} onClick={() => goPage(currentPage + 1)}
                className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
