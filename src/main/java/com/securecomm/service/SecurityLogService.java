package com.securecomm.service;

import com.securecomm.dto.ClientSecurityEventRequest;
import com.securecomm.exception.AppException;
import com.securecomm.entity.SecurityLog;
import com.securecomm.entity.LogEventType;
import com.securecomm.repository.SecurityLogRepository;
import com.securecomm.security.JwtUtil;
import com.securecomm.entity.User;
import com.securecomm.repository.MessageRepository;
import com.securecomm.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
@Transactional
public class SecurityLogService {

    private static final List<String> ALLOWED_CLIENT_EVENTS = Arrays.asList(
            "INVALID_SIGNATURE",
            "TAMPERING_ATTEMPT");

    private final SecurityLogRepository logRepository;
    private final UserRepository userRepository;
    private final MessageRepository messageRepository;
    private final AuditService auditService;
    private final JwtUtil jwtUtil;

    public SecurityLogService(SecurityLogRepository logRepository,
            UserRepository userRepository,
            MessageRepository messageRepository,
            AuditService auditService,
            JwtUtil jwtUtil) {
        this.logRepository = logRepository;
        this.userRepository = userRepository;
        this.messageRepository = messageRepository;
        this.auditService = auditService;
        this.jwtUtil = jwtUtil;
    }

    @Transactional(readOnly = true)
    public List<SecurityLog> getAllLogs() {
        return logRepository.findAllByOrderByTimestampDesc();
    }

    /**
     * FEATURE 5 + 8: Accept client-reported security events (e.g. signature
     * failure, tampering detected).
     * Validates the event type whitelist and triggers suspicious-activity checks.
     */
    public void recordClientEvent(Long userId, ClientSecurityEventRequest request) {
        if (!ALLOWED_CLIENT_EVENTS.contains(request.getEventType().toUpperCase())) {
            throw new AppException("Invalid event type. Allowed: " + ALLOWED_CLIENT_EVENTS, HttpStatus.BAD_REQUEST);
        }

        LogEventType eventType = LogEventType.valueOf(request.getEventType().toUpperCase());

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        auditService.log(eventType,
                "[Client-reported] " + request.getDescription(),
                userId, request.getRelatedMessageId());

        // FEATURE 5: Check if repeated signature failures trigger a security alert /
        // account lock
        if (eventType == LogEventType.SIGNATURE_VERIFICATION_FAILED) {
            auditService.checkAndEnforceSignatureFailureThreshold(userId, user.getUsername());
        }
    }
}
