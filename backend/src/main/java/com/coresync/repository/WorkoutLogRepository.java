package com.coresync.repository;

import com.coresync.model.entity.WorkoutLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface WorkoutLogRepository extends JpaRepository<WorkoutLog, Long> {

    @Query("SELECT w FROM WorkoutLog w JOIN FETCH w.sets s JOIN FETCH s.exercise " +
           "WHERE w.user.id = :userId AND w.workoutDate = :date ORDER BY w.workoutDate DESC")
    List<WorkoutLog> findByUserIdAndDate(@Param("userId") Long userId,
                                          @Param("date") LocalDate date);

    @Query("SELECT w FROM WorkoutLog w JOIN FETCH w.sets s JOIN FETCH s.exercise " +
           "WHERE w.user.id = :userId AND w.workoutDate BETWEEN :start AND :end " +
           "ORDER BY w.workoutDate DESC")
    List<WorkoutLog> findByUserIdAndDateRange(@Param("userId") Long userId,
                                               @Param("start") LocalDate start,
                                               @Param("end") LocalDate end);
}
