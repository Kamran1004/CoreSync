package com.coresync.repository;

import com.coresync.model.entity.NutritionTarget;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Optional;

public interface NutritionTargetRepository extends JpaRepository<NutritionTarget, Long> {
    Optional<NutritionTarget> findByUserIdAndTargetDate(Long userId, LocalDate targetDate);
}
