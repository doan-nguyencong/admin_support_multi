import { PostEditor } from "@/app/features/bai-viet/components/PostEditor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tạo bài viết | Admin" };

export default function TaoMoiPage() {
  return <PostEditor />;
}
