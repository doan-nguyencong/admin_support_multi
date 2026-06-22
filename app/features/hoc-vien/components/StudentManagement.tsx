"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Text, Skeleton } from "@/app/components";
import {
  getStudents, createStudent, updateStudent, deleteStudent,
  type Student, type StudentFormData, type StudentListParams,
} from "../api/studentApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, Search, ChevronLeft, ChevronRight, X } from "lucide-react";

const BELT_RANKS = ["Trắng", "Vàng", "Xanh lá", "Xanh dương", "Đỏ", "Đen"];
const STATUSES = ["active", "inactive", "graduated", "pending"];
const STATUS_LABELS: Record<string, string> = {
  active: "Đang học", inactive: "Nghỉ học", graduated: "Tốt nghiệp", pending: "Chờ xếp lớp",
};
const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-50 text-green-700", inactive: "bg-gray-100 text-gray-500",
  graduated: "bg-blue-50 text-blue-700", pending: "bg-yellow-50 text-yellow-700",
};

const EMPTY: StudentFormData = {
  userId: null, fullName: "", email: null, phone: null,
  dateOfBirth: null, gender: null, address: null,
  branchId: null, currentBeltRank: null, learningStatus: "pending",
  classRole: null, enrollmentDate: null, avatarUrl: null, notes: null,
};

function StudentModal({ student, onClose, onSave }: {
  student: Student | null;
  onClose: () => void;
  onSave: (data: StudentFormData) => Promise<void>;
}) {
  const [form, setForm] = useState<StudentFormData>(student ? { ...student } : EMPTY);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof StudentFormData, val: unknown) => setForm((f) => ({ ...f, [key]: val || null }));

  const handleSave = async () => {
    if (!form.fullName.trim()) { alert("Họ tên là bắt buộc"); return; }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-xl w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between mb-4">
          <Text weight="bold" size="lg">{student ? "Sửa học viên" : "Thêm học viên"}</Text>
          <button onClick={onClose} className="text-gray-400 text-xl">×</button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Họ tên *</label>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Số điện thoại</label>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
              <input type="email" className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ngày sinh</label>
              <input type="date" className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.dateOfBirth ?? ""} onChange={(e) => set("dateOfBirth", e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Giới tính</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.gender ?? ""} onChange={(e) => set("gender", e.target.value)}>
                <option value="">-- Chọn --</option>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Đai/Cấp</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.currentBeltRank ?? ""} onChange={(e) => set("currentBeltRank", e.target.value)}>
                <option value="">-- Chọn --</option>
                {BELT_RANKS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Trạng thái</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.learningStatus} onChange={(e) => setForm((f) => ({ ...f, learningStatus: e.target.value as StudentFormData["learningStatus"] }))}>
                {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Ngày nhập học</label>
              <input type="date" className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.enrollmentDate ?? ""} onChange={(e) => set("enrollmentDate", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Địa chỉ</label>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.address ?? ""} onChange={(e) => set("address", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Ghi chú</label>
              <textarea rows={2} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
                value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
            </div>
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

const PAGE_SIZE = 15;

export function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Student | "new" | null>(null);
  const [params, setParams] = useState<StudentListParams>({ page: 1, pageSize: PAGE_SIZE });
  const [search, setSearch] = useState("");

  const fetchStudents = useCallback(async (p: StudentListParams) => {
    setLoading(true);
    const result = await getStudents(p);
    if (isOk(result)) {
      const data = result.data;
      setStudents(data.items);
      setTotalCount(data.totalCount);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchStudents(params); }, [fetchStudents, params]);

  const setFilter = (key: keyof StudentListParams, val: string) => {
    setParams((p) => ({ ...p, [key]: val || undefined, page: 1 }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParams((p) => ({ ...p, search: search || undefined, page: 1 }));
  };

  const handleSave = async (data: StudentFormData) => {
    const isEdit = modal !== "new" && modal !== null;
    const result = isEdit ? await updateStudent((modal as Student).id, data) : await createStudent(data);
    if (isOk(result)) { setModal(null); fetchStudents(params); }
    else alert("Lưu thất bại.");
  };

  const handleDelete = async (s: Student) => {
    if (!confirm(`Xóa học viên "${s.fullName}"?`)) return;
    const result = await deleteStudent(s.id);
    if (isOk(result)) fetchStudents(params);
    else alert("Xóa thất bại.");
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);
  const currentPage = params.page ?? 1;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Học viên</Text>
          <Text size="sm" color="muted">{totalCount} học viên</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}><Plus size={14} /> Thêm học viên</Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border p-3 flex flex-wrap gap-2 items-center">
        <form onSubmit={handleSearch} className="flex gap-1 flex-1 min-w-[200px]">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
              placeholder="Tìm tên, SĐT, email..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button type="submit" size="sm">Tìm</Button>
          {params.search && (
            <button type="button" onClick={() => { setSearch(""); setParams((p) => ({ ...p, search: undefined, page: 1 })); }}
              className="p-1.5 text-gray-400 hover:text-gray-600"><X size={14} /></button>
          )}
        </form>
        <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-primary"
          value={params.learningStatus ?? ""} onChange={(e) => setFilter("learningStatus", e.target.value)}>
          <option value="">Trạng thái</option>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
        <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-primary"
          value={params.beltRank ?? ""} onChange={(e) => setFilter("beltRank", e.target.value)}>
          <option value="">Đai/Cấp</option>
          {BELT_RANKS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs">Họ tên</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs">Liên hệ</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs">Đai/Cấp</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs">Trạng thái</th>
                <th className="text-left px-4 py-2.5 font-medium text-gray-600 text-xs">Nhập học</th>
                <th className="w-16 px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td></tr>
                ))
                : students.length === 0
                ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400 text-sm">Không có học viên nào</td></tr>
                : students.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {s.avatarUrl
                          ? <img src={s.avatarUrl} alt={s.fullName} className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                          : <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">{s.fullName[0]}</div>
                        }
                        <span className="font-medium text-gray-900 text-sm">{s.fullName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      <div>{s.phone ?? "—"}</div>
                      <div>{s.email ?? ""}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{s.currentBeltRank ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] px-2 py-0.5 rounded-full ${STATUS_COLORS[s.learningStatus]}`}>
                        {STATUS_LABELS[s.learningStatus]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {s.enrollmentDate ? new Date(s.enrollmentDate).toLocaleDateString("vi-VN") : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setModal(s)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg"><Edit2 size={13} /></button>
                        <button onClick={() => handleDelete(s)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t text-sm text-gray-500">
            <span>Trang {currentPage}/{totalPages} · {totalCount} học viên</span>
            <div className="flex gap-1">
              <button disabled={currentPage <= 1} onClick={() => setParams((p) => ({ ...p, page: (p.page ?? 1) - 1 }))}
                className="p-1.5 rounded-lg disabled:opacity-40 hover:bg-gray-100"><ChevronLeft size={16} /></button>
              <button disabled={currentPage >= totalPages} onClick={() => setParams((p) => ({ ...p, page: (p.page ?? 1) + 1 }))}
                className="p-1.5 rounded-lg disabled:opacity-40 hover:bg-gray-100"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      {modal !== null && (
        <StudentModal student={modal === "new" ? null : modal} onClose={() => setModal(null)} onSave={handleSave} />
      )}
    </div>
  );
}
