"use client"; // Bắt buộc phải có vì dùng hook

import { Button, Divider } from "@/app/components";
import {
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
  MessageCircle,
  Mail,
  BookOpen,
  Brain,
  FileText,
  MapPin,
  GraduationCap,
  UserSquare,
  Trophy,
  Tag,
  HelpCircle,
  Star,
  Medal,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface ProtectedSidebarProps {
  userAvatar?: string;
  onLogout?: () => void;
  userName?: string;
  userEmail?: string;
  activePath?: string;
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard",       href: "/dashboard",       group: "main" },
  { icon: MessageCircle,   label: "Quản lý Chat",    href: "/chat",            group: "main" },
  { icon: Mail,            label: "Liên hệ",         href: "/lien-he",         group: "main" },
  { icon: BookOpen,        label: "Đăng ký học",     href: "/dang-ky",         group: "main" },
  { icon: FileText,        label: "Bài viết",        href: "/bai-viet",        group: "content" },
  { icon: Tag,             label: "Danh mục",        href: "/danh-muc",        group: "content" },
  { icon: MapPin,          label: "Cơ sở",           href: "/co-so-admin",     group: "content" },
  { icon: GraduationCap,   label: "Khóa học",        href: "/khoa-hoc-admin",  group: "content" },
  { icon: UserSquare,      label: "HLV",             href: "/huan-luyen-vien", group: "content" },
  { icon: Medal,           label: "Thành tích",      href: "/thanh-tich",      group: "content" },
  { icon: Star,            label: "Cảm nhận",        href: "/cam-nhan",        group: "content" },
  { icon: HelpCircle,      label: "FAQ",             href: "/cau-hoi-thuong-gap", group: "content" },
  { icon: Trophy,          label: "Học viên",        href: "/hoc-vien",        group: "content" },
  { icon: Users,           label: "Phân quyền",      href: "/phan-quyen",      group: "system" },
  { icon: Brain,           label: "Kiến thức AI",    href: "/kien-thuc",       group: "system" },
  { icon: Settings,        label: "Cài đặt",         href: "/cai-dat",         group: "system" },
];

export default function ProtectedSidebar({ onLogout }: ProtectedSidebarProps) {
  const pathname = usePathname();

  const checkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col border-r border-border bg-white">
      {/* Logo Section */}
      <div className="flex items-center gap-3 border-b border-border px-6 py-4 shrink-0">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white font-bold text-lg">
          HĐ
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-900 leading-tight">
            Chat Multi Support
          </span>
          <span className="text-xs text-slate-500">Admin Panel</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 scrollbar-thin scrollbar-thumb-slate-200">
        {(["main", "content", "system"] as const).map((group) => {
          const groupItems = navItems.filter((i) => i.group === group);
          const groupLabel: Record<string, string> = { main: "Tổng quan", content: "Nội dung", system: "Hệ thống" };
          return (
            <div key={group} className="mb-4">
              <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {groupLabel[group]}
              </p>
              <div className="space-y-0.5">
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = checkActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive ? "bg-primary/10 text-primary" : "text-slate-600 hover:bg-background-muted"
                      }`}
                    >
                      <Icon size={18} className={isActive ? "text-primary" : "text-slate-400"} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <Divider />

      <div className="px-4 py-4 shrink-0">
        <Button
          variant="outline"
          fullWidth
          onClick={onLogout}
          className="gap-2 border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all"
        >
          <LogOut size={18} />
          <span>Đăng xuất</span>
        </Button>
      </div>
    </aside>
  );
}
