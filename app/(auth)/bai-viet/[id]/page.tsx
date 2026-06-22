"use client";

import { PostEditor } from "@/app/features/bai-viet/components/PostEditor";
import { use } from "react";

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <PostEditor postId={id} />;
}
