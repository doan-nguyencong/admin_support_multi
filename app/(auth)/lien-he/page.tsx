import { ContactManagement } from "@/app/features/lien-he/components/ContactManagement";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Quản lý Liên hệ | Admin",
  description: "Xem và xử lý các yêu cầu liên hệ từ website",
};

export default function LienHePage() {
  return (
    <Suspense>
      <ContactManagement />
    </Suspense>
  );
}
