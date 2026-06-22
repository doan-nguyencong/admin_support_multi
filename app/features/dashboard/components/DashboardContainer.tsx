"use client";

import { Card, Text, Skeleton } from "@/app/components";
import { useEffect, useState } from "react";
import { getDashboardStats, type DashboardStats } from "../api/dashboardApi";
import { Users, Mail, BookOpen, MessageCircle } from "lucide-react";

interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: string;
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: number | string;
  sub?: string;
  loading?: boolean;
  color?: string;
}

function StatCard({ icon: Icon, label, value, sub, loading, color = "text-primary" }: StatCardProps) {
  return (
    <Card padding="lg">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <Text size="sm" color="muted" className="mb-2">{label}</Text>
          {loading ? (
            <Skeleton className="h-8 w-24 mb-1" />
          ) : (
            <Text size="2xl" weight="bold" className={color}>
              {typeof value === "number" ? value.toLocaleString("vi-VN") : value}
            </Text>
          )}
          {sub && <Text size="xs" color="muted" className="mt-1">{sub}</Text>}
        </div>
        <div className={`p-2 rounded-lg bg-gray-50 ${color}`}>
          <Icon size={20} />
        </div>
      </div>
    </Card>
  );
}

export default function DashboardContainer() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      try { setUser(JSON.parse(userStr) as User); } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .finally(() => setStatsLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      {user && (
        <div>
          <Text size="xl" weight="bold">
            Chào mừng trở lại, <span className="text-primary">{user.fullName}</span>!
          </Text>
          <Text size="sm" color="muted" className="mt-1">
            Đây là tổng quan hệ thống hôm nay.
          </Text>
        </div>
      )}

      {/* Real-time stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          icon={Users}
          label="Tổng người dùng"
          value={stats?.totalUsers ?? 0}
          loading={statsLoading}
          color="text-blue-600"
        />
        <StatCard
          icon={Mail}
          label="Liên hệ nhận được"
          value={stats?.totalContacts ?? 0}
          sub="Chờ xử lý"
          loading={statsLoading}
          color="text-orange-600"
        />
        <StatCard
          icon={BookOpen}
          label="Đăng ký học"
          value={stats?.totalEnrollments ?? 0}
          sub="Tổng enrollment"
          loading={statsLoading}
          color="text-green-600"
        />
        <StatCard
          icon={MessageCircle}
          label="Chat chờ xử lý"
          value={stats?.pendingChats ?? 0}
          sub="Tin nhắn pending"
          loading={statsLoading}
          color="text-purple-600"
        />
      </div>

      {/* Account info */}
      <Card padding="lg">
        <Text weight="bold" className="mb-4">Thông tin tài khoản</Text>
        {user ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { label: "Họ tên", value: user.fullName },
              { label: "Email", value: user.email },
              { label: "Username", value: user.username },
              { label: "Vai trò", value: user.role },
            ].map(({ label, value }) => (
              <div key={label}>
                <Text size="sm" color="muted" className="mb-1">{label}</Text>
                <Text weight="bold">{value}</Text>
              </div>
            ))}
          </div>
        ) : (
          <Text color="muted" size="sm">Đang tải thông tin...</Text>
        )}
      </Card>

      {/* Quick nav */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { href: "/chat", label: "Quản lý Chat", desc: "Xem và trả lời tin nhắn khách hàng" },
          { href: "/lien-he", label: "Liên hệ", desc: "Danh sách form liên hệ từ website" },
          { href: "/dang-ky", label: "Đăng ký học", desc: "Quản lý yêu cầu đăng ký khóa học" },
        ].map(({ href, label, desc }) => (
          <a key={href} href={href}>
            <Card padding="lg" className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <Text weight="bold" className="mb-2">{label}</Text>
              <Text size="sm" color="muted">{desc}</Text>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
}
