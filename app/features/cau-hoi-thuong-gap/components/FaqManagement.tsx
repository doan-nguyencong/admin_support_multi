"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Text, Skeleton } from "@/app/components";
import {
  getFaqs, createFaq, updateFaq, deleteFaq,
  type Faq, type FaqFormData,
} from "../api/faqApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, ChevronDown, ChevronUp } from "lucide-react";

const EMPTY: FaqFormData = {
  question: "",
  answer: "",
  tag: null,
  displayOrder: 0,
  isActive: true,
};

function FaqModal({ item, onClose, onSave }: {
  item: Faq | null;
  onClose: () => void;
  onSave: (data: FaqFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<FaqFormData>(
    item
      ? { question: item.question, answer: item.answer, tag: item.tag, displayOrder: item.displayOrder, isActive: item.isActive }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);

  const set = (key: keyof FaqFormData, val: unknown) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    if (!form.question.trim()) { alert("Câu hỏi là bắt buộc"); return; }
    if (!form.answer.trim()) { alert("Câu trả lời là bắt buộc"); return; }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 max-w-xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between mb-4">
          <Text weight="bold" size="lg">{item ? "Sửa câu hỏi" : "Thêm câu hỏi"}</Text>
          <button onClick={onClose} className="text-gray-400 text-xl">×</button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Câu hỏi *</label>
            <textarea
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
              value={form.question}
              onChange={(e) => set("question", e.target.value)}
              placeholder="Ví dụ: Tôi chưa biết gì về võ thuật, có học được không?"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Câu trả lời *</label>
            <textarea
              rows={5}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
              value={form.answer}
              onChange={(e) => set("answer", e.target.value)}
              placeholder="Câu trả lời chi tiết..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Nhãn (tag)</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.tag ?? ""}
                onChange={(e) => set("tag", e.target.value || null)}
                placeholder="Ví dụ: Học phí, An toàn"
              />
            </div>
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

export function FaqManagement() {
  const [items, setItems] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Faq | "new" | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const result = await getFaqs();
    if (isOk(result)) setItems(result.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleSave = async (data: FaqFormData) => {
    const isEdit = modal !== "new" && modal !== null;
    const result = isEdit
      ? await updateFaq((modal as Faq).id, data)
      : await createFaq(data);
    if (result.isSuccess) { setModal(null); fetchItems(); }
    else alert("Lưu thất bại.");
  };

  const handleDelete = async (item: Faq) => {
    if (!confirm(`Xóa câu hỏi này? Hành động này không thể hoàn tác.`)) return;
    setDeleting(item.id);
    const result = await deleteFaq(item.id);
    if (isOk(result)) setItems((prev) => prev.filter((f) => f.id !== item.id));
    else alert("Xóa thất bại.");
    setDeleting(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý FAQ</Text>
          <Text size="sm" color="muted">{items.length} câu hỏi · hiển thị trên trang chủ</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}><Plus size={14} /> Thêm câu hỏi</Button>
      </div>

      <div className="space-y-2">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border p-4">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </div>
            ))
          : items.map((item) => (
              <div key={item.id} className={`bg-white rounded-xl border overflow-hidden ${!item.isActive ? "opacity-60" : ""}`}>
                <div className="flex items-center justify-between px-4 py-3">
                  <button
                    className="flex-1 text-left text-sm font-medium text-gray-800 pr-4"
                    onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                  >
                    <span className="flex items-center gap-2">
                      {expanded === item.id ? <ChevronUp size={14} className="text-gray-400 shrink-0" /> : <ChevronDown size={14} className="text-gray-400 shrink-0" />}
                      {item.question}
                      {item.tag && (
                        <span className="ml-2 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-normal shrink-0">{item.tag}</span>
                      )}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-xs text-gray-400 mr-1">#{item.displayOrder}</span>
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
                {expanded === item.id && (
                  <div className="px-4 pb-3 text-sm text-gray-600 border-t pt-3 bg-gray-50">{item.answer}</div>
                )}
              </div>
            ))
        }
      </div>

      {modal !== null && (
        <FaqModal
          item={modal === "new" ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
