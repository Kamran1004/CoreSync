package com.coresync.service;

import com.coresync.model.entity.BodyMeasurement;
import com.coresync.model.entity.User;
import com.coresync.repository.BodyMeasurementRepository;
import com.coresync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BodyMeasurementService {

    private final BodyMeasurementRepository measurementRepository;
    private final UserRepository userRepository;

    public List<BodyMeasurement> getByPeriod(Long userId, String period) {
        LocalDate end = LocalDate.now();
        LocalDate start = switch (period.toUpperCase()) {
            case "WEEK" -> end.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            case "MONTH" -> end.withDayOfMonth(1);
            case "YEAR" -> end.withDayOfYear(1);
            default -> end.minusDays(7);
        };

        return measurementRepository
                .findByUserIdAndMeasureDateBetweenOrderByMeasureDateAsc(userId, start, end);
    }

    @Transactional
    public BodyMeasurement create(Long userId, BodyMeasurement measurement) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        // 同一天如果已有记录，则更新
        BodyMeasurement existing = measurementRepository
                .findByUserIdAndMeasureDate(userId, measurement.getMeasureDate())
                .orElse(null);

        if (existing != null) {
            existing.setWeightKg(measurement.getWeightKg());
            existing.setChestCm(measurement.getChestCm());
            existing.setWaistCm(measurement.getWaistCm());
            existing.setHipCm(measurement.getHipCm());
            existing.setArmCm(measurement.getArmCm());
            return measurementRepository.save(existing);
        }

        measurement.setUser(user);
        return measurementRepository.save(measurement);
    }

    @Transactional
    public void delete(Long id) {
        measurementRepository.deleteById(id);
    }
}
