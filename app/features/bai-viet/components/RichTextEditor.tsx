"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageResize from "tiptap-extension-resize-image";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import DragHandle from "@tiptap/extension-drag-handle-react";
import { Video } from "./VideoExtension";
import { LayoutSection, LayoutColumn, buildLayoutSectionContent } from "./LayoutExtension";
import { LAYOUT_PRESETS } from "./layoutPresets";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  List, ListOrdered, Quote, Link as LinkIcon, Image as ImageIcon,
  Heading1, Heading2, Heading3, AlignLeft, AlignCenter, AlignRight,
  Undo2, Redo2, Code2, Eye, Minus, Film, LayoutTemplate, GripVertical,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  onUploadImage: (file: File) => Promise<string | null>;
  placeholder?: string;
}

function ToolbarButton({
  active, disabled, onClick, title, children,
}: {
  active?: boolean; disabled?: boolean; onClick: () => void; title: string; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`p-1.5 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
        active ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-100"
      }`}
    >
      {children}
    </button>
  );
}

function LayoutMenu({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  const insertLayout = (columns: number[]) => {
    editor.chain().focus().insertContent(buildLayoutSectionContent(columns)).run();
    setOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <ToolbarButton title="Chèn khung layout" onClick={() => setOpen((o) => !o)}>
        <LayoutTemplate size={15} />
      </ToolbarButton>
      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 w-56 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
          {LAYOUT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => insertLayout(preset.columns)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
            >
              <span className="flex h-4 w-6 shrink-0 gap-0.5">
                {preset.columns.map((c, i) => (
                  <span key={i} className="rounded-sm bg-gray-300" style={{ flexGrow: c }} />
                ))}
              </span>
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Toolbar({ editor, onUploadImage }: { editor: Editor; onUploadImage: (file: File) => Promise<string | null> }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const addLink = () => {
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Nhập URL liên kết:", previousUrl ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const handleImageFile = async (file: File) => {
    setUploading(true);
    const url = await onUploadImage(file);
    if (url) editor.chain().focus().setImage({ src: url }).run();
    setUploading(false);
  };

  const addVideo = () => {
    const url = window.prompt("Nhập URL video (mp4):", "https://");
    if (!url) return;
    editor.chain().focus().setVideo(url).run();
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-2 py-1.5 rounded-t-lg">
      <ToolbarButton title="Đậm" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold size={15} />
      </ToolbarButton>
      <ToolbarButton title="Nghiêng" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic size={15} />
      </ToolbarButton>
      <ToolbarButton title="Gạch chân" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon size={15} />
      </ToolbarButton>
      <ToolbarButton title="Gạch ngang" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough size={15} />
      </ToolbarButton>

      <span className="w-px h-5 bg-gray-200 mx-1" />

      <ToolbarButton title="Tiêu đề 1" active={editor.isActive("heading", { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
        <Heading1 size={15} />
      </ToolbarButton>
      <ToolbarButton title="Tiêu đề 2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        <Heading2 size={15} />
      </ToolbarButton>
      <ToolbarButton title="Tiêu đề 3" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        <Heading3 size={15} />
      </ToolbarButton>

      <span className="w-px h-5 bg-gray-200 mx-1" />

      <ToolbarButton title="Danh sách gạch đầu dòng" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List size={15} />
      </ToolbarButton>
      <ToolbarButton title="Danh sách đánh số" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered size={15} />
      </ToolbarButton>
      <ToolbarButton title="Trích dẫn" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Quote size={15} />
      </ToolbarButton>
      <ToolbarButton title="Đường kẻ ngang" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus size={15} />
      </ToolbarButton>

      <span className="w-px h-5 bg-gray-200 mx-1" />

      <ToolbarButton title="Căn trái" active={editor.isActive({ textAlign: "left" })} onClick={() => editor.chain().focus().setTextAlign("left").run()}>
        <AlignLeft size={15} />
      </ToolbarButton>
      <ToolbarButton title="Căn giữa" active={editor.isActive({ textAlign: "center" })} onClick={() => editor.chain().focus().setTextAlign("center").run()}>
        <AlignCenter size={15} />
      </ToolbarButton>
      <ToolbarButton title="Căn phải" active={editor.isActive({ textAlign: "right" })} onClick={() => editor.chain().focus().setTextAlign("right").run()}>
        <AlignRight size={15} />
      </ToolbarButton>

      <span className="w-px h-5 bg-gray-200 mx-1" />

      <ToolbarButton title="Chèn liên kết" active={editor.isActive("link")} onClick={addLink}>
        <LinkIcon size={15} />
      </ToolbarButton>
      <ToolbarButton title={uploading ? "Đang tải ảnh..." : "Chèn ảnh"} disabled={uploading} onClick={() => fileRef.current?.click()}>
        <ImageIcon size={15} />
      </ToolbarButton>
      <ToolbarButton title="Chèn video (URL)" onClick={addVideo}>
        <Film size={15} />
      </ToolbarButton>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImageFile(file);
          e.target.value = "";
        }}
      />
      <LayoutMenu editor={editor} />

      <span className="w-px h-5 bg-gray-200 mx-1" />

      <ToolbarButton title="Hoàn tác" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
        <Undo2 size={15} />
      </ToolbarButton>
      <ToolbarButton title="Làm lại" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
        <Redo2 size={15} />
      </ToolbarButton>
    </div>
  );
}

export function RichTextEditor({ value, onChange, onUploadImage, placeholder }: RichTextEditorProps) {
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const lastEmittedHtml = useRef(value);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
      ImageResize.configure({ HTMLAttributes: { style: "max-width: 100%; border-radius: 8px;" } }),
      Video,
      LayoutSection,
      LayoutColumn,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: placeholder ?? "Nhập nội dung bài viết..." }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastEmittedHtml.current = html;
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none min-h-[400px] px-3 py-2 focus:outline-none",
      },
    },
  });

  // Keep the editor in sync when `value` changes from outside (initial async
  // load, or switching back from the raw-HTML view) without fighting the
  // user's cursor while they're actively typing.
  useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedHtml.current) return;
    editor.commands.setContent(value, { emitUpdate: false });
    lastEmittedHtml.current = value;
  }, [value, editor]);

  if (!editor) {
    return <div className="border border-gray-300 rounded-lg min-h-[440px] animate-pulse bg-gray-50" />;
  }

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:border-primary">
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50">
        {mode === "visual" ? <Toolbar editor={editor} onUploadImage={onUploadImage} /> : <div className="px-2 py-1.5 text-xs text-gray-400">Chế độ mã HTML</div>}
        <button
          type="button"
          onClick={() => setMode((m) => (m === "visual" ? "html" : "visual"))}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary px-2.5 py-1.5 shrink-0"
          title={mode === "visual" ? "Xem/sửa mã HTML" : "Quay lại trình soạn thảo trực quan"}
        >
          {mode === "visual" ? <Code2 size={14} /> : <Eye size={14} />}
          {mode === "visual" ? "Mã HTML" : "Trực quan"}
        </button>
      </div>

      {mode === "visual" ? (
        <>
          <DragHandle editor={editor}>
            <div className="flex h-5 w-4 cursor-grab items-center justify-center text-gray-400 hover:text-gray-600 active:cursor-grabbing">
              <GripVertical size={14} />
            </div>
          </DragHandle>
          <EditorContent editor={editor} />
        </>
      ) : (
        <textarea
          className="w-full min-h-[440px] px-3 py-2 text-sm font-mono focus:outline-none resize-y"
          value={value}
          onChange={(e) => {
            lastEmittedHtml.current = e.target.value;
            onChange(e.target.value);
          }}
        />
      )}
    </div>
  );
}
