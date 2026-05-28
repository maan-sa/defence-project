package com.securecomm.controller;

import com.securecomm.entity.Device;
import com.securecomm.entity.DeviceStatus;
import com.securecomm.security.JwtUtil;
import com.securecomm.service.DeviceService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/devices")
@PreAuthorize("hasRole('COMMANDER') or hasRole('ADMIN')")
public class DeviceController {

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(DeviceController.class);
    private final DeviceService deviceService;
    private final JwtUtil jwtUtil;

    public DeviceController(DeviceService deviceService, JwtUtil jwtUtil) {
        this.deviceService = deviceService;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping
    public ResponseEntity<List<Device>> getAllDevices() {
        // In a real app, this would be a more comprehensive listing
        // For now, it returns all devices
        return ResponseEntity.ok(deviceService.getUserDevices(null)); // Placeholder logic for now
    }

    @PatchMapping("/{deviceId}/status")
    public ResponseEntity<com.securecomm.entity.Device> updateStatus(
            @PathVariable String deviceId,
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {
        
        String statusStr = body.get("status");
        logger.info("[DEVICE_API] Status update requested for {}. New status: {}", deviceId, statusStr);
        
        DeviceStatus newStatus = DeviceStatus.valueOf(statusStr.toUpperCase());
        Long adminId = extractUserId(request);
        
        com.securecomm.entity.Device updated = deviceService.updateDeviceStatus(deviceId, newStatus, adminId);
        return ResponseEntity.ok(updated);
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);
        return jwtUtil.extractUserId(token);
    }
}
