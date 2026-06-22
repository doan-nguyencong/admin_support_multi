import { EnrollmentManagement } from "@/app/features/dang-ky/components/EnrollmentManagement";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Quản lý Đăng ký | Admin",
  description: "Xem các yêu cầu đăng ký khóa học",
};

export default function DangKyPage() {
  return (
    <Suspense>
      <EnrollmentManagement />
    </Suspense>
  );
}
