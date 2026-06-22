import { KnowledgeManagement } from "@/app/features/kien-thuc/components/KnowledgeManagement";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Knowledge Base AI | Admin",
  description: "Quản lý tài liệu học cho AI chatbot",
};

export default function KienThucPage() {
  return <KnowledgeManagement />;
}
