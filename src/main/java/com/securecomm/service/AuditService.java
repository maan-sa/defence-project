package com.securecomm.service;

import com.securecomm.entity.SecurityLog;
import com.securecomm.entity.LogEventType;
import com.securecomm.entity.User;
import com.securecomm.repository.SecurityLogRepository;
import com.securecomm.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class AuditService {

    private static final Logger logger = LoggerFactory.getLogger(AuditService.class);

    private final SecurityLogRepository logRepository;
    private final UserRepository userRepository;

    @Value("${security.failed-login-threshold:5}")
    private int failedLoginThreshold;

    @Value("${security.replay-attack-threshold:3}")
    private int replayAttackThreshold;

    @Value("${security.signature-failure-threshold:5}")
    private int signatureFailureThreshold;

    @Value("${security.threshold-window-minutes:10}")
    private int thresholdWindowMinutes;

    public AuditService(SecurityLogRepository logRepository, UserRepository userRepository) {
        this.logRepository = logRepository;
        this.userRepository = userRepository;
    }

    /**
     * Create a general audit log entry.
     */
    public SecurityLog log(LogEventType eventType, String description,
            Long userId, String relatedMessageId) {
        String username = userId != null ? userRepository.findById(userId).map(User::getUsername).orElse("unknown")
                : "unknown";

        SecurityLog entry = SecurityLog.builder()
                .eventType(eventType)
                .description(description)
                .affectedUser(username)
                .relatedMessageId(relatedMessageId)
                .timestamp(LocalDateTime.now())
                .build();
        SecurityLog saved = logRepository.save(entry);
        
        // Print with specific format for easy parsing/viewing if needed
        logger.info("[AUDIT] {} | {} | affectedUser={} | msgId={}",
                eventType, description, username, relatedMessageId);
        return saved;
    }

    /**
     * Enhanced trace for CCTV Command Center.
     */
    public void logTrace(LogEventType type, String description, String methodName, Long userId) {
        String username = userId != null ? userRepository.findById(userId).map(User::getUsername).orElse("SYSTEM") : "SYSTEM";
        
        // We log these as API_ACCESS or SYSTEM_TRACE in DB, but include method info in description
        String detailedDesc = String.format("[%s] %s", methodName, description);
        
        SecurityLog entry = SecurityLog.builder()
                .eventType(type)
                .description(detailedDesc)
                .affectedUser(username)
                .timestamp(LocalDateTime.now())
                .build();
        
        logRepository.save(entry);
        logger.info("[TRACE] {} | {} | method={} | user={}", type, description, methodName, username);
    }

    public SecurityLog log(LogEventType eventType, String description) {
        return log(eventType, description, null, null);
    }

    public SecurityLog log(LogEventType eventType, String description, Long relatedUserId) {
        return log(eventType, description, relatedUserId, null);
    }

    /**
     * After a failed login, check if the user has exceeded the threshold and lock
     * if so.
     */
    public void checkAndEnforceSuspiciousLogin(Long userId, String username) {
        LocalDateTime since = LocalDateTime.now().minusMinutes(thresholdWindowMinutes);
        long count = logRepository.countByUserAndEventTypeSince(username, LogEventType.LOGIN_FAILURE, since);

        if (count >= failedLoginThreshold) {
            lockUser(userId, username, "Exceeded failed login threshold (" + count + " attempts in "
                    + thresholdWindowMinutes + " minutes)");
        }
    }

    /**
     * After a replay attack event, check if recurrence qualifies as a security
     * alert.
     */
    public void checkAndEnforceReplayThreshold(Long userId, String username) {
        LocalDateTime since = LocalDateTime.now().minusMinutes(thresholdWindowMinutes);
        long count = logRepository.countByUserAndEventTypeSince(username, LogEventType.SIGNATURE_VERIFICATION_FAILED,
                since); // Replay is mapped to signature failure or use a new event

        if (count >= replayAttackThreshold) {
            log(LogEventType.UNAUTHORIZED_ACCESS, // Security alert
                    "Multiple security violations detected from user " + username + " (" + count + " in "
                            + thresholdWindowMinutes + "min).",
                    userId);
        }
    }

    /**
     * After a signature failure, check if recurrence qualifies as a security alert.
     */
    public void checkAndEnforceSignatureFailureThreshold(Long userId, String username) {
        LocalDateTime since = LocalDateTime.now().minusMinutes(thresholdWindowMinutes);
        long count = logRepository.countByUserAndEventTypeSince(username, LogEventType.SIGNATURE_VERIFICATION_FAILED,
                since);

        if (count >= signatureFailureThreshold) {
            lockUser(userId, username,
                    "Repeated signature verification failures (" + count + " in " + thresholdWindowMinutes + "min)");
        }
    }

    private void lockUser(Long userId, String username, String reason) {
        userRepository.findById(userId).ifPresent(user -> {
            if (!user.isLocked()) {
                user.setLocked(true);
                userRepository.save(user);
                log(LogEventType.UNAUTHORIZED_ACCESS, // ACCOUNT_LOCKED
                        "Account locked for user '" + username + "': " + reason,
                        userId);
                logger.warn("[SECURITY] Account locked for user '{}': {}", username, reason);
            }
        });
    }

    @Transactional(readOnly = true)
    public List<SecurityLog> getAllLogs() {
        return logRepository.findAllByOrderByTimestampDesc();
    }

    @Transactional(readOnly = true)
    public List<SecurityLog> getLogsForUser(String username) {
        return logRepository.findByAffectedUserOrderByTimestampDesc(username);
    }
}
