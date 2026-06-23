"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Text, Skeleton } from "@/app/components";
import {
  getAchievements, createAchievement, updateAchievement, deleteAchievement,
  type Achievement, type AchievementFormData,
} from "../api/achievementApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, Trophy, Star } from "lucide-react";

const TYPES = ["Competition", "Certification", "Milestone", "Award"] as const;
const TYPE_LABELS: Record<string, string> = {
  Competition: "Thi đấu",
  Certification: "Chứng chỉ",
  Milestone: "Cột mốc",
  Award: "Giải thưởng",
};

const EMPTY: AchievementFormData = {
  title: "",
  description: null,
  achievementDate: new Date().toISOString().split("T")[0],
  type: "Competition",
  imageUrl: null,
  coachId: null,
  participantNames: null,
  isFeatured: false,
  displayOrder: 0,
};

function AchievementModal({ item, onClose, onSave }: {
  item: Achievement | null;
  onClose: () => void;
  onSave: (data: AchievementFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<AchievementFormData>(
    item
      ? {
          title: item.title,
          description: item.description,
          achievementDate: item.achievementDate.split("T")[0],
          type: item.type,
          imageUrl: item.imageUrl,
          coachId: item.coachId,
          participantNames: item.participantNames,
          isFeatured: item.isFeatured,
          displayOrder: item.displayOrder,
        }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const set = (key: keyof AchievementFormData, val: unknown) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    if (!form.title.trim()) { alert("Tiêu đề là bắt buộc"); return; }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between mb-4">
          <Text weight="bold" size="lg">{item ? "Sửa thành tích" : "Thêm thành tích"}</Text>
          <button onClick={onClose} className="text-gray-400 text-xl">×</button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Tiêu đề *</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Mô tả</label>
            <textarea
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value || null)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Loại</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.type}
                onChange={(e) => set("type", e.target.value)}
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>{TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ngày đạt</label>
              <input
                type="date"
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.achievementDate as string}
                onChange={(e) => set("achievementDate", e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">URL hình ảnh</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.imageUrl ?? ""}
              onChange={(e) => set("imageUrl", e.target.value || null)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Người tham gia</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.participantNames ?? ""}
              onChange={(e) => set("participantNames", e.target.value || null)}
              placeholder="Họ tên, cách nhau bởi dấu phẩy"
            />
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
              checked={form.isFeatured}
              onChange={(e) => set("isFeatured", e.target.checked)}
              className="rounded"
            />
            Nổi bật (hiển thị trên trang chủ)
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

export function AchievementManagement() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Achievement | "new" | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const result = await getAchievements();
    if (isOk(result)) setItems(result.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleSave = async (data: AchievementFormData) => {
    const isEdit = modal !== "new" && modal !== null;
    const result = isEdit
      ? await updateAchievement((modal as Achievement).id, data)
      : await createAchievement(data);
    if (result.isSuccess) { setModal(null); fetchItems(); }
    else alert("Lưu thất bại.");
  };

  const handleDelete = async (item: Achievement) => {
    if (!confirm(`Xóa thành tích "${item.title}"? Hành động này không thể hoàn tác.`)) return;
    setDeleting(item.id);
    const result = await deleteAchievement(item.id);
    if (isOk(result)) setItems((prev) => prev.filter((a) => a.id !== item.id));
    else alert("Xóa thất bại. Vui lòng thử lại.");
    setDeleting(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Thành tích</Text>
          <Text size="sm" color="muted">{items.length} thành tích</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}><Plus size={14} /> Thêm thành tích</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border p-4">
                <Skeleton className="h-5 w-2/3 mb-2" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))
          : items.map((item) => (
              <div key={item.id} className="bg-white rounded-xl border p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                      <Trophy size={16} className="text-amber-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-900 truncate">{item.title}</p>
                      <p className="text-xs text-gray-400">{TYPE_LABELS[item.type]} · {item.achievementDate.split("T")[0]}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.isFeatured && <Star size={12} className="text-amber-400 fill-amber-400" />}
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
                {item.description && (
                  <p className="text-xs text-gray-500 line-clamp-2">{item.description}</p>
                )}
              </div>
            ))
        }
      </div>

      {modal !== null && (
        <AchievementModal
          item={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
