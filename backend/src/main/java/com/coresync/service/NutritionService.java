package com.coresync.service;

import com.coresync.model.entity.NutritionLog;
import com.coresync.model.entity.NutritionTarget;
import com.coresync.model.entity.User;
import com.coresync.model.entity.UserProfile;
import com.coresync.repository.NutritionLogRepository;
import com.coresync.repository.NutritionTargetRepository;
import com.coresync.repository.UserProfileRepository;
import com.coresync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NutritionService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final NutritionTargetRepository targetRepository;
    private final NutritionLogRepository logRepository;
    private final BMRCalculator bmrCalculator;

    /**
     * 获取或计算今日营养目标
     * 如果今天已有记录则直接返回，否则重新计算并保存
     */
    @Transactional
    public NutritionTarget getOrCalculateTodayTarget(Long userId) {
        LocalDate today = LocalDate.now();

        // 先查找今天是否已有目标
        Optional<NutritionTarget> existing = targetRepository
                .findByUserIdAndTargetDate(userId, today);
        if (existing.isPresent()) {
            return existing.get();
        }

        return calculateAndSave(userId, today);
    }

    /**
     * 强制重新计算营养目标（例如用户修改了个人资料）
     */
    @Transactional
    public NutritionTarget recalculate(Long userId) {
        LocalDate today = LocalDate.now();

        // 删除今天的旧目标（如果有）
        targetRepository.findByUserIdAndTargetDate(userId, today)
                .ifPresent(targetRepository::delete);

        return calculateAndSave(userId, today);
    }

    private NutritionTarget calculateAndSave(Long userId, LocalDate date) {
        UserProfile profile = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("请先完善个人资料"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        int bmr = bmrCalculator.calculateBMR(profile);
        int tdee = bmrCalculator.calculateTDEE(profile);
        int targetCalories = bmrCalculator.calculateTargetCalories(profile);
        BMRCalculator.MacroResult macros = bmrCalculator.calculateMacros(profile, targetCalories);

        NutritionTarget target = NutritionTarget.builder()
                .user(user)
                .targetDate(date)
                .targetCalories(targetCalories)
                .bmr(bmr)
                .tdee(tdee)
                .proteinG(macros.proteinG())
                .carbsG(macros.carbsG())
                .fatG(macros.fatG())
                .build();

        return targetRepository.save(target);
    }

    /**
     * 获取今日营养摄入汇总
     * 返回目标热量/营养素 + 已摄入量 + 剩余量
     */
    public NutritionSummary getTodaySummary(Long userId) {
        NutritionTarget target = getOrCalculateTodayTarget(userId);
        List<NutritionLog> logs = logRepository.findByUserIdAndDate(userId, LocalDate.now());

        int consumedCalories = logs.stream().mapToInt(NutritionLog::getCalories).sum();
        BigDecimal consumedProtein = logs.stream()
                .map(NutritionLog::getProteinG)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal consumedCarbs = logs.stream()
                .map(NutritionLog::getCarbsG)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal consumedFat = logs.stream()
                .map(NutritionLog::getFatG)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new NutritionSummary(
                target.getTargetCalories(),
                consumedCalories,
                target.getTargetCalories() - consumedCalories,
                target.getProteinG(),
                consumedProtein.setScale(1, RoundingMode.HALF_UP),
                target.getCarbsG(),
                consumedCarbs.setScale(1, RoundingMode.HALF_UP),
                target.getFatG(),
                consumedFat.setScale(1, RoundingMode.HALF_UP)
        );
    }

    /**
     * 营养摄入汇总 DTO
     */
    public record NutritionSummary(
            int targetCalories,
            int consumedCalories,
            int remainingCalories,
            BigDecimal targetProtein,
            BigDecimal consumedProtein,
            BigDecimal targetCarbs,
            BigDecimal consumedCarbs,
            BigDecimal targetFat,
            BigDecimal consumedFat
    ) {}
}
