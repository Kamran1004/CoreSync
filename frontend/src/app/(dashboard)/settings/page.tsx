"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getProfile, updateProfile } from "@/lib/api";
import type { UserProfile, ActivityLevel, FitnessGoal } from "@/types";
import { ACTIVITY_LEVEL_LABELS, FITNESS_GOAL_LABELS } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";
import { LogOut, Save } from "lucide-react";

export default function SettingsPage() {
  const { user, logout, refreshProfile } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch(() => toast.error("无法加载个人资料"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await updateProfile(profile);
      await refreshProfile();
      toast.success("个人资料已更新，营养目标将自动重新计算");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="mt-20" />;
  if (!profile) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">个人设置</h1>
        <p className="mt-1 text-muted-foreground">管理你的账号和身体资料</p>
      </div>

      {/* 账号信息 */}
      <Card>
        <CardHeader>
          <CardTitle>账号信息</CardTitle>
          <CardDescription>你的登录邮箱</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>邮箱</Label>
            <Input value={user?.email || ""} disabled />
          </div>
        </CardContent>
      </Card>

      {/* 身体资料 */}
      <Card>
        <CardHeader>
          <CardTitle>身体资料</CardTitle>
          <CardDescription>修改后将自动重新计算你的营养目标</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>性别</Label>
            <div className="flex gap-2">
              {(["MALE", "FEMALE"] as const).map((g) => (
                <Button
                  key={g}
                  variant={profile.gender === g ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setProfile({ ...profile, gender: g })}
                >
                  {g === "MALE" ? "男" : "女"}
                </Button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label>年龄</Label>
              <Input type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>身高 (cm)</Label>
              <Input type="number" step="0.1" value={Number(profile.heightCm)} onChange={(e) => setProfile({ ...profile, heightCm: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <Label>体重 (kg)</Label>
              <Input type="number" step="0.1" value={Number(profile.weightKg)} onChange={(e) => setProfile({ ...profile, weightKg: parseFloat(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>运动水平</Label>
            <Select value={profile.activityLevel} onValueChange={(v: string | null) => setProfile({ ...profile, activityLevel: (v || "MODERATELY_ACTIVE") as ActivityLevel })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(ACTIVITY_LEVEL_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>健身目标</Label>
            <div className="flex gap-2">
              {Object.entries(FITNESS_GOAL_LABELS).map(([k, v]) => (
                <Button
                  key={k}
                  variant={profile.goal === k ? "default" : "outline"}
                  className="flex-1"
                  onClick={() => setProfile({ ...profile, goal: k as FitnessGoal })}
                >
                  {v}
                </Button>
              ))}
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Save className="mr-2 h-4 w-4" />
            {saving ? "保存中..." : "保存修改"}
          </Button>
        </CardContent>
      </Card>

      <Separator />

      <Button variant="destructive" className="w-full" onClick={logout}>
        <LogOut className="mr-2 h-4 w-4" /> 退出登录
      </Button>
    </div>
  );
}
