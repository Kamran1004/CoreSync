"use client";

import { type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Sidebar } from "./Sidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { Header } from "./Header";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Dumbbell, Apple, LineChart, Home, Bot, Settings } from "lucide-react";

// 导航项配置（PC 侧边栏 + 移动端底部共用）
export const NAV_ITEMS = [
  { href: "/dashboard", label: "首页", icon: Home },
  { href: "/nutrition", label: "饮食规划", icon: Apple },
  { href: "/workout", label: "健身记录", icon: Dumbbell },
  { href: "/body-data", label: "身体数据", icon: LineChart },
  { href: "/workout/plan", label: "AI 指导", icon: Bot },
  { href: "/settings", label: "设置", icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // 加载中
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // 未登录则跳转
  if (!user) {
    router.push("/login");
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* PC 端侧边栏 */}
      <Sidebar />

      {/* 主内容区域 */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          {children}
        </main>
      </div>

      {/* 移动端底部导航 */}
      <MobileBottomNav />
    </div>
  );
}
