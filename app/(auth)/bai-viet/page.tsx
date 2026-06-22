import { PostManagement } from "@/app/features/bai-viet/components/PostManagement";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Quản lý Bài viết | Admin" };

export default function BaiVietPage() {
  return <Suspense><PostManagement /></Suspense>;
}
