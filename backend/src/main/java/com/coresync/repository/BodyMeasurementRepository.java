package com.coresync.repository;

import com.coresync.model.entity.BodyMeasurement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BodyMeasurementRepository extends JpaRepository<BodyMeasurement, Long> {

    List<BodyMeasurement> findByUserIdAndMeasureDateBetweenOrderByMeasureDateAsc(
            Long userId, LocalDate start, LocalDate end);

    Optional<BodyMeasurement> findByUserIdAndMeasureDate(Long userId, LocalDate date);
}
