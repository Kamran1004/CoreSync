"use client";

import { useEffect, useState } from "react";
import { getTodayTarget, calculateNutritionTarget } from "@/lib/api";
import type { NutritionTarget } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ErrorState } from "@/components/shared/ErrorState";
import { Activity, Zap, Flame, Beef, Wheat, Droplets } from "lucide-react";
import { toast } from "sonner";

export default function NutritionPage() {
  const [target, setTarget] = useState<NutritionTarget | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTarget = async () => {
    setLoading(true);
    setError(null);
    try {
      const t = await getTodayTarget();
      setTarget(t);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTarget(); }, []);

  const handleRecalculate = async () => {
    try {
      const t = await calculateNutritionTarget();
      setTarget(t);
      toast.success("营养目标已重新计算");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="mt-20" />;
  if (error) return <ErrorState message={error} onRetry={fetchTarget} />;
  if (!target) return null;

  // 宏量素热量占比
  const proteinCals = Number(target.proteinG) * 4;
  const carbCals = Number(target.carbsG) * 4;
  const fatCals = Number(target.fatG) * 9;
  const totalMacroCals = proteinCals + carbCals + fatCals;
  const proteinPct = Math.round((proteinCals / totalMacroCals) * 100);
  const carbPct = Math.round((carbCals / totalMacroCals) * 100);
  const fatPct = Math.round((fatCals / totalMacroCals) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">饮食规划</h1>
          <p className="mt-1 text-muted-foreground">你的每日营养目标</p>
        </div>
        <Button variant="outline" onClick={handleRecalculate}>
          重新计算
        </Button>
      </div>

      {/* BMR & TDEE 卡片 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {[
          { label: "BMR", value: `${target.bmr}`, unit: "kcal", desc: "基础代谢率", icon: Activity, color: "text-blue-500" },
          { label: "TDEE", value: `${target.tdee}`, unit: "kcal", desc: "每日总消耗", icon: Zap, color: "text-amber-500" },
          { label: "目标热量", value: `${target.targetCalories}`, unit: "kcal", desc: target.targetCalories < target.tdee ? "减脂期" : target.targetCalories > target.tdee ? "增肌期" : "维持期", icon: Flame, color: "text-red-500" },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4 text-center">
              <item.icon className={`mx-auto mb-1 h-5 w-5 ${item.color}`} />
              <div className="text-lg font-bold">{item.value}</div>
              <div className="text-xs text-muted-foreground">{item.unit}</div>
              <div className="mt-0.5 text-xs font-medium text-muted-foreground">{item.label}</div>
              <div className="text-[10px] text-muted-foreground">{item.desc}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 宏量素分配 */}
      <Card>
        <CardHeader>
          <CardTitle>今日宏量素分配</CardTitle>
          <CardDescription>
            热量来源占比: 蛋白质 {proteinPct}% · 碳水 {carbPct}% · 脂肪 {fatPct}%
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: "蛋白质", value: String(target.proteinG), unit: "g", cals: proteinCals, icon: Beef, color: "bg-red-100 text-red-600" },
              { label: "碳水化合物", value: String(target.carbsG), unit: "g", cals: carbCals, icon: Wheat, color: "bg-amber-100 text-amber-600" },
              { label: "脂肪", value: String(target.fatG), unit: "g", cals: fatCals, icon: Droplets, color: "bg-blue-100 text-blue-600" },
            ].map((macro) => (
              <div
                key={macro.label}
                className="flex flex-col items-center rounded-xl border border-border p-4 text-center"
              >
                <div className={`mb-2 rounded-full p-2 ${macro.color}`}>
                  <macro.icon className="h-5 w-5" />
                </div>
                <div className="text-2xl font-bold">{macro.value}</div>
                <div className="text-xs text-muted-foreground">{macro.unit}</div>
                <div className="mt-1 text-sm font-medium">{macro.label}</div>
                <div className="text-xs text-muted-foreground">≈ {Math.round(macro.cals)} kcal</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
