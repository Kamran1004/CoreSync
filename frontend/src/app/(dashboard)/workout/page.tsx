"use client";

import { useEffect, useState, useCallback } from "react";
import { getWorkoutLogs, createWorkoutLog, deleteWorkoutLog, getExercises, createCustomExercise } from "@/lib/api";
import type { WorkoutLog, Exercise } from "@/types";
import { BODY_PARTS } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Trash2, Dumbbell } from "lucide-react";

interface SetInput {
  exerciseId: number;
  exerciseName: string;
  bodyPart: string;
  setNumber: number;
  reps: number;
  weightKg: number;
}

export default function WorkoutPage() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  // 表单
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [sets, setSets] = useState<SetInput[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedBodyPart, setSelectedBodyPart] = useState("");

  const today = new Date().toISOString().split("T")[0];

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getWorkoutLogs({ date: today });
      setLogs(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [today]);

  const loadExercises = useCallback(async () => {
    try {
      const data = await getExercises(selectedBodyPart || undefined);
      setExercises(data);
    } catch { /* ignore */ }
  }, [selectedBodyPart]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);
  useEffect(() => { loadExercises(); }, [loadExercises]);

  const addSet = () => {
    setSets([...sets, { exerciseId: 0, exerciseName: "", bodyPart: selectedBodyPart, setNumber: sets.length + 1, reps: 10, weightKg: 0 }]);
  };

  const updateSet = (index: number, field: string, value: any) => {
    const updated = [...sets];
    (updated[index] as any)[field] = value;
    if (field === "exerciseId") {
      const ex = exercises.find((e) => e.id === value);
      if (ex) {
        updated[index].exerciseName = ex.name;
        updated[index].bodyPart = ex.bodyPart;
      }
    }
    setSets(updated);
  };

  const removeSet = (index: number) => {
    setSets(sets.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!duration || sets.length === 0) {
      toast.error("请填写训练时长和至少一组训练");
      return;
    }
    try {
      await createWorkoutLog({
        workoutDate: today,
        durationMinutes: parseInt(duration),
        notes: notes || undefined,
        sets: sets.map((s) => ({
          exerciseId: s.exerciseId,
          bodyPart: s.bodyPart,
          setNumber: s.setNumber,
          reps: s.reps,
          weightKg: s.weightKg,
        })),
      });
      toast.success("训练记录已保存");
      setDialogOpen(false);
      resetForm();
      fetchLogs();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const resetForm = () => {
    setDuration("");
    setNotes("");
    setSets([]);
  };

  const handleDelete = async (id: number) => {
    try { await deleteWorkoutLog(id); toast.success("已删除"); fetchLogs(); }
    catch (err: any) { toast.error(err.message); }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">健身记录</h1>
          <p className="mt-1 text-muted-foreground">{today}</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> 记录训练
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>记录今日训练</DialogTitle>
            </DialogHeader>
            <div className="max-h-[60vh] space-y-4 overflow-y-auto pt-2">
              <div className="space-y-2">
                <Label>训练时长 (分钟)</Label>
                <Input type="number" placeholder="例如: 60" value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>筛选动作部位</Label>
                <Select value={selectedBodyPart} onValueChange={(v: string | null) => setSelectedBodyPart(v || "")}>
                  <SelectTrigger><SelectValue placeholder="全部部位" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="全部">全部部位</SelectItem>
                    {BODY_PARTS.map((bp) => <SelectItem key={bp} value={bp}>{bp}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>训练组</Label>
                  <Button variant="outline" size="sm" onClick={addSet}>+ 添加一组</Button>
                </div>
                {sets.map((set, i) => (
                  <div key={i} className="flex items-end gap-2 rounded-lg border border-border p-2">
                    <div className="flex-1 space-y-1">
                      <Select value={set.exerciseId ? String(set.exerciseId) : ""} onValueChange={(v: string | null) => updateSet(i, "exerciseId", parseInt(v || "0"))}>
                        <SelectTrigger className="text-xs"><SelectValue placeholder="选择动作" /></SelectTrigger>
                        <SelectContent>
                          {exercises.map((ex) => (
                            <SelectItem key={ex.id} value={String(ex.id)}>{ex.name} ({ex.bodyPart})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <div className="flex gap-1">
                        <Input type="number" placeholder="次数" className="h-8 text-xs" value={set.reps || ""} onChange={(e) => updateSet(i, "reps", parseInt(e.target.value) || 0)} />
                        <Input type="number" step="0.5" placeholder="重量kg" className="h-8 text-xs" value={set.weightKg || ""} onChange={(e) => updateSet(i, "weightKg", parseFloat(e.target.value) || 0)} />
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeSet(i)} className="shrink-0 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label>备注</Label>
                <Textarea placeholder="训练感受、备注..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
              </div>
              <Button className="w-full" onClick={handleSubmit} disabled={sets.length === 0}>保存训练记录</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <LoadingSpinner className="mt-10" />
      ) : logs.length === 0 ? (
        <EmptyState icon={<Dumbbell className="h-10 w-10" />} title="今天还没有训练记录" description="点击上方按钮记录训练" />
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <Card key={log.id}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-base">
                  <span>🏋️ 训练 · {log.durationMinutes} 分钟</span>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(log.id)} className="text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {log.sets?.map((set, i) => (
                    <div key={set.id || i} className="flex items-center justify-between rounded bg-muted/50 px-3 py-1.5 text-sm">
                      <span className="font-medium">{set.exercise?.name || "动作"}</span>
                      <span className="text-muted-foreground">
                        {set.reps} 次 × {String(set.weightKg)}kg · {set.bodyPart}
                      </span>
                    </div>
                  ))}
                </div>
                {log.notes && <p className="mt-2 text-sm text-muted-foreground">{log.notes}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
