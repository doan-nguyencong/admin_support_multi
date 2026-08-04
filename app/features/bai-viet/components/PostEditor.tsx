"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Text } from "@/app/components";
import {
  createPost, updatePost, getPostById, uploadImage,
  type PostDetail, type CreatePostRequest,
} from "../api/postsApi";
import { isOk, type Result } from "@/app/lib/api/result";
import { ArrowLeft, ImagePlus, X } from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";

interface PostEditorProps {
  postId?: string; // undefined = create mode
}

const EMPTY_FORM: CreatePostRequest = {
  title: "",
  content: "",
  excerpt: "",
  featuredImageUrl: "",
  categoryId: undefined,
  tags: [],
  imageUrls: [],
  isFeatured: false,
  publishNow: false,
};

export function PostEditor({ postId }: PostEditorProps) {
  const router = useRouter();
  const [form, setForm] = useState<CreatePostRequest>(EMPTY_FORM);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [post, setPost] = useState<PostDetail | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const isEdit = !!postId;

  useEffect(() => {
    if (!postId) return;
    getPostById(postId).then((result) => {
      if (isOk(result)) {
        const p = result.data;
        setPost(p);
        setForm({
          title: p.title,
          content: p.content,
          excerpt: p.excerpt ?? "",
          featuredImageUrl: p.featuredImageUrl ?? "",
          tags: p.tags,
          imageUrls: p.images.map((i) => i.imageUrl),
          isFeatured: p.isFeatured,
          publishNow: false,
        });
      }
    });
  }, [postId]);

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    const result = await uploadImage(file);
    if (isOk(result)) {
      setForm((f) => ({
        ...f,
        featuredImageUrl: f.featuredImageUrl || result.data.url,
        imageUrls: [...f.imageUrls, result.data.url],
      }));
    } else {
      alert(`Upload ảnh thất bại: ${result.error.message}`);
    }
    setUploading(false);
  };

  const handleContentImageUpload = async (file: File): Promise<string | null> => {
    const result = await uploadImage(file);
    if (isOk(result)) return result.data.url;
    alert(`Upload ảnh thất bại: ${result.error.message}`);
    return null;
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) {
      setForm((f) => ({ ...f, tags: [...f.tags, tag] }));
    }
    setTagInput("");
  };

  const handleSave = useCallback(async (publishNow = false) => {
    if (!form.title.trim() || !form.content.trim()) {
      alert("Tiêu đề và nội dung là bắt buộc");
      return;
    }
    setSaving(true);
    const payload = { ...form, publishNow };
    const result: Result<string | PostDetail> = isEdit
      ? await updatePost(postId!, { ...payload })
      : await createPost(payload);

    if (isOk(result)) {
      router.push("/bai-viet");
    } else {
      alert("Lưu thất bại. Vui lòng thử lại.");
    }
    setSaving(false);
  }, [form, isEdit, postId, router]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft size={20} />
        </button>
        <Text size="xl" weight="bold">{isEdit ? "Sửa bài viết" : "Tạo bài viết mới"}</Text>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Main content */}
        <div className="col-span-2 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề *</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-base font-medium focus:outline-none focus:border-primary"
              placeholder="Tiêu đề bài viết"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tóm tắt</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary resize-none"
              rows={2}
              placeholder="Mô tả ngắn gọn về bài viết"
              value={form.excerpt ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nội dung *</label>
            <RichTextEditor
              value={form.content}
              onChange={(html) => setForm((f) => ({ ...f, content: html }))}
              onUploadImage={handleContentImageUpload}
            />
          </div>
        </div>

        {/* Right: Meta */}
        <div className="space-y-4">
          {/* Actions */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
            <Button fullWidth isLoading={saving} onClick={() => handleSave(false)}>
              {isEdit ? "Cập nhật" : "Lưu nháp"}
            </Button>
            {!isEdit && (
              <Button fullWidth variant="outline" isLoading={saving} onClick={() => handleSave(true)}>
                Xuất bản ngay
              </Button>
            )}
          </div>

          {/* Featured image */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
            <Text size="sm" weight="bold">Ảnh đại diện</Text>
            {form.featuredImageUrl && (
              <img src={form.featuredImageUrl} alt="" className="w-full h-32 object-cover rounded-lg" />
            )}
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-primary"
              placeholder="URL ảnh hoặc upload bên dưới"
              value={form.featuredImageUrl ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, featuredImageUrl: e.target.value }))}
            />
            <input type="file" accept="image/*" ref={fileRef} className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f); }} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full flex items-center justify-center gap-2 text-xs text-gray-500 border border-dashed border-gray-300 rounded-lg py-2 hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
            >
              <ImagePlus size={14} />
              {uploading ? "Đang upload..." : "Upload ảnh"}
            </button>
          </div>

          {/* Tags */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
            <Text size="sm" weight="bold">Tags</Text>
            <div className="flex gap-1 flex-wrap">
              {form.tags.map((tag) => (
                <span key={tag} className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">
                  {tag}
                  <button onClick={() => setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }))}>
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-1">
              <input
                className="flex-1 border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-primary"
                placeholder="Thêm tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddTag(); } }}
              />
              <button onClick={handleAddTag} className="px-2 py-1 bg-primary text-white text-xs rounded-lg">+</button>
            </div>
          </div>

          {/* Options */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">
            <Text size="sm" weight="bold">Tùy chọn</Text>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                className="rounded"
              />
              <span className="text-sm text-gray-700">Bài viết nổi bật</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
