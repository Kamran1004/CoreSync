package com.coresync.service;

import com.coresync.model.entity.FoodItem;
import com.coresync.model.entity.NutritionLog;
import com.coresync.model.entity.User;
import com.coresync.repository.FoodItemRepository;
import com.coresync.repository.NutritionLogRepository;
import com.coresync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NutritionLogService {

    private final NutritionLogRepository logRepository;
    private final FoodItemRepository foodItemRepository;
    private final UserRepository userRepository;

    /**
     * 按日期查询饮食记录
     */
    public List<NutritionLog> getByDate(Long userId, LocalDate date) {
        return logRepository.findByUserIdAndDate(userId, date);
    }

    /**
     * 新增饮食记录
     * 根据食物数据和重量自动计算热量和宏量素
     */
    @Transactional
    public NutritionLog create(Long userId, Long foodItemId, BigDecimal weightG,
                                NutritionLog.MealType mealType, LocalDateTime logDatetime) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        FoodItem food = foodItemRepository.findById(foodItemId)
                .orElseThrow(() -> new RuntimeException("食物不存在"));

        // 自动计算营养素：实际摄入 = 每100g含量 × (重量 / 100)
        BigDecimal multiplier = weightG.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);

        int calories = (int) Math.round(food.getCaloriesPer100g().doubleValue() * multiplier.doubleValue());
        BigDecimal proteinG = food.getProteinPer100g().multiply(multiplier)
                .setScale(1, RoundingMode.HALF_UP);
        BigDecimal carbsG = food.getCarbsPer100g().multiply(multiplier)
                .setScale(1, RoundingMode.HALF_UP);
        BigDecimal fatG = food.getFatPer100g().multiply(multiplier)
                .setScale(1, RoundingMode.HALF_UP);

        NutritionLog log = NutritionLog.builder()
                .user(user)
                .foodItem(food)
                .mealType(mealType)
                .weightG(weightG)
                .calories(calories)
                .proteinG(proteinG)
                .carbsG(carbsG)
                .fatG(fatG)
                .logDatetime(logDatetime != null ? logDatetime : LocalDateTime.now())
                .build();

        return logRepository.save(log);
    }

    /**
     * 删除饮食记录
     */
    @Transactional
    public void delete(Long id) {
        logRepository.deleteById(id);
    }
}
