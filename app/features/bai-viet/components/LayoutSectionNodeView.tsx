"use client";

import { useEffect, useRef, useState } from "react";
import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { Trash2 } from "lucide-react";

const MIN_RATIO_FRACTION = 0.15;

export function LayoutSectionNodeView({ node, updateAttributes, deleteNode }: NodeViewProps) {
  const columns: number[] = (node.attrs.columns as number[] | undefined) ?? [50, 50];
  const measureRef = useRef<HTMLDivElement>(null);
  const [dividerOffsets, setDividerOffsets] = useState<number[]>([]);

  useEffect(() => {
    const measure = () => {
      const container = measureRef.current;
      const grid = container?.firstElementChild as HTMLElement | null | undefined;
      if (!container || !grid) return;

      const containerRect = container.getBoundingClientRect();
      const children = Array.from(grid.children) as HTMLElement[];
      const offsets = children
        .slice(0, -1)
        .map((child) => child.getBoundingClientRect().right - containerRect.left);
      setDividerOffsets(offsets);
    };

    measure();
    const target = measureRef.current;
    if (!target) return;
    const ro = new ResizeObserver(measure);
    ro.observe(target);
    return () => ro.disconnect();
  }, [columns.join(",")]);

  const startDrag = (index: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const container = measureRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const startX = e.clientX;
    const startCols = [...columns];
    const total = startCols[index] + startCols[index + 1];
    const minRatio = total * MIN_RATIO_FRACTION;
    const totalRatio = startCols.reduce((a, b) => a + b, 0);

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaRatio = ((moveEvent.clientX - startX) / rect.width) * totalRatio;
      let left = startCols[index] + deltaRatio;
      let right = total - left;
      if (left < minRatio) {
        left = minRatio;
        right = total - left;
      } else if (right < minRatio) {
        right = minRatio;
        left = total - right;
      }
      const newCols = [...startCols];
      newCols[index] = Math.round(left * 10) / 10;
      newCols[index + 1] = Math.round(right * 10) / 10;
      updateAttributes({ columns: newCols });
    };
    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  return (
    <NodeViewWrapper className="group/layout relative my-2 rounded-lg outline-dashed outline-1 outline-transparent hover:outline-gray-300">
      <button
        type="button"
        contentEditable={false}
        onClick={() => deleteNode()}
        title="Xóa khung layout này"
        className="absolute -top-3 -right-3 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 opacity-0 shadow transition-opacity hover:border-red-200 hover:text-red-600 group-hover/layout:opacity-100"
      >
        <Trash2 size={12} />
      </button>
      <div ref={measureRef} className="relative">
        <NodeViewContent
          className="tiptap-layout"
          style={{ display: "grid", gridTemplateColumns: columns.map((c) => `${c}fr`).join(" "), gap: "16px" }}
        />
        {dividerOffsets.map((offset, i) => (
          <div
            key={i}
            onMouseDown={startDrag(i)}
            className="absolute top-0 bottom-0 z-10 w-2 -ml-1 cursor-col-resize hover:bg-primary/30 rounded"
            style={{ left: offset }}
            title="Kéo để đổi tỉ lệ cột"
          />
        ))}
      </div>
    </NodeViewWrapper>
  );
}
