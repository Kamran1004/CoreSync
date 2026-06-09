package com.coresync.controller;

import com.coresync.model.dto.ApiResponse;
import com.coresync.model.entity.Exercise;
import com.coresync.model.entity.WorkoutLog;
import com.coresync.service.AIPlanService;
import com.coresync.service.WorkoutService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class WorkoutController {

    private final WorkoutService workoutService;
    private final AIPlanService aiPlanService;

    // ==================== 健身记录 ====================

    @GetMapping("/workout/log")
    public ResponseEntity<ApiResponse<List<WorkoutLog>>> getLogs(
            @RequestParam(required = false) LocalDate date,
            @RequestParam(required = false) String bodyPart,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        LocalDate queryDate = date != null ? date : LocalDate.now();
        List<WorkoutLog> logs = workoutService.getByDate(userId, queryDate);
        return ResponseEntity.ok(ApiResponse.ok(logs));
    }

    @PostMapping("/workout/log")
    public ResponseEntity<ApiResponse<WorkoutLog>> createLog(
            @RequestBody WorkoutLog log,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        WorkoutLog created = workoutService.create(userId, log);
        return ResponseEntity.ok(ApiResponse.ok(created, "训练记录已保存"));
    }

    @DeleteMapping("/workout/log/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteLog(@PathVariable Long id) {
        workoutService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "已删除"));
    }

    @GetMapping("/workout/log/history")
    public ResponseEntity<ApiResponse<List<WorkoutLog>>> getHistory(
            @RequestParam LocalDate start,
            @RequestParam LocalDate end,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        List<WorkoutLog> logs = workoutService.getHistory(userId, start, end);
        return ResponseEntity.ok(ApiResponse.ok(logs));
    }

    // ==================== 动作库 ====================

    @GetMapping("/exercise")
    public ResponseEntity<ApiResponse<List<Exercise>>> getExercises(
            @RequestParam(required = false) String bodyPart,
            Authentication auth) {
        Long userId = auth != null ? (Long) auth.getPrincipal() : 1L;
        List<Exercise> exercises = workoutService.getExercises(bodyPart, userId);
        return ResponseEntity.ok(ApiResponse.ok(exercises));
    }

    @PostMapping("/exercise")
    public ResponseEntity<ApiResponse<Exercise>> createExercise(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        Exercise exercise = workoutService.createCustomExercise(
                body.get("name"), body.get("bodyPart"), userId);
        return ResponseEntity.ok(ApiResponse.ok(exercise, "自定义动作已添加"));
    }

    // ==================== AI 健身指导 ====================

    @PostMapping("/workout/plan/generate")
    public ResponseEntity<ApiResponse<Map<String, String>>> generatePlan(
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        String plan = aiPlanService.generatePlan(userId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("content", plan), "训练计划已生成"));
    }

    @GetMapping("/workout/plan/current")
    public ResponseEntity<ApiResponse<Map<String, String>>> getCurrentPlan(
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        String plan = aiPlanService.generatePlan(userId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("content", plan)));
    }
}
