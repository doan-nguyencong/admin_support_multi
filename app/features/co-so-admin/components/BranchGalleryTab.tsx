"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Plus, Trash2, Image as ImageIcon, Video, Upload, Loader2, ChevronUp, ChevronDown } from "lucide-react";
import { Button, Alert, Input, Spinner } from "@/app/components";
import {
  addGalleryItem,
  removeGalleryItem,
  updateGalleryItem,
  uploadMedia,
  type BranchGalleryItem,
} from "../api/branchAdminApi";
import { isOk } from "@/app/lib/api/result";

interface Props {
  branchId: string;
  gallery: BranchGalleryItem[];
  onRefresh: () => Promise<void>;
}

export function BranchGalleryTab({ branchId, gallery, onRefresh }: Props) {
  const [uploading, setUploading] = useState(false);
  const [addUrl, setAddUrl] = useState("");
  const [addCaption, setAddCaption] = useState("");
  const [addType, setAddType] = useState<"Image" | "Video">("Image");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const sorted = [...gallery].sort((a, b) => a.displayOrder - b.displayOrder);

  const clearMessages = () => { setError(null); setSuccess(null); };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    clearMessages();
    const res = await uploadMedia(file);
    if (isOk(res)) {
      setAddUrl(res.data.url);
      setAddType(res.data.fileType?.startsWith("video") ? "Video" : "Image");
    } else {
      setError("Upload thất bại. Vui lòng dùng URL trực tiếp.");
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleAdd = async () => {
    if (!addUrl.trim()) { setError("Vui lòng nhập URL hoặc upload ảnh."); return; }
    clearMessages();
    const res = await addGalleryItem(branchId, {
      mediaUrl: addUrl.trim(),
      mediaType: addType,
      caption: addCaption.trim() || undefined,
      displayOrder: gallery.length + 1,
    });
    if (isOk(res)) {
      setAddUrl("");
      setAddCaption("");
      setSuccess("Đã thêm ảnh vào gallery.");
      await onRefresh();
    } else {
      setError("Thêm ảnh thất bại. Vui lòng thử lại.");
    }
  };

  const handleDelete = async (item: BranchGalleryItem) => {
    if (!confirm(`Xóa ảnh "${item.caption ?? item.mediaUrl}"?`)) return;
    setDeletingId(item.id);
    clearMessages();
    const res = await removeGalleryItem(branchId, item.id);
    if (isOk(res)) {
      setSuccess("Đã xóa ảnh khỏi gallery.");
      await onRefresh();
    } else {
      setError("Xóa ảnh thất bại.");
    }
    setDeletingId(null);
  };

  const handleMove = async (item: BranchGalleryItem, direction: "up" | "down") => {
    const idx = sorted.indexOf(item);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const swapItem = sorted[swapIdx];
    clearMessages();
    await Promise.all([
      updateGalleryItem(branchId, item.id, { caption: item.caption ?? undefined, displayOrder: swapItem.displayOrder, isActive: item.isActive }),
      updateGalleryItem(branchId, swapItem.id, { caption: swapItem.caption ?? undefined, displayOrder: item.displayOrder, isActive: swapItem.isActive }),
    ]);
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Add new item */}
      <div className="rounded-xl border border-dashed border-border p-4 space-y-3 bg-background-muted/30">
        <p className="text-sm font-medium text-text">Thêm ảnh / video mới</p>

        {/* File upload OR URL input */}
        <div className="flex gap-2">
          <Input
            placeholder="URL ảnh hoặc video..."
            value={addUrl}
            onChange={(e) => setAddUrl(e.target.value)}
            className="flex-1"
          />
          <label className="flex items-center gap-1.5 cursor-pointer px-3 h-10 rounded-md border border-border text-sm text-text-muted hover:border-primary hover:text-primary transition-colors">
            {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            Upload
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              className="sr-only"
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </label>
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Mô tả ảnh (không bắt buộc)"
            value={addCaption}
            onChange={(e) => setAddCaption(e.target.value)}
            className="flex-1"
          />
          <select
            value={addType}
            onChange={(e) => setAddType(e.target.value as "Image" | "Video")}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          >
            <option value="Image">Ảnh</option>
            <option value="Video">Video</option>
          </select>
          <Button size="sm" onClick={handleAdd} disabled={uploading || !addUrl.trim()}>
            <Plus size={14} />
            Thêm
          </Button>
        </div>

        {addUrl && addType === "Image" && (
          <div className="relative h-28 w-28 overflow-hidden rounded-lg border">
            <Image src={addUrl} alt="preview" fill className="object-cover" unoptimized />
          </div>
        )}
      </div>

      {/* Gallery grid */}
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-text-muted">
          <ImageIcon size={36} className="opacity-30" />
          <p className="text-sm">Chưa có ảnh nào trong gallery.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((item, idx) => (
            <div key={item.id} className={`relative group rounded-xl border overflow-hidden ${!item.isActive ? "opacity-50" : ""}`}>
              {/* Media preview */}
              <div className="relative aspect-square bg-gray-100">
                {item.mediaType === "Image" ? (
                  <Image
                    src={item.mediaUrl}
                    alt={item.caption ?? `Ảnh ${idx + 1}`}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Video size={32} className="text-gray-400" />
                  </div>
                )}

                {/* Type badge */}
                <span className="absolute top-1.5 left-1.5 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded">
                  {item.mediaType === "Image" ? "Ảnh" : "Video"}
                </span>
              </div>

              {/* Caption + order */}
              <div className="p-2">
                <p className="text-xs text-text-muted truncate">{item.caption || "—"}</p>
                <p className="text-[10px] text-text-muted">Thứ tự: {item.displayOrder}</p>
              </div>

              {/* Actions overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-end justify-between p-1.5">
                <div className="flex gap-1">
                  <button
                    onClick={() => handleMove(item, "up")}
                    disabled={idx === 0}
                    className="p-1 bg-white/80 rounded hover:bg-white disabled:opacity-30"
                    title="Di lên"
                  >
                    <ChevronUp size={12} />
                  </button>
                  <button
                    onClick={() => handleMove(item, "down")}
                    disabled={idx === sorted.length - 1}
                    className="p-1 bg-white/80 rounded hover:bg-white disabled:opacity-30"
                    title="Di xuống"
                  >
                    <ChevronDown size={12} />
                  </button>
                </div>
                <button
                  onClick={() => handleDelete(item)}
                  disabled={deletingId === item.id}
                  className="p-1 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
                  title="Xóa"
                >
                  {deletingId === item.id ? <Spinner size="sm" /> : <Trash2 size={12} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
