package com.coresync.service;

import com.coresync.model.dto.auth.LoginRequest;
import com.coresync.model.dto.auth.LoginResponse;
import com.coresync.model.dto.auth.RegisterRequest;
import com.coresync.model.entity.User;
import com.coresync.model.entity.UserProfile;
import com.coresync.repository.UserProfileRepository;
import com.coresync.repository.UserRepository;
import com.coresync.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    /**
     * 注册新用户（手机号）
     * 1. 校验手机号唯一性
     * 2. 创建 User 账号
     * 3. 创建 UserProfile 身体资料
     * 4. 生成 JWT Token 并返回
     */
    @Transactional
    public LoginResponse register(RegisterRequest request) {
        // 检查手机号是否已存在
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new RuntimeException("该手机号已被注册");
        }

        // 创建用户账号
        User user = User.builder()
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .build();
        user = userRepository.save(user);

        // 创建用户身体资料
        UserProfile profile = UserProfile.builder()
                .user(user)
                .gender(request.getGender())
                .age(request.getAge())
                .heightCm(request.getHeightCm())
                .weightKg(request.getWeightKg())
                .activityLevel(request.getActivityLevel())
                .goal(request.getGoal())
                .build();
        userProfileRepository.save(profile);

        // 生成 Token
        String token = jwtUtils.generateToken(user.getId(), user.getPhone());

        return LoginResponse.builder()
                .token(token)
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .phone(user.getPhone())
                        .profile(profile)
                        .build())
                .build();
    }

    /**
     * 用户登录（手机号）
     * 1. 根据手机号查找用户
     * 2. 校验密码
     * 3. 生成 JWT Token 并返回
     */
    public LoginResponse login(LoginRequest request) {
        // 根据手机号查找
        User user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new RuntimeException("手机号或密码错误"));

        // 校验密码
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("密码错误");
        }

        // 加载 profile
        UserProfile profile = userProfileRepository.findByUserId(user.getId())
                .orElse(null);

        // 生成 Token
        String token = jwtUtils.generateToken(user.getId(), user.getPhone());

        return LoginResponse.builder()
                .token(token)
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .phone(user.getPhone())
                        .profile(profile)
                        .build())
                .build();
    }
}
