"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { register } from "@/lib/api";
import type { ActivityLevel, FitnessGoal } from "@/types";
import { ACTIVITY_LEVEL_LABELS, FITNESS_GOAL_LABELS } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Dumbbell } from "lucide-react";

const STEPS = ["账号信息", "身体资料"];

export default function RegisterPage() {
  const router = useRouter();
  const auth = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Step 1: 账号信息
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step 2: 身体资料
  const [gender, setGender] = useState<"MALE" | "FEMALE">("MALE");
  const [age, setAge] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>("MODERATELY_ACTIVE");
  const [goal, setGoal] = useState<FitnessGoal>("BUILD_MUSCLE");

  const handleNext = () => {
    if (!phone.trim()) {
      toast.error("请填写手机号");
      return;
    }
    if (!password) {
      toast.error("请填写密码");
      return;
    }
    if (password.length < 6) {
      toast.error("密码长度至少 6 位");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("两次密码输入不一致");
      return;
    }
    setStep(1);
  };

  const handleSubmit = async () => {
    if (!age || !heightCm || !weightKg) {
      toast.error("请填写完整的身体资料");
      return;
    }
    setLoading(true);
    try {
      const result = await register({
        phone: phone.trim(),
        password,
        gender,
        age: parseInt(age),
        heightCm: parseFloat(heightCm),
        weightKg: parseFloat(weightKg),
        activityLevel,
        goal,
      });
      auth.login({ id: result.user.id, email: result.user.email, createdAt: "", profile: result.user.profile });
      toast.success("注册成功！正在为你计算营养目标...");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "注册失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-sky-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Dumbbell className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold">注册 CoreSync</CardTitle>
          <CardDescription>
            {step === 0
              ? "创建你的账号，开始健身之旅"
              : "告诉我们你的身体数据，帮你定制计划"}
          </CardDescription>
          {/* 步骤指示器 */}
          <div className="mt-4 flex items-center justify-center gap-2">
            {STEPS.map((label, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    i <= step
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i + 1}
                </div>
                <span className="text-xs text-muted-foreground">{label}</span>
                {i < STEPS.length - 1 && (
                  <div className="h-px w-6 bg-border" />
                )}
              </div>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {step === 0 ? (
            /* Step 1: 账号信息 */
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">手机号</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="请输入手机号"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="至少 6 位字符"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">确认密码</Label>
                <Input
                  id="confirm"
                  type="password"
                  placeholder="再次输入密码"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <Button onClick={handleNext} className="w-full">
                下一步
              </Button>
            </div>
          ) : (
            /* Step 2: 身体资料 */
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>性别</Label>
                <div className="flex gap-3">
                  {(["MALE", "FEMALE"] as const).map((g) => (
                    <Button
                      key={g}
                      type="button"
                      variant={gender === g ? "default" : "outline"}
                      className="flex-1"
                      onClick={() => setGender(g)}
                    >
                      {g === "MALE" ? "男" : "女"}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">年龄</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="例如: 25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="height">身高 (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    step="0.1"
                    placeholder="例如: 175"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">体重 (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    placeholder="例如: 70"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>运动水平</Label>
                <Select
                  value={activityLevel}
                  onValueChange={(v: string | null) => setActivityLevel((v || "MODERATELY_ACTIVE") as ActivityLevel)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ACTIVITY_LEVEL_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>健身目标</Label>
                <div className="flex gap-2">
                  {Object.entries(FITNESS_GOAL_LABELS).map(([key, label]) => (
                    <Button
                      key={key}
                      type="button"
                      variant={goal === key ? "default" : "outline"}
                      className="flex-1"
                      onClick={() => setGoal(key as FitnessGoal)}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setStep(0)}
                >
                  上一步
                </Button>
                <Button className="flex-1" onClick={handleSubmit} disabled={loading}>
                  {loading ? "注册中..." : "完成注册"}
                </Button>
              </div>
            </div>
          )}
          <p className="mt-4 text-center text-sm text-muted-foreground">
            已有账号？{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              去登录
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
