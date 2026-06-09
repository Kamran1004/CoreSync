package com.coresync.repository;

import com.coresync.model.entity.NutritionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface NutritionLogRepository extends JpaRepository<NutritionLog, Long> {

    /**
     * 查询指定用户在某一天的所有饮食记录
     */
    @Query("SELECT n FROM NutritionLog n JOIN FETCH n.foodItem " +
           "WHERE n.user.id = :userId AND DATE(n.logDatetime) = :date " +
           "ORDER BY n.logDatetime DESC")
    List<NutritionLog> findByUserIdAndDate(@Param("userId") Long userId,
                                            @Param("date") LocalDate date);
}
