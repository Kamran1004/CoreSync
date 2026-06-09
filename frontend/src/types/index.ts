// ==================== 用户与认证 ====================

export interface User {
  id: number;
  email: string;
  createdAt: string;
  profile?: UserProfile;
}

export interface UserProfile {
  id: number;
  gender: "MALE" | "FEMALE";
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
}

export type ActivityLevel =
  | "SEDENTARY"       // 久坐不动 (1.2)
  | "LIGHTLY_ACTIVE"  // 轻度活动 (1.375)
  | "MODERATELY_ACTIVE" // 中度活动 (1.55)
  | "VERY_ACTIVE"     // 高度活动 (1.725)
  | "EXTREMELY_ACTIVE"; // 极高活动 (1.9)

export type FitnessGoal =
  | "LOSE_FAT"       // 减脂
  | "BUILD_MUSCLE"   // 增肌
  | "MAINTAIN";      // 维持体重

export const ACTIVITY_LEVEL_LABELS: Record<ActivityLevel, string> = {
  SEDENTARY: "久坐不动（几乎不运动）",
  LIGHTLY_ACTIVE: "轻度活动（每周 1-3 天运动）",
  MODERATELY_ACTIVE: "中度活动（每周 3-5 天运动）",
  VERY_ACTIVE: "高度活动（每周 6-7 天运动）",
  EXTREMELY_ACTIVE: "极高活动（每天高强度训练）",
};

export const FITNESS_GOAL_LABELS: Record<FitnessGoal, string> = {
  LOSE_FAT: "减脂",
  BUILD_MUSCLE: "增肌",
  MAINTAIN: "维持体重",
};

// ==================== 营养 ====================

export interface NutritionTarget {
  id: number;
  targetDate: string;
  targetCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  bmr: number;
  tdee: number;
}

export interface FoodItem {
  id: number;
  name: string;
  category: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  isCustom: boolean;
}

export interface NutritionLog {
  id: number;
  mealType: MealType;
  foodItem: FoodItem;
  weightG: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  logDatetime: string;
}

export type MealType = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  BREAKFAST: "早餐",
  LUNCH: "午餐",
  DINNER: "晚餐",
  SNACK: "加餐",
};

export interface NutritionSummary {
  targetCalories: number;
  consumedCalories: number;
  remainingCalories: number;
  targetProtein: number;
  consumedProtein: number;
  targetCarbs: number;
  consumedCarbs: number;
  targetFat: number;
  consumedFat: number;
}

// ==================== 健身 ====================

export interface Exercise {
  id: number;
  name: string;
  bodyPart: string;
  isCustom: boolean;
}

export const BODY_PARTS = [
  "胸部", "背部", "肩部", "腿部", "手臂", "核心", "全身", "有氧",
] as const;

export type BodyPart = (typeof BODY_PARTS)[number];

export interface WorkoutSet {
  id?: number;
  exerciseId: number;
  exerciseName?: string;
  exercise?: Exercise;  // 后端返回的嵌套对象
  bodyPart: string;
  setNumber: number;
  reps: number;
  weightKg: number;
}

export interface WorkoutLog {
  id: number;
  workoutDate: string;
  durationMinutes: number;
  notes?: string;
  sets: WorkoutSet[];
}

export interface WorkoutPlan {
  id: number;
  createdAt: string;
  content: string;        // AI 生成的 Markdown 计划内容
  weeklySchedule: string; // JSON: 每周训练安排
}

// ==================== 身体数据 ====================

export interface BodyMeasurement {
  id: number;
  measureDate: string;
  weightKg: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  armCm: number;
}

export type ChartPeriod = "WEEK" | "MONTH" | "YEAR";

// ==================== API 通用类型 ====================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  gender: "MALE" | "FEMALE";
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: FitnessGoal;
}

export interface LoginResponse {
  token: string;
  user: User;
}
