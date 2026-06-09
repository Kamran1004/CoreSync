package com.coresync.controller;

import com.coresync.model.dto.ApiResponse;
import com.coresync.model.entity.FoodItem;
import com.coresync.service.FoodService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/food")
@RequiredArgsConstructor
public class FoodController {

    private final FoodService foodService;

    /**
     * GET /api/food?search=鸡胸肉
     * 搜索食物（内置 + 自定义）
     * 注意：GET 请求允许匿名访问（SecurityConfig 中配置）
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<FoodItem>>> search(
            @RequestParam(required = false, defaultValue = "") String search,
            Authentication auth) {
        Long userId = auth != null ? (Long) auth.getPrincipal() : null;
        List<FoodItem> result;
        if (userId != null && !search.isEmpty()) {
            result = foodService.search(search, userId);
        } else if (userId != null) {
            result = foodService.getAll(userId);
        } else {
            result = List.of();
        }
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    /**
     * GET /api/food/categories
     * 获取所有食物分类
     */
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<String>>> getCategories(Authentication auth) {
        Long userId = auth != null ? (Long) auth.getPrincipal() : 1L;
        List<String> categories = foodService.getCategories(userId);
        return ResponseEntity.ok(ApiResponse.ok(categories));
    }

    /**
     * POST /api/food
     * 用户自定义添加食物
     */
    @PostMapping
    public ResponseEntity<ApiResponse<FoodItem>> createCustom(
            @RequestBody FoodItem foodItem,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        FoodItem created = foodService.createCustom(foodItem, userId);
        return ResponseEntity.ok(ApiResponse.ok(created, "自定义食物添加成功"));
    }
}
