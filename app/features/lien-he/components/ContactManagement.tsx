"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Badge, Skeleton, Text } from "@/app/components";
import { getContacts, type ContactSubmission } from "../api/contactApi";
import { isOk } from "@/app/lib/api/result";
import { Phone, Mail, Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 20;

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function ContactDetailModal({ item, onClose }: { item: ContactSubmission; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <Text weight="bold" size="lg">Chi tiết liên hệ</Text>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="grid gap-3">
          <div><Text size="sm" color="muted">Họ tên</Text><Text weight="bold">{item.fullName}</Text></div>
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-gray-400" />
            <a href={`tel:${item.phone}`} className="text-primary font-medium hover:underline">{item.phone}</a>
          </div>
          {item.email && (
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-gray-400" />
              <a href={`mailto:${item.email}`} className="text-primary font-medium hover:underline">{item.email}</a>
            </div>
          )}
          {item.courseName && (
            <div><Text size="sm" color="muted">Khóa học quan tâm</Text><Text>{item.courseName}</Text></div>
          )}
          <div>
            <Text size="sm" color="muted">Nội dung</Text>
            <p className="text-sm mt-1 whitespace-pre-wrap text-gray-800 bg-gray-50 rounded-lg p-3">{item.message || "—"}</p>
          </div>
          <div className="flex items-center gap-1 text-gray-400">
            <Calendar size={12} />
            <Text size="xs" color="muted">{formatDate(item.createdAt)}</Text>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactManagement() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = parseInt(searchParams.get("page") ?? "1", 10);

  const [items, setItems] = useState<ContactSubmission[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ContactSubmission | null>(null);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const result = await getContacts({ pageNumber: currentPage, pageSize: PAGE_SIZE });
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <Text size="xl" weight="bold">Danh sách Liên hệ</Text>
          <Text size="sm" color="muted">Tổng: {totalCount} liên hệ nhận được từ website</Text>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Họ tên", "Điện thoại", "Email", "Nội dung", "Thời gian", ""].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
                : items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{item.fullName}</td>
                    <td className="px-4 py-3">
                      <a href={`tel:${item.phone}`} className="text-primary hover:underline">{item.phone}</a>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{item.email ?? "—"}</td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="truncate text-gray-600">{item.message || "—"}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setSelected(item)}
                        className="text-primary text-xs hover:underline font-medium"
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <Text size="sm" color="muted">
              Trang {currentPage} / {totalPages} — {totalCount} kết quả
            </Text>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage <= 1}
                onClick={() => goPage(currentPage - 1)}
                className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => goPage(currentPage + 1)}
                className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && <ContactDetailModal item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
