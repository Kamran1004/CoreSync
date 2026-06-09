package com.coresync.service;

import com.coresync.model.entity.FoodItem;
import com.coresync.model.entity.User;
import com.coresync.repository.FoodItemRepository;
import com.coresync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FoodService {

    private final FoodItemRepository foodItemRepository;
    private final UserRepository userRepository;

    /**
     * 搜索食物（内置 + 用户自定义）
     */
    public List<FoodItem> search(String keyword, Long userId) {
        return foodItemRepository.search(keyword, userId);
    }

    /**
     * 获取所有食物分类
     */
    public List<String> getCategories(Long userId) {
        return foodItemRepository.findDistinctCategories(userId);
    }

    /**
     * 获取所有食物（内置 + 用户自定义）
     */
    public List<FoodItem> getAll(Long userId) {
        return foodItemRepository.findByUserIdOrUserIsNull(userId);
    }

    /**
     * 用户自定义添加食物
     */
    @Transactional
    public FoodItem createCustom(FoodItem foodItem, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));
        foodItem.setUser(user);
        foodItem.setIsCustom(true);
        return foodItemRepository.save(foodItem);
    }
}
