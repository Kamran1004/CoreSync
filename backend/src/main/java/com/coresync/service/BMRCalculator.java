package com.coresync.service;

import com.coresync.model.entity.UserProfile;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Mifflin-St Jeor 基础代谢率 (BMR) 计算器
 *
 * 公式来源: Mifflin MD, St Jeor ST, et al. (1990)
 * "A new predictive equation for resting energy expenditure in healthy individuals."
 * American Journal of Clinical Nutrition.
 *
 * 男性: BMR = 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 + 5
 * 女性: BMR = 10 × 体重(kg) + 6.25 × 身高(cm) - 5 × 年龄 - 161
 */
@Slf4j
@Component
public class BMRCalculator {

    /**
     * 运动系数映射
     */
    public static double getActivityMultiplier(UserProfile.ActivityLevel level) {
        return switch (level) {
            case SEDENTARY -> 1.2;
            case LIGHTLY_ACTIVE -> 1.375;
            case MODERATELY_ACTIVE -> 1.55;
            case VERY_ACTIVE -> 1.725;
            case EXTREMELY_ACTIVE -> 1.9;
        };
    }

    /**
     * 计算基础代谢率 (BMR)
     *
     * @return BMR (kcal/天)，四舍五入到整数
     */
    public int calculateBMR(UserProfile profile) {
        double weight = profile.getWeightKg().doubleValue();
        double height = profile.getHeightCm().doubleValue();
        int age = profile.getAge();

        double bmr;
        if (profile.getGender() == UserProfile.Gender.MALE) {
            bmr = 10 * weight + 6.25 * height - 5 * age + 5;
        } else {
            bmr = 10 * weight + 6.25 * height - 5 * age - 161;
        }

        int result = (int) Math.round(bmr);
        log.debug("BMR calculated: {} kcal for user (gender={}, weight={}, height={}, age={})",
                result, profile.getGender(), weight, height, age);
        return result;
    }

    /**
     * 计算每日总消耗 (TDEE)
     * TDEE = BMR × 运动系数
     *
     * @return TDEE (kcal/天)，四舍五入到整数
     */
    public int calculateTDEE(UserProfile profile) {
        int bmr = calculateBMR(profile);
        double multiplier = getActivityMultiplier(profile.getActivityLevel());
        int tdee = (int) Math.round(bmr * multiplier);
        log.debug("TDEE calculated: {} kcal (BMR={} × {})", tdee, bmr, multiplier);
        return tdee;
    }

    /**
     * 根据健身目标计算目标热量
     *
     * 减脂: TDEE - 400 kcal (适中的热量缺口)
     * 增肌: TDEE + 250 kcal (适中的热量盈余)
     * 维持: TDEE
     *
     * @return 每日目标热量 (kcal)
     */
    public int calculateTargetCalories(UserProfile profile) {
        int tdee = calculateTDEE(profile);

        return switch (profile.getGoal()) {
            case LOSE_FAT -> {
                int target = tdee - 400;
                // 安全下限：不低于 BMR（避免代谢损伤）
                int bmr = calculateBMR(profile);
                yield Math.max(target, bmr);
            }
            case BUILD_MUSCLE -> tdee + 250;
            case MAINTAIN -> tdee;
        };
    }

    /**
     * 计算宏量营养素分配
     *
     * 科学依据：
     * - 蛋白质: 1.6~2.2g / kg 体重（增肌取高值 2.0g，减脂 2.0g 防止肌肉流失，维持 1.6g）
     * - 脂肪: 占总热量 25%（适中比例，平衡健康与口感）
     * - 碳水: 剩余热量（1g 碳水 = 4kcal）
     *
     * 热量换算系数:
     *   1g 蛋白质 = 4 kcal
     *   1g 碳水 = 4 kcal
     *   1g 脂肪 = 9 kcal
     *
     * @return MacroResult 包含蛋白质(g)、碳水(g)、脂肪(g)
     */
    public MacroResult calculateMacros(UserProfile profile, int targetCalories) {
        double weight = profile.getWeightKg().doubleValue();

        // 蛋白质：根据目标调整 g/kg 系数
        double proteinPerKg = switch (profile.getGoal()) {
            case BUILD_MUSCLE -> 2.0;  // 增肌需要更多蛋白质
            case LOSE_FAT -> 2.0;      // 减脂高蛋白防止肌肉流失
            case MAINTAIN -> 1.6;       // 维持期适中
        };
        BigDecimal proteinG = BigDecimal.valueOf(weight * proteinPerKg)
                .setScale(1, RoundingMode.HALF_UP);

        // 脂肪：占总热量 25%
        int fatCalories = (int) Math.round(targetCalories * 0.25);
        BigDecimal fatG = BigDecimal.valueOf(fatCalories / 9.0)
                .setScale(1, RoundingMode.HALF_UP);

        // 碳水：剩余热量
        int proteinCalories = (int) Math.round(proteinG.doubleValue() * 4);
        int carbsCalories = targetCalories - proteinCalories - fatCalories;
        // 确保碳水不低于 0
        carbsCalories = Math.max(carbsCalories, 0);
        BigDecimal carbsG = BigDecimal.valueOf(carbsCalories / 4.0)
                .setScale(1, RoundingMode.HALF_UP);

        log.debug("Macros: protein={}g, carbs={}g, fat={}g (targetCalories={})",
                proteinG, carbsG, fatG, targetCalories);

        return new MacroResult(proteinG, carbsG, fatG);
    }

    /**
     * 宏量营养素计算结果
     */
    public record MacroResult(BigDecimal proteinG, BigDecimal carbsG, BigDecimal fatG) {}
}
