"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Text, Skeleton } from "@/app/components";
import { getCoaches, createCoach, updateCoach, deleteCoach, type Coach, type CoachFormData } from "../api/coachApi";
import { isOk, type Result } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, X } from "lucide-react";

const TITLES = ["HeadCoach", "AssistantCoach"];
const TITLE_LABELS: Record<string, string> = {
  HeadCoach: "HLV Trưởng",
  AssistantCoach: "HLV Phụ trách",
};

const EMPTY: CoachFormData = {
  fullName: "", title: "AssistantCoach", bio: "", specialization: "",
  yearsOfExperience: 0, certifications: [], achievements: [],
  avatarUrl: "", displayOrder: 0, isActive: true,
};

function CoachModal({ coach, onClose, onSave }: {
  coach: Coach | null;
  onClose: () => void;
  onSave: (data: CoachFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<CoachFormData>(coach ? { ...coach } : EMPTY);
  const [certInput, setCertInput] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key: keyof CoachFormData, val: unknown) => setForm((f) => ({ ...f, [key]: val }));

  const addToArray = (key: "certifications" | "achievements", input: string, setInput: (v: string) => void) => {
    const val = input.trim();
    if (val && !(form[key] as string[]).includes(val)) {
      setForm((f) => ({ ...f, [key]: [...(f[key] as string[]), val] }));
    }
    setInput("");
  };

  const handleSave = async () => {
    if (!form.fullName.trim()) { alert("Tên HLV là bắt buộc"); return; }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between mb-4">
          <Text weight="bold" size="lg">{coach ? "Sửa HLV" : "Thêm HLV"}</Text>
          <button onClick={onClose} className="text-gray-400 text-xl">×</button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Họ tên *</label>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Chức danh</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.title} onChange={(e) => set("title", e.target.value)}>
                {TITLES.map((t) => <option key={t} value={t}>{TITLE_LABELS[t] ?? t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Chuyên môn</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.specialization ?? ""} onChange={(e) => set("specialization", e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Tiểu sử</label>
            <textarea rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
              value={form.bio ?? ""} onChange={(e) => set("bio", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Năm kinh nghiệm</label>
              <input type="number" min={0} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.yearsOfExperience} onChange={(e) => set("yearsOfExperience", parseInt(e.target.value) || 0)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Thứ tự hiển thị</label>
              <input type="number" min={0} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.displayOrder} onChange={(e) => set("displayOrder", parseInt(e.target.value) || 0)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">URL ảnh đại diện</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.avatarUrl ?? ""} onChange={(e) => set("avatarUrl", e.target.value)} />
          </div>
          {/* Certifications */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Chứng chỉ / Bằng cấp</label>
            <div className="flex gap-1 flex-wrap mb-1">
              {form.certifications.map((c) => (
                <span key={c} className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                  {c}<button onClick={() => setForm((f) => ({ ...f, certifications: f.certifications.filter((x) => x !== c) }))}><X size={10} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-1">
              <input className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-primary"
                placeholder="Thêm chứng chỉ..." value={certInput} onChange={(e) => setCertInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addToArray("certifications", certInput, setCertInput); } }} />
              <button onClick={() => addToArray("certifications", certInput, setCertInput)} className="px-2 py-1 bg-primary text-white text-xs rounded-lg">+</button>
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="rounded" />Đang hoạt động</label>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button isLoading={saving} onClick={handleSave}>Lưu</Button>
        </div>
      </div>
    </div>
  );
}

export function CoachManagement() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Coach | "new" | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchCoaches = useCallback(async () => {
    setLoading(true);
    const result = await getCoaches();
    if (isOk(result)) setCoaches(result.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchCoaches(); }, [fetchCoaches]);

  const handleSave = async (data: CoachFormData) => {
    const isEdit = modal !== "new" && modal !== null;
    const result: Result<string | Coach> = isEdit
      ? await updateCoach((modal as Coach).id, data)
      : await createCoach(data);
    if (isOk(result)) { setModal(null); fetchCoaches(); }
    else alert("Lưu thất bại.");
  };

  const handleDelete = async (coach: Coach) => {
    if (!confirm(`Xóa huấn luyện viên "${coach.fullName}"? Hành động này không thể hoàn tác.`)) return;
    setDeleting(coach.id);
    const result = await deleteCoach(coach.id);
    if (isOk(result)) setCoaches((prev) => prev.filter((c) => c.id !== coach.id));
    else alert("Xóa thất bại. Vui lòng thử lại.");
    setDeleting(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Huấn luyện viên</Text>
          <Text size="sm" color="muted">{coaches.length} HLV</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}><Plus size={14} /> Thêm HLV</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="bg-white rounded-xl border p-4"><Skeleton className="h-5 w-2/3 mb-2" /><Skeleton className="h-4 w-full" /></div>)
          : coaches.map((c) => (
            <div key={c.id} className={`bg-white rounded-xl border p-4 flex items-start gap-3 ${!c.isActive ? "opacity-60" : ""}`}>
              {c.avatarUrl
                ? <img src={c.avatarUrl} alt={c.fullName} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                : <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg flex-shrink-0">{c.fullName[0]}</div>
              }
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0 pr-1">
                    <p className="font-semibold text-sm text-gray-900">{c.fullName}</p>
                    <p className="text-xs text-gray-400">{TITLE_LABELS[c.title] ?? c.title} · {c.yearsOfExperience} năm KN</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => setModal(c)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg" title="Sửa"><Edit2 size={13} /></button>
                    <button
                      onClick={() => handleDelete(c)}
                      disabled={deleting === c.id}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-40"
                      title="Xóa"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                {c.specialization && <p className="text-xs text-gray-500 mt-1">{c.specialization}</p>}
              </div>
            </div>
          ))
        }
      </div>
      {modal !== null && (
        <CoachModal coach={modal === "new" ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </div>
  );
}
