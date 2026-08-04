import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { VideoNodeView } from "./VideoNodeView";

export interface VideoOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    video: {
      setVideo: (src: string) => ReturnType;
    };
  }
}

export const Video = Node.create<VideoOptions>({
  name: "video",
  group: "block",
  atom: true,
  draggable: true,

  addOptions() {
    return { HTMLAttributes: {} };
  },

  addAttributes() {
    return {
      src: { default: null },
      width: { default: null },
      height: { default: null },
    };
  },

  parseHTML() {
    return [
      {
        tag: "video",
        getAttrs: (element) => {
          if (typeof element === "string") return false;
          const src = element.getAttribute("src") ?? element.querySelector("source")?.getAttribute("src") ?? null;
          const width = element.getAttribute("width") ?? element.style.width ?? null;
          const height = element.getAttribute("height") ?? element.style.height ?? null;
          return {
            src,
            width: width ? Number.parseInt(width, 10) || null : null,
            height: height ? Number.parseInt(height, 10) || null : null,
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { src, width, height, ...rest } = HTMLAttributes;
    const style = [
      "border-radius: 8px;",
      width ? `width: ${width}px;` : "max-width: 100%;",
      height ? `height: ${height}px;` : "",
    ]
      .filter(Boolean)
      .join(" ");

    return [
      "video",
      mergeAttributes(this.options.HTMLAttributes, { controls: "", style }, rest),
      ["source", { src, type: "video/mp4" }],
      "Trình duyệt của bạn không hỗ trợ video tag.",
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(VideoNodeView);
  },

  addCommands() {
    return {
      setVideo:
        (src: string) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { src } }),
    };
  },
});
