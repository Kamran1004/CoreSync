package com.coresync.service;

import com.coresync.model.entity.*;
import com.coresync.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WorkoutService {

    private final WorkoutLogRepository workoutLogRepository;
    private final ExerciseRepository exerciseRepository;
    private final UserRepository userRepository;

    public List<WorkoutLog> getByDate(Long userId, LocalDate date) {
        return workoutLogRepository.findByUserIdAndDate(userId, date);
    }

    public List<WorkoutLog> getHistory(Long userId, LocalDate start, LocalDate end) {
        return workoutLogRepository.findByUserIdAndDateRange(userId, start, end);
    }

    @Transactional
    public WorkoutLog create(Long userId, WorkoutLog log) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        log.setUser(user);

        // 为每个 set 关联 exercise 并设置双向关系
        if (log.getSets() != null) {
            for (WorkoutSet set : log.getSets()) {
                Exercise exercise = exerciseRepository.findById(set.getExercise().getId())
                        .orElseThrow(() -> new RuntimeException("动作不存在: " + set.getExercise().getId()));
                set.setExercise(exercise);
                set.setWorkoutLog(log);
            }
        }

        return workoutLogRepository.save(log);
    }

    @Transactional
    public void delete(Long id) {
        workoutLogRepository.deleteById(id);
    }

    // ==================== 动作库 ====================

    public List<Exercise> getExercises(String bodyPart, Long userId) {
        return exerciseRepository.findAvailable(bodyPart, userId);
    }

    @Transactional
    public Exercise createCustomExercise(String name, String bodyPart, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        Exercise exercise = Exercise.builder()
                .name(name)
                .bodyPart(bodyPart)
                .isCustom(true)
                .user(user)
                .build();

        return exerciseRepository.save(exercise);
    }
}
