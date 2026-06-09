import type {
  ApiResponse,
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  UserProfile,
  NutritionTarget,
  NutritionLog,
  NutritionSummary,
  FoodItem,
  WorkoutLog,
  WorkoutSet,
  WorkoutPlan,
  Exercise,
  BodyMeasurement,
  ChartPeriod,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ==================== 通用请求封装 ====================

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("coresync_token");
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: "请求失败" }));
    throw new ApiError(body.message || `HTTP ${res.status}`, res.status);
  }

  return res.json();
}

// ==================== 认证 ====================

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const res = await request<ApiResponse<LoginResponse>>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (res.data.token) {
    localStorage.setItem("coresync_token", res.data.token);
  }
  return res.data;
}

export async function register(data: RegisterRequest): Promise<LoginResponse> {
  const res = await request<ApiResponse<LoginResponse>>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (res.data.token) {
    localStorage.setItem("coresync_token", res.data.token);
  }
  return res.data;
}

export function logout(): void {
  localStorage.removeItem("coresync_token");
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

// ==================== 用户 ====================

export async function getProfile(): Promise<UserProfile> {
  const res = await request<ApiResponse<UserProfile>>("/user/profile");
  return res.data;
}

export async function updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
  const res = await request<ApiResponse<UserProfile>>("/user/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return res.data;
}

// ==================== 营养规划 ====================

export async function getTodayTarget(): Promise<NutritionTarget> {
  const res = await request<ApiResponse<NutritionTarget>>("/nutrition/target/today");
  return res.data;
}

export async function calculateNutritionTarget(): Promise<NutritionTarget> {
  const res = await request<ApiResponse<NutritionTarget>>("/nutrition/target/calculate", {
    method: "POST",
  });
  return res.data;
}

export async function getTodaySummary(): Promise<NutritionSummary> {
  const res = await request<ApiResponse<NutritionSummary>>("/nutrition/summary/today");
  return res.data;
}

// ==================== 饮食记录 ====================

export async function getNutritionLogs(date: string): Promise<NutritionLog[]> {
  const res = await request<ApiResponse<NutritionLog[]>>(`/nutrition/log?date=${date}`);
  return res.data;
}

export async function createNutritionLog(data: {
  mealType: string;
  foodItemId: number;
  weightG: number;
  logDatetime: string;
}): Promise<NutritionLog> {
  const res = await request<ApiResponse<NutritionLog>>("/nutrition/log", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function deleteNutritionLog(id: number): Promise<void> {
  await request(`/nutrition/log/${id}`, { method: "DELETE" });
}

// ==================== 食物库 ====================

export async function searchFood(search: string): Promise<FoodItem[]> {
  const res = await request<ApiResponse<FoodItem[]>>(`/food?search=${encodeURIComponent(search)}`);
  return res.data;
}

export async function getFoodCategories(): Promise<string[]> {
  const res = await request<ApiResponse<string[]>>("/food/categories");
  return res.data;
}

export async function createCustomFood(data: {
  name: string;
  category: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
}): Promise<FoodItem> {
  const res = await request<ApiResponse<FoodItem>>("/food", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return res.data;
}

// ==================== 健身记录 ====================

export async function getWorkoutLogs(params: {
  date?: string;
  bodyPart?: string;
}): Promise<WorkoutLog[]> {
  const searchParams = new URLSearchParams();
  if (params.date) searchParams.set("date", params.date);
  if (params.bodyPart) searchParams.set("bodyPart", params.bodyPart);
  const res = await request<ApiResponse<WorkoutLog[]>>(`/workout/log?${searchParams}`);
  return res.data;
}

export async function createWorkoutLog(data: {
  workoutDate: string;
  durationMinutes: number;
  notes?: string;
  sets: Omit<WorkoutSet, "id">[];
}): Promise<WorkoutLog> {
  const res = await request<ApiResponse<WorkoutLog>>("/workout/log", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function deleteWorkoutLog(id: number): Promise<void> {
  await request(`/workout/log/${id}`, { method: "DELETE" });
}

export async function getWorkoutHistory(start: string, end: string): Promise<WorkoutLog[]> {
  const res = await request<ApiResponse<WorkoutLog[]>>(
    `/workout/log/history?start=${start}&end=${end}`
  );
  return res.data;
}

// ==================== 动作库 ====================

export async function getExercises(bodyPart?: string): Promise<Exercise[]> {
  const url = bodyPart
    ? `/exercise?bodyPart=${encodeURIComponent(bodyPart)}`
    : "/exercise";
  const res = await request<ApiResponse<Exercise[]>>(url);
  return res.data;
}

export async function createCustomExercise(data: {
  name: string;
  bodyPart: string;
}): Promise<Exercise> {
  const res = await request<ApiResponse<Exercise>>("/exercise", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return res.data;
}

// ==================== AI 健身指导 ====================

export async function generateWorkoutPlan(): Promise<WorkoutPlan> {
  const res = await request<ApiResponse<WorkoutPlan>>("/workout/plan/generate", {
    method: "POST",
  });
  return res.data;
}

export async function getCurrentWorkoutPlan(): Promise<WorkoutPlan | null> {
  const res = await request<ApiResponse<WorkoutPlan | null>>("/workout/plan/current");
  return res.data;
}

// ==================== 身体数据 ====================

export async function getBodyMeasurements(period: ChartPeriod): Promise<BodyMeasurement[]> {
  const res = await request<ApiResponse<BodyMeasurement[]>>(
    `/body/measurement?period=${period}`
  );
  return res.data;
}

export async function createBodyMeasurement(data: {
  measureDate: string;
  weightKg: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  armCm: number;
}): Promise<BodyMeasurement> {
  const res = await request<ApiResponse<BodyMeasurement>>("/body/measurement", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function deleteBodyMeasurement(id: number): Promise<void> {
  await request(`/body/measurement/${id}`, { method: "DELETE" });
}

export { ApiError };
