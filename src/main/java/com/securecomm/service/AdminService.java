package com.securecomm.service;

import com.securecomm.entity.LogEventType;
import com.securecomm.entity.User;
import com.securecomm.repository.MessageRepository;
import com.securecomm.repository.UserRepository;
import com.securecomm.security.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AdminService {

        private static final Logger logger = LoggerFactory.getLogger(AdminService.class);

        private final UserRepository userRepository;
        private final MessageRepository messageRepository;
        private final JwtUtil jwtUtil;
        private final AuditService auditService;

        public AdminService(UserRepository userRepository,
                        MessageRepository messageRepository,
                        JwtUtil jwtUtil,
                        AuditService auditService) {
                this.userRepository = userRepository;
                this.messageRepository = messageRepository;
                this.jwtUtil = jwtUtil;
                this.auditService = auditService;
        }

        /**
         * FEATURE 6: Emergency Security Reset.
         * - Invalidates all JWTs (via token version increment).
         * - Marks all user keys as requiring regeneration.
         * - Expires all active message content.
         * Only callable by COMMANDER role (enforced in SecurityConfig).
         */
        public SecurityResetResult performSecurityReset(Long adminUserId) {
                logger.warn("[ADMIN] SECURITY RESET initiated by userId={}", adminUserId);

                // 1. Invalidate all JWT tokens immediately
                jwtUtil.invalidateAllTokens();

                // 2. Mark every user's key as requiring regeneration
                List<User> allUsers = userRepository.findAll();
                for (User user : allUsers) {
                        user.setRequiresKeyRegeneration(true);
                        user.setKeyRevoked(true);
                        user.setPublicKey(null);
                }
                userRepository.saveAll(allUsers);

                // 3. Wipe content of all active (non-expired) messages
                int expiredCount = messageRepository.expireAllMessages();

                // 4. Log the event
                auditService.log(LogEventType.SECURITY_RESET,
                                "Emergency security reset executed by admin (userId=" + adminUserId
                                                + "). All JWTs invalidated, all keys revoked, " + expiredCount
                                                + " messages wiped.",
                                adminUserId);

                logger.warn(
                                "[ADMIN] SECURITY RESET complete. JWT version incremented. {} messages wiped. {} users marked for key regen.",
                                expiredCount, allUsers.size());

                return new SecurityResetResult(
                                "Security reset complete. All users must log in again and generate new key pairs.",
                                allUsers.size(),
                                expiredCount);
        }

        public record SecurityResetResult(String message, int usersAffected, int messagesWiped) {
        }
}
