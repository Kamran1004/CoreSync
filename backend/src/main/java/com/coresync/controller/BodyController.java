package com.coresync.controller;

import com.coresync.model.dto.ApiResponse;
import com.coresync.model.entity.BodyMeasurement;
import com.coresync.service.BodyMeasurementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/body")
@RequiredArgsConstructor
public class BodyController {

    private final BodyMeasurementService measurementService;

    /**
     * GET /api/body/measurement?period=WEEK|MONTH|YEAR
     */
    @GetMapping("/measurement")
    public ResponseEntity<ApiResponse<List<BodyMeasurement>>> getMeasurements(
            @RequestParam(defaultValue = "WEEK") String period,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        List<BodyMeasurement> measurements = measurementService.getByPeriod(userId, period);
        return ResponseEntity.ok(ApiResponse.ok(measurements));
    }

    /**
     * POST /api/body/measurement
     */
    @PostMapping("/measurement")
    public ResponseEntity<ApiResponse<BodyMeasurement>> createMeasurement(
            @RequestBody BodyMeasurement measurement,
            Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        BodyMeasurement created = measurementService.create(userId, measurement);
        return ResponseEntity.ok(ApiResponse.ok(created, "身体数据已记录"));
    }

    /**
     * DELETE /api/body/measurement/{id}
     */
    @DeleteMapping("/measurement/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMeasurement(@PathVariable Long id) {
        measurementService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "已删除"));
    }
}
