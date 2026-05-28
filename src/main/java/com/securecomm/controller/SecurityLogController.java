package com.securecomm.controller;

import com.securecomm.dto.ClientSecurityEventRequest;
import com.securecomm.entity.SecurityLog;
import com.securecomm.security.JwtUtil;
import com.securecomm.service.SecurityLogService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/logs")
public class SecurityLogController {

    private final SecurityLogService securityLogService;
    private final JwtUtil jwtUtil;

    public SecurityLogController(SecurityLogService securityLogService, JwtUtil jwtUtil) {
        this.securityLogService = securityLogService;
        this.jwtUtil = jwtUtil;
    }

    @GetMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('COMMANDER')")
    public ResponseEntity<List<SecurityLog>> getAll() {
        return ResponseEntity.ok(securityLogService.getAllLogs());
    }

    @PostMapping("/client-event")
    public ResponseEntity<Map<String, String>> reportClientEvent(
            @Valid @RequestBody ClientSecurityEventRequest request,
            HttpServletRequest httpRequest) {
        Long userId = extractUserId(httpRequest);
        securityLogService.recordClientEvent(userId, request);
        return ResponseEntity.ok(Map.of("message", "Security event recorded"));
    }

    private Long extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
