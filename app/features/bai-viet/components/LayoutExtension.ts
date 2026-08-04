import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { LayoutSectionNodeView } from "./LayoutSectionNodeView";

export const LayoutColumn = Node.create({
  name: "layoutColumn",
  group: "block",
  content: "block+",
  isolating: true,

  parseHTML() {
    return [{ tag: "div[data-layout-column]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-layout-column": "", class: "tiptap-layout-col" }),
      0,
    ];
  },
});

export const LayoutSection = Node.create({
  name: "layoutSection",
  group: "block",
  content: "layoutColumn+",
  isolating: true,

  addAttributes() {
    return {
      columns: {
        default: [50, 50],
        parseHTML: (element) => {
          const style = element.getAttribute("style") ?? "";
          const match = style.match(/grid-template-columns:\s*([^;]+)/);
          if (!match) return [50, 50];
          const parts = match[1]
            .trim()
            .split(/\s+/)
            .map((part) => Number.parseFloat(part))
            .filter((n) => !Number.isNaN(n));
          return parts.length > 0 ? parts : [50, 50];
        },
        renderHTML: () => ({}),
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-layout-section]" }];
  },

  renderHTML({ HTMLAttributes, node }) {
    const columns: number[] = node.attrs.columns ?? [50, 50];
    const gridTemplateColumns = columns.map((c) => `${c}fr`).join(" ");
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-layout-section": "",
        class: "tiptap-layout",
        style: `display: grid; grid-template-columns: ${gridTemplateColumns}; gap: 16px;`,
      }),
      0,
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(LayoutSectionNodeView);
  },
});

export function buildLayoutSectionContent(columns: number[]) {
  return {
    type: LayoutSection.name,
    attrs: { columns },
    content: columns.map(() => ({
      type: LayoutColumn.name,
      content: [{ type: "paragraph" }],
    })),
  };
}
