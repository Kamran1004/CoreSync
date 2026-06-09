package com.coresync.service;

import com.coresync.model.entity.UserProfile;
import com.coresync.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserProfileRepository userProfileRepository;

    /**
     * 获取用户个人资料
     */
    public UserProfile getProfile(Long userId) {
        return userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("请先完善个人资料"));
    }

    /**
     * 更新用户个人资料
     */
    @Transactional
    public UserProfile updateProfile(Long userId, UserProfile updated) {
        UserProfile existing = userProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("请先完善个人资料"));

        // 只更新允许修改的字段
        if (updated.getGender() != null) existing.setGender(updated.getGender());
        if (updated.getAge() != null) existing.setAge(updated.getAge());
        if (updated.getHeightCm() != null) existing.setHeightCm(updated.getHeightCm());
        if (updated.getWeightKg() != null) existing.setWeightKg(updated.getWeightKg());
        if (updated.getActivityLevel() != null) existing.setActivityLevel(updated.getActivityLevel());
        if (updated.getGoal() != null) existing.setGoal(updated.getGoal());

        return userProfileRepository.save(existing);
    }
}
