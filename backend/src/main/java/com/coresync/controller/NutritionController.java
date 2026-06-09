package com.coresync.controller;

import com.coresync.model.dto.ApiResponse;
import com.coresync.model.entity.NutritionLog;
import com.coresync.model.entity.NutritionTarget;
import com.coresync.service.NutritionLogService;
import com.coresync.service.NutritionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/nutrition")
@RequiredArgsConstructor
public class NutritionController {

    private final NutritionService nutritionService;
    private final NutritionLogService logService;

    // ==================== 营养目标 ====================

    /**
     * GET /api/nutrition/target/today
     * 获取今日营养目标
     */
    @GetMapping("/target/today")
    public ResponseEntity<ApiResponse<NutritionTarget>> getTodayTarget(
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        NutritionTarget target = nutritionService.getOrCalculateTodayTarget(userId);
        return ResponseEntity.ok(ApiResponse.ok(target));
    }

    /**
     * POST /api/nutrition/target/calculate
     * 重新计算营养目标
     */
    @PostMapping("/target/calculate")
    public ResponseEntity<ApiResponse<NutritionTarget>> recalculate(
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        NutritionTarget target = nutritionService.recalculate(userId);
        return ResponseEntity.ok(ApiResponse.ok(target, "营养目标已重新计算"));
    }

    /**
     * GET /api/nutrition/summary/today
     * 获取今日营养摄入汇总 + 剩余
     */
    @GetMapping("/summary/today")
    public ResponseEntity<ApiResponse<NutritionService.NutritionSummary>> getTodaySummary(
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        NutritionService.NutritionSummary summary = nutritionService.getTodaySummary(userId);
        return ResponseEntity.ok(ApiResponse.ok(summary));
    }

    // ==================== 饮食记录 ====================

    /**
     * GET /api/nutrition/log?date=2024-01-01
     * 按日期查询饮食记录
     */
    @GetMapping("/log")
    public ResponseEntity<ApiResponse<List<NutritionLog>>> getLogs(
            @RequestParam LocalDate date,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        List<NutritionLog> logs = logService.getByDate(userId, date);
        return ResponseEntity.ok(ApiResponse.ok(logs));
    }

    /**
     * POST /api/nutrition/log
     * 新增一条饮食记录
     */
    @PostMapping("/log")
    public ResponseEntity<ApiResponse<NutritionLog>> createLog(
            @RequestBody CreateNutritionLogRequest request,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        NutritionLog log = logService.create(
                userId,
                request.foodItemId(),
                request.weightG(),
                request.mealType(),
                request.logDatetime()
        );
        return ResponseEntity.ok(ApiResponse.ok(log, "记录成功"));
    }

    /**
     * DELETE /api/nutrition/log/{id}
     * 删除一条饮食记录
     */
    @DeleteMapping("/log/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteLog(@PathVariable Long id) {
        logService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "已删除"));
    }

    /**
     * 创建饮食记录请求 DTO
     */
    public record CreateNutritionLogRequest(
            NutritionLog.MealType mealType,
            Long foodItemId,
            BigDecimal weightG,
            LocalDateTime logDatetime
    ) {}
}
