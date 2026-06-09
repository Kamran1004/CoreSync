package com.coresync.repository;

import com.coresync.model.entity.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FoodItemRepository extends JpaRepository<FoodItem, Long> {

    /**
     * 搜索食物 — 匹配内置 + 当前用户自定义的食物
     */
    @Query("SELECT f FROM FoodItem f WHERE " +
           "(f.user IS NULL OR f.user.id = :userId) " +
           "AND LOWER(f.name) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<FoodItem> search(@Param("keyword") String keyword, @Param("userId") Long userId);

    /**
     * 获取所有食物分类
     */
    @Query("SELECT DISTINCT f.category FROM FoodItem f WHERE f.user IS NULL OR f.user.id = :userId")
    List<String> findDistinctCategories(@Param("userId") Long userId);

    List<FoodItem> findByUserIdOrUserIsNull(Long userId);
}
