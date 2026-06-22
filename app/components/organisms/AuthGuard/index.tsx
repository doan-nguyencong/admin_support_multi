"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * AuthGuard — dùng cho các page nằm ngoài (auth) group.
 * Kiểm tra accessToken trong localStorage; nếu thiếu redirect /login.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) return null;
  return <>{children}</>;
}
