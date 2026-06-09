"use client";

import { useEffect, useState, useCallback } from "react";
import { getNutritionLogs, createNutritionLog, deleteNutritionLog, searchFood } from "@/lib/api";
import type { NutritionLog, FoodItem, MealType } from "@/types";
import { MEAL_TYPE_LABELS } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { toast } from "sonner";
import { Plus, Trash2, Search, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function NutritionLogPage() {
  const [logs, setLogs] = useState<NutritionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  // 新增表单
  const [selectedMealType, setSelectedMealType] = useState<MealType>("BREAKFAST");
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [weightG, setWeightG] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getNutritionLogs(today);
      setLogs(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.length < 1) { setSearchResults([]); return; }
    try {
      const results = await searchFood(q);
      setSearchResults(results);
    } catch { /* ignore */ }
  };

  const handleAdd = async () => {
    if (!selectedFood || !weightG) {
      toast.error("请选择食物并填写重量");
      return;
    }
    try {
      await createNutritionLog({
        mealType: selectedMealType,
        foodItemId: selectedFood.id,
        weightG: parseFloat(weightG),
        logDatetime: new Date().toISOString(),
      });
      toast.success("已记录");
      setDialogOpen(false);
      setSelectedFood(null);
      setWeightG("");
      setSearchQuery("");
      setSearchResults([]);
      fetchLogs();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteNutritionLog(id);
      toast.success("已删除");
      fetchLogs();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // 按餐别分组
  const groupedLogs: Record<MealType, NutritionLog[]> = {
    BREAKFAST: [], LUNCH: [], DINNER: [], SNACK: [],
  };
  logs.forEach((l) => groupedLogs[l.mealType]?.push(l));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">饮食记录</h1>
          <p className="mt-1 text-muted-foreground">{today}</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> 记录饮食
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>记录饮食</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>餐别</Label>
                <Select value={selectedMealType} onValueChange={(v: string | null) => setSelectedMealType((v || "BREAKFAST") as MealType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(MEAL_TYPE_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>搜索食物</Label>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    className="pl-8"
                    placeholder="输入食物名称..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
                {searchResults.length > 0 && (
                  <div className="max-h-40 overflow-y-auto rounded-md border">
                    {searchResults.map((food) => (
                      <button
                        key={food.id}
                        className={`w-full px-3 py-2 text-left text-sm hover:bg-accent ${
                          selectedFood?.id === food.id ? "bg-primary/10" : ""
                        }`}
                        onClick={() => {
                          setSelectedFood(food);
                          setSearchQuery(food.name);
                          setSearchResults([]);
                        }}
                      >
                        <span className="font-medium">{food.name}</span>
                        <span className="ml-2 text-xs text-muted-foreground">
                          {String(food.caloriesPer100g)} kcal/100g
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">重量 (g)</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="例如: 200"
                  value={weightG}
                  onChange={(e) => setWeightG(e.target.value)}
                />
                {selectedFood && weightG && (
                  <p className="text-xs text-muted-foreground">
                    预计摄入: {Math.round(Number(selectedFood.caloriesPer100g) * (parseFloat(weightG) / 100))} kcal
                  </p>
                )}
              </div>
              <Button onClick={handleAdd} className="w-full" disabled={!selectedFood || !weightG}>
                确认记录
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <LoadingSpinner className="mt-10" />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={<Utensils className="h-10 w-10" />}
          title="还没有饮食记录"
          description="点击上方按钮记录今天的第一餐"
        />
      ) : (
        <div className="space-y-4">
          {(["BREAKFAST", "LUNCH", "DINNER", "SNACK"] as MealType[]).map((meal) => {
            const items = groupedLogs[meal];
            if (items.length === 0) return null;
            return (
              <Card key={meal}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    {MEAL_TYPE_LABELS[meal]}
                    <Badge variant="secondary" className="text-xs">
                      {items.reduce((sum, l) => sum + l.calories, 0)} kcal
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {items.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between rounded-lg border border-border p-3"
                    >
                      <div>
                        <div className="font-medium">{log.foodItem.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {String(log.weightG)}g · {log.calories} kcal
                        </div>
                        <div className="text-xs text-muted-foreground">
                          蛋白质 {String(log.proteinG)}g · 碳水 {String(log.carbsG)}g · 脂肪 {String(log.fatG)}g
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(log.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
