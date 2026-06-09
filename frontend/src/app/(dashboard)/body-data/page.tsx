"use client";

import { useEffect, useState, useCallback } from "react";
import {
  getBodyMeasurements,
  createBodyMeasurement,
  deleteBodyMeasurement,
} from "@/lib/api";
import type { BodyMeasurement, ChartPeriod } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Plus, Ruler, Trash2 } from "lucide-react";

const METRICS = [
  { key: "weightKg", label: "体重", unit: "kg", color: "#38BDF8" },
  { key: "chestCm", label: "胸围", unit: "cm", color: "#F472B6" },
  { key: "waistCm", label: "腰围", unit: "cm", color: "#A78BFA" },
  { key: "hipCm", label: "臀围", unit: "cm", color: "#FB923C" },
  { key: "armCm", label: "臂围", unit: "cm", color: "#34D399" },
] as const;

export default function BodyDataPage() {
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<ChartPeriod>("MONTH");
  const [dialogOpen, setDialogOpen] = useState(false);

  // 表单
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formWeight, setFormWeight] = useState("");
  const [formChest, setFormChest] = useState("");
  const [formWaist, setFormWaist] = useState("");
  const [formHip, setFormHip] = useState("");
  const [formArm, setFormArm] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getBodyMeasurements(period);
      setMeasurements(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async () => {
    if (!formWeight) { toast.error("请至少填写体重"); return; }
    try {
      await createBodyMeasurement({
        measureDate: formDate,
        weightKg: parseFloat(formWeight),
        chestCm: parseFloat(formChest) || 0,
        waistCm: parseFloat(formWaist) || 0,
        hipCm: parseFloat(formHip) || 0,
        armCm: parseFloat(formArm) || 0,
      });
      toast.success("身体数据已记录");
      setDialogOpen(false);
      fetchData();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: number) => {
    try { await deleteBodyMeasurement(id); toast.success("已删除"); fetchData(); }
    catch (err: any) { toast.error(err.message); }
  };

  // 为图表格式化数据
  const chartData = measurements.map((m) => ({
    date: m.measureDate,
    体重: Number(m.weightKg),
    胸围: Number(m.chestCm),
    腰围: Number(m.waistCm),
    臀围: Number(m.hipCm),
    臂围: Number(m.armCm),
    ...m,
  }));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">身体数据</h1>
          <p className="mt-1 text-muted-foreground">追踪你的身体变化趋势</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> 记录数据
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>记录身体数据</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>日期</Label>
                <Input type="date" value={formDate} onChange={(e) => setFormDate(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "体重 (kg)", value: formWeight, setter: setFormWeight, placeholder: "例如: 70" },
                  { label: "胸围 (cm)", value: formChest, setter: setFormChest, placeholder: "例如: 95" },
                  { label: "腰围 (cm)", value: formWaist, setter: setFormWaist, placeholder: "例如: 80" },
                  { label: "臀围 (cm)", value: formHip, setter: setFormHip, placeholder: "例如: 95" },
                  { label: "臂围 (cm)", value: formArm, setter: setFormArm, placeholder: "例如: 35" },
                ].map((field) => (
                  <div key={field.label} className="space-y-1">
                    <Label className="text-xs">{field.label}</Label>
                    <Input type="number" step="0.1" value={field.value} onChange={(e) => field.setter(e.target.value)} placeholder={field.placeholder} />
                  </div>
                ))}
              </div>
              <Button className="w-full" onClick={handleSubmit}>保存</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* 时间范围选择 */}
      <Tabs value={period} onValueChange={(v: string | null) => setPeriod((v || "MONTH") as ChartPeriod)}>
        <TabsList>
          <TabsTrigger value="WEEK">本周</TabsTrigger>
          <TabsTrigger value="MONTH">本月</TabsTrigger>
          <TabsTrigger value="YEAR">本年</TabsTrigger>
        </TabsList>
      </Tabs>

      {loading ? (
        <LoadingSpinner className="mt-10" />
      ) : measurements.length === 0 ? (
        <EmptyState icon={<Ruler className="h-10 w-10" />} title="还没有身体数据" description="点击上方按钮记录你的第一次测量" />
      ) : (
        <>
          {/* 折线图 */}
          <Card>
            <CardHeader>
              <CardTitle>身体数据趋势</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fontSize: 12 }} />
                  <YAxis className="text-xs" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  {METRICS.map((metric) => (
                    <Line
                      key={metric.key}
                      type="monotone"
                      dataKey={metric.label}
                      stroke={metric.color}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* 历史记录列表 */}
          <Card>
            <CardHeader>
              <CardTitle>历史记录</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {measurements.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                    <div className="text-sm">
                      <span className="font-medium">{m.measureDate}</span>
                      <span className="ml-3 text-muted-foreground">
                        体重: {String(m.weightKg)}kg · 胸围: {String(m.chestCm)}cm · 腰围: {String(m.waistCm)}cm
                      </span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)} className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
