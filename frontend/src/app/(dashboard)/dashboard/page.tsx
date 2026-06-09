"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getTodayTarget, getTodaySummary } from "@/lib/api";
import type { NutritionTarget, NutritionSummary } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ErrorState } from "@/components/shared/ErrorState";
import { Apple, Dumbbell, TrendingUp, Target } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useAuth();
  const [target, setTarget] = useState<NutritionTarget | null>(null);
  const [summary, setSummary] = useState<NutritionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [t, s] = await Promise.all([getTodayTarget(), getTodaySummary()]);
      setTarget(t);
      setSummary(s);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return <LoadingSpinner size="lg" className="mt-20" />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  const caloriePercent = target && summary
    ? Math.min(Math.round((summary.consumedCalories / target.targetCalories) * 100), 100)
    : 0;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          你好，{user?.profile ? "欢迎回来" : "欢迎加入 CoreSync"} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">这是今日概览</p>
      </div>

      {/* 热量概览卡片 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="h-5 w-5 text-primary" />
            今日热量
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-3xl font-bold">{summary?.consumedCalories ?? 0}</span>
            <span className="text-muted-foreground">
              目标 {target?.targetCalories ?? 0} kcal
            </span>
          </div>
          <Progress value={caloriePercent} className="h-3" />
          <div className="mt-2 flex justify-between text-sm text-muted-foreground">
            <span>已摄入 {caloriePercent}%</span>
            <span>剩余 {(summary?.remainingCalories ?? 0) > 0 ? summary?.remainingCalories : 0} kcal</span>
          </div>
        </CardContent>
      </Card>

      {/* 快捷入口 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { href: "/nutrition", label: "饮食规划", icon: Apple, color: "text-green-500" },
          { href: "/nutrition/log", label: "饮食记录", icon: Apple, color: "text-orange-500" },
          { href: "/workout", label: "健身记录", icon: Dumbbell, color: "text-blue-500" },
          { href: "/body-data", label: "身体数据", icon: TrendingUp, color: "text-purple-500" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent"
          >
            <item.icon className={`h-6 w-6 ${item.color}`} />
            <span className="text-sm font-medium">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* 宏量素概览 */}
      {summary && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">今日宏量素摄入</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: "蛋白质", consumed: summary.consumedProtein, target: summary.targetProtein, unit: "g" },
                { label: "碳水", consumed: summary.consumedCarbs, target: summary.targetCarbs, unit: "g" },
                { label: "脂肪", consumed: summary.consumedFat, target: summary.targetFat, unit: "g" },
              ].map((macro) => {
                const pct = Math.min(Math.round((Number(macro.consumed) / Number(macro.target)) * 100), 100);
                return (
                  <div key={macro.label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium">{macro.label}</span>
                      <span className="text-muted-foreground">
                        {String(macro.consumed)} / {String(macro.target)} {macro.unit}
                      </span>
                    </div>
                    <Progress value={pct} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
