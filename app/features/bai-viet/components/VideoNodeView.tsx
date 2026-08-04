"use client";

import { useRef, useState } from "react";
import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { Trash2 } from "lucide-react";

const MIN_WIDTH = 160;

export function VideoNodeView({ node, updateAttributes, selected, deleteNode }: NodeViewProps) {
  const { src, width, height } = node.attrs as { src: string | null; width: number | null; height: number | null };
  const boxRef = useRef<HTMLDivElement>(null);
  const [resizing, setResizing] = useState(false);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const box = boxRef.current;
    if (!box) return;

    const startX = e.clientX;
    const startWidth = box.offsetWidth;
    const startHeight = box.offsetHeight;
    const aspect = startHeight / startWidth;
    setResizing(true);

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(MIN_WIDTH, startWidth + (moveEvent.clientX - startX));
      updateAttributes({ width: Math.round(newWidth), height: Math.round(newWidth * aspect) });
    };
    const onMouseUp = () => {
      setResizing(false);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  return (
    <NodeViewWrapper className="my-2" style={{ width: width ? `${width}px` : "100%", maxWidth: "100%" }}>
      <div
        ref={boxRef}
        className={`group relative inline-block w-full ${selected ? "ring-2 ring-primary rounded-lg" : ""}`}
      >
        <video
          src={src ?? undefined}
          controls
          style={{ width: "100%", height: height ? `${height}px` : "auto", borderRadius: 8, display: "block" }}
        >
          Trình duyệt của bạn không hỗ trợ video tag.
        </video>
        <div
          onMouseDown={startResize}
          className={`absolute bottom-0 right-0 h-4 w-4 translate-x-1/2 translate-y-1/2 cursor-se-resize rounded-full border-2 border-white bg-primary shadow transition-opacity ${
            selected || resizing ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        />
        <button
          type="button"
          contentEditable={false}
          onClick={() => deleteNode()}
          title="Xóa video này"
          className={`absolute -top-3 -right-3 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow transition-opacity hover:border-red-200 hover:text-red-600 ${
            selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <Trash2 size={12} />
        </button>
      </div>
    </NodeViewWrapper>
  );
}
