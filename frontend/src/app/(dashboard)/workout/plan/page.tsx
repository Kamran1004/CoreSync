"use client";

import { useEffect, useState } from "react";
import { generateWorkoutPlan, getCurrentWorkoutPlan } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { EmptyState } from "@/components/shared/EmptyState";
import { toast } from "sonner";
import { Bot, Sparkles, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function WorkoutPlanPage() {
  const [plan, setPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    getCurrentWorkoutPlan()
      .then((p) => { if (p) setPlan((p as any).content || JSON.stringify(p)); })
      .catch(() => { /* no plan yet */ })
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await generateWorkoutPlan();
      setPlan((result as any).content || JSON.stringify(result));
      toast.success("AI 训练计划已生成！");
    } catch (err: any) {
      // If AI API fails, use a default fallback message
      toast.error(err.message || "AI 服务暂时不可用，请稍后重试");
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="mt-20" />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI 健身指导</h1>
          <p className="mt-1 text-muted-foreground">
            基于你的身体数据和目标，AI 为你定制训练计划
          </p>
        </div>
        <Button onClick={handleGenerate} disabled={generating}>
          {generating ? (
            <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> 生成中...</>
          ) : (
            <><Sparkles className="mr-2 h-4 w-4" /> {plan ? "重新生成" : "生成计划"}</>
          )}
        </Button>
      </div>

      {!plan ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={<Bot className="h-12 w-12" />}
              title="还没有训练计划"
              description="点击上方按钮，让 AI 为你生成一份个性化的周训练计划"
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              AI 个性化训练计划
            </CardTitle>
            <CardDescription>根据你的身体数据和目标自动生成</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown>{plan}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
