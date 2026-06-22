"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Text, Skeleton } from "@/app/components";
import { getCourses, createCourse, updateCourse, deleteCourse, type Course, type CourseFormData } from "../api/courseAdminApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, X } from "lucide-react";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const EMPTY: CourseFormData = {
  name: "", description: "", level: "Beginner",
  durationMonths: 3, sessionsPerWeek: 3,
  price: 0, isFree: false, features: [], thumbnailUrl: "", isFeatured: false, isActive: true,
};

function CourseModal({ course, onClose, onSave }: {
  course: Course | null;
  onClose: () => void;
  onSave: (data: CourseFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<CourseFormData>(course ? { ...course } : EMPTY);
  const [featureInput, setFeatureInput] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key: keyof CourseFormData, val: unknown) => setForm((f) => ({ ...f, [key]: val }));

  const addFeature = () => {
    const f = featureInput.trim();
    if (f && !form.features.includes(f)) setForm((prev) => ({ ...prev, features: [...prev.features, f] }));
    setFeatureInput("");
  };

  const handleSave = async () => {
    if (!form.name.trim()) { alert("Tên khóa học là bắt buộc"); return; }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between mb-4">
          <Text weight="bold" size="lg">{course ? "Sửa khóa học" : "Thêm khóa học"}</Text>
          <button onClick={onClose} className="text-gray-400 text-xl">×</button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Tên khóa học *</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Mô tả</label>
            <textarea rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
              value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Cấp độ</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.level} onChange={(e) => set("level", e.target.value)}>
                {LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Thời gian (tháng)</label>
              <input type="number" min={1} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.durationMonths} onChange={(e) => set("durationMonths", parseInt(e.target.value) || 1)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Buổi/tuần</label>
              <input type="number" min={1} max={7} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.sessionsPerWeek} onChange={(e) => set("sessionsPerWeek", parseInt(e.target.value) || 1)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Học phí (VNĐ)</label>
              <input type="number" min={0} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.price} onChange={(e) => set("price", parseInt(e.target.value) || 0)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">URL ảnh thumbnail</label>
            <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.thumbnailUrl ?? ""} onChange={(e) => set("thumbnailUrl", e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Tính năng / Quyền lợi</label>
            <div className="flex gap-1 flex-wrap mb-2">
              {form.features.map((f) => (
                <span key={f} className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                  {f}<button onClick={() => setForm((prev) => ({ ...prev, features: prev.features.filter((x) => x !== f) }))}><X size={10} /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-1">
              <input className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-primary"
                placeholder="Thêm tính năng..." value={featureInput} onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addFeature(); } }} />
              <button onClick={addFeature} className="px-2 py-1 bg-primary text-white text-xs rounded-lg">+</button>
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={form.isFree} onChange={(e) => set("isFree", e.target.checked)} className="rounded" />Miễn phí</label>
            <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={form.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} className="rounded" />Nổi bật</label>
            <label className="flex items-center gap-2 cursor-pointer text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="rounded" />Hoạt động</label>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button isLoading={saving} onClick={handleSave}>Lưu</Button>
        </div>
      </div>
    </div>
  );
}

export function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Course | "new" | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    const result = await getCourses();
    if (isOk(result)) setCourses(result.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  const handleSave = async (data: CourseFormData) => {
    const isEdit = modal !== "new" && modal !== null;
    const result = isEdit
      ? await updateCourse((modal as Course).id, { ...data, isActive: data.isActive ?? true })
      : await createCourse(data);
    if (isOk(result)) { setModal(null); fetchCourses(); }
    else alert("Lưu thất bại.");
  };

  const handleDelete = async (course: Course) => {
    if (!confirm(`Xóa khóa học "${course.name}"? Hành động này không thể hoàn tác.`)) return;
    setDeleting(course.id);
    const result = await deleteCourse(course.id);
    if (isOk(result)) setCourses((prev) => prev.filter((c) => c.id !== course.id));
    else alert("Xóa thất bại. Vui lòng thử lại.");
    setDeleting(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Khóa học</Text>
          <Text size="sm" color="muted">{courses.length} khóa học</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}><Plus size={14} /> Thêm khóa học</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="bg-white rounded-xl border p-4"><Skeleton className="h-5 w-2/3 mb-2" /><Skeleton className="h-4 w-full" /></div>)
          : courses.map((c) => (
            <div key={c.id} className={`bg-white rounded-xl border p-4 ${!c.isActive ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0 pr-2">
                  <p className="font-semibold text-sm text-gray-900">{c.name}</p>
                  <p className="text-xs text-gray-400">{c.level} · {c.durationMonths} tháng · {c.sessionsPerWeek} buổi/tuần</p>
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
              <p className="text-xs text-gray-500 line-clamp-2 mb-2">{c.description}</p>
              <p className="text-sm font-semibold text-primary">{c.isFree ? "Miễn phí" : `${c.price.toLocaleString("vi-VN")}đ`}</p>
            </div>
          ))
        }
      </div>
      {modal !== null && (
        <CourseModal course={modal === "new" ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </div>
  );
}
