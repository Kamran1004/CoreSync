package com.coresync.controller;

import com.coresync.model.dto.ApiResponse;
import com.coresync.model.dto.auth.LoginRequest;
import com.coresync.model.dto.auth.LoginResponse;
import com.coresync.model.dto.auth.RegisterRequest;
import com.coresync.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/register
     * 注册新用户（包含身体资料）
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<LoginResponse>> register(
            @Valid @RequestBody RegisterRequest request) {
        LoginResponse response = authService.register(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "注册成功"));
    }

    /**
     * POST /api/auth/login
     * 用户登录
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok(response, "登录成功"));
    }
}
