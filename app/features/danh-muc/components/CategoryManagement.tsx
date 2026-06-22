"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Text, Skeleton } from "@/app/components";
import {
  getCategories, createCategory, updateCategory, deleteCategory,
  type Category, type CreateCategoryDto,
} from "../api/categoryApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, ChevronRight, X } from "lucide-react";

const EMPTY: CreateCategoryDto = { name: "", description: null, parentId: null, displayOrder: 0, isActive: true };

function CategoryModal({ category, allCategories, onClose, onSave }: {
  category: Category | null;
  allCategories: Category[];
  onClose: () => void;
  onSave: (data: CreateCategoryDto) => Promise<void>;
}) {
  const [form, setForm] = useState<CreateCategoryDto>(
    category ? { name: category.name, description: category.description, parentId: category.parentId, displayOrder: category.displayOrder, isActive: category.isActive }
             : EMPTY
  );
  const [saving, setSaving] = useState(false);
  const set = (key: keyof CreateCategoryDto, val: unknown) => setForm((f) => ({ ...f, [key]: val }));

  const parentOptions = allCategories.filter((c) => c.id !== category?.id);

  const handleSave = async () => {
    if (!form.name.trim()) { alert("Tên danh mục là bắt buộc"); return; }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between mb-4">
          <Text weight="bold" size="lg">{category ? "Sửa danh mục" : "Thêm danh mục"}</Text>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Tên danh mục *</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Mô tả</label>
            <textarea
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm resize-none focus:outline-none focus:border-primary"
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value || null)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Danh mục cha</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-primary"
                value={form.parentId ?? ""}
                onChange={(e) => set("parentId", e.target.value || null)}
              >
                <option value="">— Không có —</option>
                {parentOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Thứ tự</label>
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
            <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="rounded" />
            Đang hoạt động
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

function CategoryRow({ category, depth, allCategories, onEdit, onDelete, deleting }: {
  category: Category;
  depth: number;
  allCategories: Category[];
  onEdit: (c: Category) => void;
  onDelete: (c: Category) => void;
  deleting: string | null;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = category.children.length > 0;

  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3">
          <div className="flex items-center gap-1" style={{ paddingLeft: `${depth * 20}px` }}>
            {hasChildren ? (
              <button onClick={() => setExpanded(!expanded)} className="text-gray-400 hover:text-gray-600 transition-transform" style={{ transform: expanded ? "rotate(90deg)" : undefined }}>
                <ChevronRight size={14} />
              </button>
            ) : <span className="w-[14px]" />}
            <span className="font-medium text-sm text-gray-900">{category.name}</span>
          </div>
        </td>
        <td className="px-4 py-3 text-xs text-gray-400 font-mono">{category.slug}</td>
        <td className="px-4 py-3 text-xs text-gray-500 max-w-[200px] truncate">{category.description ?? "—"}</td>
        <td className="px-4 py-3 text-center text-xs text-gray-500">{category.postCount}</td>
        <td className="px-4 py-3 text-center">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${category.isActive ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-400"}`}>
            {category.isActive ? "Hoạt động" : "Ẩn"}
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-1">
            <button onClick={() => onEdit(category)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg" title="Sửa">
              <Edit2 size={13} />
            </button>
            <button
              onClick={() => onDelete(category)}
              disabled={deleting === category.id}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-40"
              title="Xóa"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </td>
      </tr>
      {expanded && hasChildren && category.children.map((child) => (
        <CategoryRow
          key={child.id}
          category={child}
          depth={depth + 1}
          allCategories={allCategories}
          onEdit={onEdit}
          onDelete={onDelete}
          deleting={deleting}
        />
      ))}
    </>
  );
}

export function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [flat, setFlat] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const result = await getCategories(true);
    if (isOk(result)) {
      setCategories(result.data);
      const flatList: Category[] = [];
      const flatten = (items: Category[]) => { items.forEach((c) => { flatList.push(c); flatten(c.children); }); };
      flatten(result.data);
      setFlat(flatList);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleSave = async (data: CreateCategoryDto) => {
    if (modal === "new") {
      const result = await createCategory(data);
      if (isOk(result)) { setModal(null); fetchCategories(); }
      else alert("Tạo thất bại.");
    } else if (modal) {
      const result = await updateCategory(modal.id, data);
      if (isOk(result)) { setModal(null); fetchCategories(); }
      else alert("Cập nhật thất bại.");
    }
  };

  const handleDelete = async (category: Category) => {
    const msg = category.children.length > 0
      ? `Xóa danh mục "${category.name}" và ${category.children.length} danh mục con? Hành động này không thể hoàn tác.`
      : `Xóa danh mục "${category.name}"?`;
    if (!confirm(msg)) return;
    setDeleting(category.id);
    const result = await deleteCategory(category.id);
    if (isOk(result)) fetchCategories();
    else alert("Xóa thất bại. Vui lòng thử lại.");
    setDeleting(null);
  };

  const totalCount = flat.length;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Quản lý Danh mục</Text>
          <Text size="sm" color="muted">{totalCount} danh mục</Text>
        </div>
        <Button size="sm" onClick={() => setModal("new")}><Plus size={14} /> Thêm danh mục</Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Tên", "Slug", "Mô tả", "Bài viết", "Trạng thái", "Hành động"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                  ))}</tr>
                ))
                : categories.map((c) => (
                  <CategoryRow
                    key={c.id}
                    category={c}
                    depth={0}
                    allCategories={flat}
                    onEdit={(cat) => setModal(cat)}
                    onDelete={handleDelete}
                    deleting={deleting}
                  />
                ))
              }
            </tbody>
          </table>
        </div>
        {!loading && categories.length === 0 && (
          <div className="text-center py-12">
            <Text color="muted">Chưa có danh mục nào</Text>
          </div>
        )}
      </div>

      {modal !== null && (
        <CategoryModal
          category={modal === "new" ? null : modal}
          allCategories={flat}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
