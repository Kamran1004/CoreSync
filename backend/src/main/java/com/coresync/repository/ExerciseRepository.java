package com.coresync.repository;

import com.coresync.model.entity.Exercise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {

    List<Exercise> findByBodyPart(String bodyPart);

    @Query("SELECT e FROM Exercise e WHERE " +
           "(e.user IS NULL OR e.user.id = :userId) " +
           "AND (:bodyPart IS NULL OR e.bodyPart = :bodyPart)")
    List<Exercise> findAvailable(@Param("bodyPart") String bodyPart,
                                  @Param("userId") Long userId);
}
