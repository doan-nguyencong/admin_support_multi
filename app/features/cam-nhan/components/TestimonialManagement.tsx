"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Text, Skeleton } from "@/app/components";
import {
  getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial,
  type Testimonial, type TestimonialFormData,
} from "../api/testimonialApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, Star } from "lucide-react";

const SOURCES = ["Google", "Facebook"] as const;

const EMPTY: TestimonialFormData = {
  authorName: "",
  avatarInitials: "",
  avatarColor: "#dc2626",
  role: null,
  content: "",
  rating: 5,
  source: "Google",
  reviewDate: new Date().toISOString().split("T")[0],
  isActive: true,
  displayOrder: 0,
};

function TestimonialModal({ item, onClose, onSave }: {
  item: Testimonial | null;
  onClose: () => void;
  onSave: (data: TestimonialFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<TestimonialFormData>(
    item
      ? {
          authorName: item.authorName,
          avatarInitials: item.avatarInitials,
          avatarColor: item.avatarColor,
          role: item.role,
          content: item.content,
          rating: item.rating,
          source: item.source,
          reviewDate: item.reviewDate.split("T")[0],
          isActive: item.isActive,
          displayOrder: item.displayOrder,
        }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const set = (key: keyof TestimonialFormData, val: unknown) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    if (!form.authorName.trim()) { alert("Tên người đánh giá là bắt buộc"); return; }
    if (!form.content.trim()) { alert("Nội dung đánh giá là bắt buộc"); return; }
    setSaving(true);
    await onSave({ ...form, reviewDate: new Date(form.reviewDate as string).toISOString() });
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 max-w-xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between mb-4">
          <Text weight="bold" size="lg">{item ? "Sửa đánh giá" : "Thêm đánh giá"}</Text>
          <button onClick={onClose} className="text-gray-400 text-xl">×</button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Họ tên *</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.authorName}
                onChange={(e) => set("authorName", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Chữ viết tắt (avatar)</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.avatarInitials ?? ""}
                onChange={(e) => set("avatarInitials", e.target.value)}
                placeholder="VD: MT, TH"
                maxLength={3}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Màu avatar</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  className="h-8 w-10 border border-gray-300 rounded cursor-pointer"
                  value={form.avatarColor ?? "#dc2626"}
                  onChange={(e) => set("avatarColor", e.target.value)}
                />
                <span className="text-xs text-gray-500">{form.avatarColor}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nguồn</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.source as string}
                onChange={(e) => set("source", e.target.value)}
              >
                {SOURCES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Vai trò / Mô tả</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.role ?? ""}
              onChange={(e) => set("role", e.target.value || null)}
              placeholder="VD: Học viên cơ sở Hà Đông"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Nội dung đánh giá *</label>
            <textarea
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
              value={form.content}
              onChange={(e) => set("content", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Đánh giá sao</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.rating}
                onChange={(e) => set("rating", parseInt(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ngày đánh giá</label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.reviewDate as string}
                onChange={(e) => set("reviewDate", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Thứ tự hiển thị</label>
              <input
                type="number"
                min={0}
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.displayOrder}
                onChange={(e) => set("displayOrder", parseInt(e.target.value) || 0)}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
              className="rounded"
            />
            Hiển thị công khai
          </label>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button isLoading={saving} onClick={handleSave}>Lưu</Button>
        </div>
      </div>
    </div>
  );
}

export function TestimonialManagement() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Testimonial | "new" | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const result = await getTestimonials();
    if (isOk(result)) setItems(result.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleSave = async (data: TestimonialFormData) => {
    const isEdit = modal !== "new" && modal !== null;
    const result = isEdit
      ? await updateTestimonial((modal as Testimonial).id, data)
      : await createTestimonial(data);
    if (result.isSuccess) { setModal(null); fetchItems(); }
    else alert("Lưu thất bại.");
  };

  const handleDelete = async (item: Testimonial) => {
    if (!confirm(`Xóa đánh giá của "${item.authorName}"?`)) return;
    setDeleting(item.id);
    const result = await deleteTestimonial(item.id);
    if (isOk(result)) setItems((prev) => prev.filter((t) => t.id !== item.id));
    else alert("Xóa thất bại.");
    setDeleting(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Cảm nhận học viên</Text>
          <Text size="sm" color="muted">{items.length} đánh giá · hiển thị trên trang chủ</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}><Plus size={14} /> Thêm đánh giá</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border p-4">
                <Skeleton className="h-5 w-2/3 mb-2" />
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ))
          : items.map((item) => (
              <div key={item.id} className={`bg-white rounded-xl border p-4 flex flex-col gap-2 ${!item.isActive ? "opacity-60" : ""}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ background: item.avatarColor ?? "#dc2626" }}
                    >
                      {item.avatarInitials ?? item.authorName[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{item.authorName}</p>
                      {item.role && <p className="text-xs text-gray-400">{item.role}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setModal(item)}
                      className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg"
                      title="Sửa"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      disabled={deleting === item.id}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-40"
                      title="Xóa"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} size={12} className="text-amber-400 fill-amber-400" />
                  ))}
                  <span className="text-xs text-gray-400 ml-1">{item.source}</span>
                </div>
                <p className="text-xs text-gray-600 line-clamp-3">{item.content}</p>
              </div>
            ))
        }
      </div>

      {modal !== null && (
        <TestimonialModal
          item={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
