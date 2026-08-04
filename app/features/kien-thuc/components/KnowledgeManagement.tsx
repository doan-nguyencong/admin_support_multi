"use client";

import { useCallback, useEffect, useState } from "react";
import { Button, Skeleton, Text } from "@/app/components";
import {
  getKnowledgeDocs, createKnowledgeDoc, updateKnowledgeDoc,
  deleteKnowledgeDoc, seedKnowledgeBase, type KnowledgeDoc,
} from "../api/knowledgeApi";
import { isOk } from "@/app/lib/api/result";
import { Plus, Edit2, Trash2, Database, FileText, Brain } from "lucide-react";

// ─── Modal ────────────────────────────────────────────────────────────────────

function DocModal({
  doc,
  onClose,
  onSave,
}: {
  doc: KnowledgeDoc | null;
  onClose: () => void;
  onSave: (data: { title: string; content: string; source: string }) => Promise<void>;
}) {
  const [form, setForm] = useState({
    title: doc?.title ?? "",
    content: doc?.content ?? "",
    source: doc?.source ?? "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.content.trim() || !form.source.trim()) {
      alert("Nội dung và nguồn là bắt buộc");
      return;
    }
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full mx-4 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <Text weight="bold" size="lg">{doc ? "Sửa tài liệu" : "Thêm tài liệu mới"}</Text>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề (tùy chọn)</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="VD: Chính sách học phí 2025"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nguồn *</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              value={form.source}
              onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
              placeholder="VD: website, nội quy CLB, FAQ..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nội dung *</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
              rows={10}
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Nhập nội dung tài liệu để AI học..."
              required
            />
            <p className="text-xs text-gray-400 mt-1">{form.content.length} ký tự</p>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button isLoading={saving} onClick={handleSave}>
            {doc ? "Cập nhật" : "Thêm mới"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function KnowledgeManagement() {
  const [docs, setDocs] = useState<KnowledgeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [modalDoc, setModalDoc] = useState<KnowledgeDoc | "new" | null>(null);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    const result = await getKnowledgeDocs();
    if (isOk(result)) setDocs(result.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchDocs(); }, [fetchDocs]);

  const handleSave = async (data: { title: string; content: string; source: string }) => {
    const isEdit = modalDoc !== "new" && modalDoc !== null;
    const result = isEdit
      ? await updateKnowledgeDoc((modalDoc as KnowledgeDoc).id, data)
      : await createKnowledgeDoc(data);

    if (isOk(result)) {
      setModalDoc(null);
      fetchDocs();
    } else {
      alert("Lưu thất bại. Vui lòng thử lại.");
    }
  };

  const handleDelete = async (doc: KnowledgeDoc) => {
    if (!confirm(`Xóa tài liệu "${doc.title ?? doc.source}"? Hành động không thể hoàn tác.`)) return;
    const result = await deleteKnowledgeDoc(doc.id);
    if (isOk(result)) fetchDocs();
    else alert("Xóa thất bại.");
  };

  const handleSeed = async () => {
    if (!confirm("Seed dữ liệu mặc định vào Knowledge Base? Sẽ bỏ qua nếu đã có sẵn.")) return;
    setSeeding(true);
    const result = await seedKnowledgeBase();
    if (result.isSuccess) {
      alert(`Seed thành công. Hiện có ${result.data.length} tài liệu trong Knowledge Base.`);
      fetchDocs();
    } else {
      alert("Seed thất bại.");
    }
    setSeeding(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <Text size="xl" weight="bold">Knowledge Base AI</Text>
          <Text size="sm" color="muted">
            Quản lý tài liệu để AI chatbot học và trả lời chính xác hơn — {docs.length} tài liệu
          </Text>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" isLoading={seeding} onClick={handleSeed}>
            <Database size={14} />
            Seed mặc định
          </Button>
          <Button size="sm" onClick={() => setModalDoc("new")}>
            <Plus size={14} />
            Thêm tài liệu
          </Button>
        </div>
      </div>

      <div className="grid gap-3">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-4">
              <Skeleton className="h-4 w-1/3 mb-2" />
              <Skeleton className="h-3 w-full mb-1" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))
          : docs.map((doc) => (
            <div key={doc.id} className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText size={14} className="text-primary flex-shrink-0" />
                    <span className="font-medium text-sm text-gray-900 truncate">
                      {doc.title || "Không có tiêu đề"}
                    </span>
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full flex-shrink-0">
                      {doc.source}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-2 ml-5">{doc.content}</p>
                  <p className="text-xs text-gray-400 mt-1 ml-5">
                    {new Date(doc.createdAt).toLocaleDateString("vi-VN")} · {doc.content.length} ký tự
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => setModalDoc(doc)}
                    className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    title="Sửa"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(doc)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Xóa"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        }

        {!loading && docs.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
            <Brain size={40} className="mx-auto text-gray-300 mb-3" />
            <Text color="muted">Chưa có tài liệu nào</Text>
            <Text size="sm" color="muted" className="mt-1">Thêm tài liệu hoặc seed dữ liệu mặc định để bắt đầu</Text>
          </div>
        )}
      </div>

      {modalDoc !== null && (
        <DocModal
          doc={modalDoc === "new" ? null : modalDoc}
          onClose={() => setModalDoc(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
