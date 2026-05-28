package com.securecomm.controller;

import com.securecomm.security.JwtUtil;
import com.securecomm.service.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final JwtUtil jwtUtil;

    public AdminController(AdminService adminService, JwtUtil jwtUtil) {
        this.adminService = adminService;
        this.jwtUtil = jwtUtil;
    }

    /**
     * FEATURE 6: Emergency security reset — COMMANDER only.
     * Invalidates all JWTs, revokes all keys, wipes all message content.
     */
    @PostMapping("/security-reset")
    public ResponseEntity<AdminService.SecurityResetResult> securityReset(HttpServletRequest httpRequest) {
        Long adminId = extractUserId(httpRequest);
        return ResponseEntity.ok(adminService.performSecurityReset(adminId));
    }

    private Long extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
