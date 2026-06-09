package com.coresync.controller;

import com.coresync.model.dto.ApiResponse;
import com.coresync.model.entity.UserProfile;
import com.coresync.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    /**
     * GET /api/user/profile
     * 获取当前登录用户的个人资料
     */
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> getProfile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        UserProfile profile = userService.getProfile(userId);
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }

    /**
     * PUT /api/user/profile
     * 更新个人资料（修改后会触发重新计算营养目标）
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfile>> updateProfile(
            @RequestBody UserProfile updated,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        UserProfile profile = userService.updateProfile(userId, updated);
        return ResponseEntity.ok(ApiResponse.ok(profile, "个人资料已更新"));
    }
}
