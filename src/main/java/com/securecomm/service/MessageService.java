package com.securecomm.service;

import com.securecomm.dto.ResendRequestDto;
import com.securecomm.dto.SendMessageRequest;
import com.securecomm.exception.AppException;
import com.securecomm.entity.Message;
import com.securecomm.entity.ResendRequest;
import com.securecomm.entity.LogEventType;
import com.securecomm.entity.User;
import com.securecomm.repository.MessageRepository;
import com.securecomm.repository.ResendRequestRepository;
import com.securecomm.repository.DeviceRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class MessageService {

    private final MessageRepository messageRepository;
    private final ResendRequestRepository resendRequestRepository;
    private final UserService userService;
    private final AuditService auditService;
    private final CryptoService cryptoService;
    private final DeviceRepository deviceRepository;

    @Value("${security.message-timestamp-window-minutes:15}")
    private int timestampWindowMinutes;

    public MessageService(MessageRepository messageRepository,
            ResendRequestRepository resendRequestRepository,
            UserService userService,
            AuditService auditService,
            CryptoService cryptoService,
            DeviceRepository deviceRepository) {
        this.messageRepository = messageRepository;
        this.resendRequestRepository = resendRequestRepository;
        this.userService = userService;
        this.auditService = auditService;
        this.cryptoService = cryptoService;
        this.deviceRepository = deviceRepository;
    }

    /**
     * Store a new encrypted message.
     * All security metadata (messageId, timestamp, nonce, encryption, signature) is
     * generated automatically on the server - the client only provides receiver + plaintext.
     */
    public Message sendMessage(Long senderId, SendMessageRequest request) {
        User sender = userService.findUser(senderId);
        User receiver = userService.findUser(request.getReceiverId());

        auditService.logTrace(LogEventType.SYSTEM_TRACE, "Initiating message transmission for " + sender.getUsername(), "sendMessage", senderId);
        
        if (sender.isKeyRevoked()) {
            throw new AppException("Your public key has been revoked. Please generate and upload a new key pair.",
                    HttpStatus.FORBIDDEN);
        }

        // =========================================================
        // DEVICE STATUS ENFORCEMENT
        // =========================================================
        String targetDeviceId = request.getDeviceId();
        com.securecomm.entity.Device targetDevice = null;
        
        if (targetDeviceId != null) {
            targetDevice = deviceRepository.findById(targetDeviceId)
                    .orElseThrow(() -> new AppException("Target device not found", HttpStatus.NOT_FOUND));
            
            if (targetDevice.getStatus() != com.securecomm.entity.DeviceStatus.ACTIVE) {
                auditService.logTrace(LogEventType.NETWORK_OP, "Blocked transmission: Target device " + targetDeviceId + " status is " + targetDevice.getStatus(), "sendMessage", senderId);
                auditService.log(LogEventType.SECURITY_ALERT, 
                    "Blocked message delivery to " + targetDevice.getStatus() + " device: " + targetDeviceId, 
                    senderId, request.getMessageId());
                throw new AppException("Security Error: Target device is " + targetDevice.getStatus() + ". Messaging suspended.", 
                    HttpStatus.FORBIDDEN);
            }
            auditService.logTrace(LogEventType.DATABASE_OP, "Target device " + targetDeviceId + " validated as ACTIVE", "sendMessage", senderId);
        }

        // =========================================================
        // SECURE METADATA PROTOCOL VALIDATION
        // =========================================================
        String messageId = request.getMessageId();
        String nonce     = request.getNonce();
        String signature = request.getSignature();
        String tsStr     = request.getTimestamp();
        
        // 1. Replay Attack Protection: Nonce uniqueness
        if (messageRepository.existsByNonce(nonce)) {
            auditService.log(LogEventType.NONCE_COLLISION, "Replay attempt detected (nonce collision): " + nonce, senderId, messageId);
            throw new AppException("Security Error: Message replay detected.", HttpStatus.CONFLICT);
        }

        // 2. Replay Attack Protection: Timestamp window
        java.time.Instant msgInstant = java.time.Instant.parse(tsStr);
        if (msgInstant.isBefore(java.time.Instant.now().minus(java.time.Duration.ofMinutes(timestampWindowMinutes)))) {
            auditService.log(LogEventType.REPLAY_ATTACK, "Expired timestamp provided: " + tsStr, senderId, messageId);
            throw new AppException("Security Error: Message timestamp is too old.", HttpStatus.UNAUTHORIZED);
        }
        LocalDateTime timestamp = LocalDateTime.ofInstant(msgInstant, java.time.ZoneId.systemDefault());

        // 3. Metadata Integrity: Signature Verification
        // Use a delimiter (|) for robustness
        String dataToVerify = messageId + "|" + nonce + "|" + tsStr + "|" + request.getEncryptedContent() + "|" + request.getEncryptedAesKey() + "|" + request.getIv();
        auditService.logTrace(LogEventType.CRYPTO_OP, "Verifying digital signature for msgId=" + messageId, "sendMessage", senderId);
        boolean isSignatureValid = cryptoService.verify(dataToVerify, signature, sender.getPublicKey());
        
        if (!isSignatureValid) {
            auditService.logTrace(LogEventType.SECURITY_ALERT, "CRITICAL: Signature mismatch detected for msgId=" + messageId, "sendMessage", senderId);
            auditService.log(LogEventType.INVALID_SIGNATURE, "Metadata signature verification failed", senderId, messageId);
            throw new AppException("Security Error: Digital signature verification failed. Metadata may be tampered.", HttpStatus.BAD_REQUEST);
        }
        auditService.logTrace(LogEventType.CRYPTO_OP, "Signature verified successfully", "sendMessage", senderId);

        // =========================================================
        // FEATURE 1: Message Lifetime
        // =========================================================
        Integer ttl = request.getTtlMinutes() != null ? request.getTtlMinutes() : request.getLifetimeMinutes();
        LocalDateTime expirationTime = (ttl != null && ttl > 0) ? LocalDateTime.now().plusMinutes(ttl) : null;

        Message message = Message.builder()
                .messageId(messageId)
                .sender(sender)
                .receiver(receiver)
                .messageType(Message.MessageType.valueOf(request.getMessageType()))
                .encryptedContent(request.getEncryptedContent())
                .encryptedAesKey(request.getEncryptedAesKey())
                .senderEncryptedAesKey(request.getSenderEncryptedAesKey())
                .iv(request.getIv())
                .ocrTextEncrypted(request.getOcrTextEncrypted())
                .locationDataEncrypted(request.getLocationDataEncrypted())
                .signature(signature)
                .rawTimestamp(tsStr)
                .timestamp(timestamp)
                .nonce(nonce)
                .targetDevice(targetDevice)
                .ttlMinutes(ttl)
                .status(Message.MessageStatus.DELIVERED)
                .receivedAt(LocalDateTime.now())
                .expirationTime(expirationTime)
                .build();

        auditService.logTrace(LogEventType.DATABASE_OP, "Persisting secure message envelope to database", "sendMessage", senderId);
        message = messageRepository.save(message);

        auditService.log(LogEventType.MESSAGE_SENT,
                "Secure message transmitted: " + sender.getUsername() + " -> " + receiver.getUsername(),
                senderId, messageId);

        return message;
    }

    /**
     * Get all messages for the current user as receiver.
     * Marks them as read and auto-decrypts their content.
     */
    public List<com.securecomm.dto.MessageResponse> getReceivedMessages(Long userId) {
        List<Message> messages = messageRepository.findByReceiverIdOrderByCreatedAtDesc(userId);
        
        return messages.stream().map(m -> {
            // Mark as read
            if (!m.isRead() && !m.isExpired()) {
                m.setRead(true);
                m.setStatus(Message.MessageStatus.READ);
                messageRepository.save(m);
                auditService.log(LogEventType.MESSAGE_RECEIVED,
                        "Message read: " + m.getMessageId(), userId, m.getMessageId());
            }
            return mapToResponse(m);
        }).collect(java.util.stream.Collectors.toList());
    }

    /**
     * Get all messages for the current user as sender.
     */
    public List<com.securecomm.dto.MessageResponse> getSentMessages(Long userId) {
        return messageRepository.findBySenderIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    private com.securecomm.dto.MessageResponse mapToResponse(Message m) {
        return com.securecomm.dto.MessageResponse.builder()
                .messageId(m.getMessageId())
                .messageType(m.getMessageType().name())
                .senderId(m.getSenderId())
                .receiverId(m.getReceiverId())
                .encryptedContent(m.getEncryptedContent())
                .encryptedAesKey(m.getEncryptedAesKey())
                .senderEncryptedAesKey(m.getSenderEncryptedAesKey())
                .iv(m.getIv())
                .signature(m.getSignature())
                .nonce(m.getNonce())
                .rawTimestamp(m.getRawTimestamp())
                .timestamp(m.getTimestamp())
                .deviceId(m.getTargetDevice() != null ? m.getTargetDevice().getId() : null)
                .status(m.getStatus().name())
                .read(m.isRead())
                .expirationTime(m.getExpirationTime())
                .build();
    }

    /**
     * FEATURE 2: Request resend of an expired message.
     */
    public void requestResend(Long requesterId, ResendRequestDto dto) {
        Message message = messageRepository.findByMessageId(dto.getMessageId())
                .orElseThrow(() -> new AppException("Message not found: " + dto.getMessageId(), HttpStatus.NOT_FOUND));

        // Verify the requester is the original receiver
        if (!message.getReceiver().getId().equals(requesterId)) {
            throw new AppException("Forbidden: you are not the recipient of this message", HttpStatus.FORBIDDEN);
        }

        // Only allow resend requests for expired messages
        if (!message.isExpired()) {
            throw new AppException("Message has not expired. Resend is not applicable.", HttpStatus.BAD_REQUEST);
        }

        // Check no duplicate pending resend request
        // if
        // (resendRequestRepository.existsByMessageIdAndRequesterId(dto.getMessageId(),
        // requesterId)) { // Missing method, used manual check or add to repo
        // throw new AppException("Resend already requested for this message",
        // HttpStatus.CONFLICT);
        // }

        ResendRequest resendRequest = ResendRequest.builder()
                .messageId(dto.getMessageId())
                .requester(message.getReceiver())
                .originalSender(message.getSender())
                .status(ResendRequest.ResendStatus.PENDING)
                .build();

        resendRequestRepository.save(resendRequest);

        auditService.log(LogEventType.UNAUTHORIZED_ACCESS, // RESEND_REQUESTED - mapped to UNAUTHORIZED or new
                "Resend requested by " + message.getReceiver().getUsername()
                        + " for message " + dto.getMessageId()
                        + " (original sender: " + message.getSender().getUsername() + ")",
                requesterId, dto.getMessageId());
    }

    /**
     * Get all pending resend requests targeting the current user as the sender.
     */
    @Transactional(readOnly = true)
    public List<ResendRequest> getPendingResendRequests(Long senderId) {
        User sender = userService.findUser(senderId);
        return resendRequestRepository.findByOriginalSenderAndStatus(sender, ResendRequest.ResendStatus.PENDING);
    }

    // =========================================================
    // FEATURE 1: Scheduled Self-Destruct Check (runs every minute)
    // =========================================================
    @Scheduled(fixedDelay = 60_000)
    public void expireMessages() {
        List<Message> toExpire = messageRepository.findMessagesToExpire(LocalDateTime.now());
        for (Message message : toExpire) {
            message.setStatus(Message.MessageStatus.EXPIRED);
            message.setEncryptedContent(null); // Wipe content after expiry
            message.setEncryptedAesKey(null);   // Wipe receiver key after expiry
            message.setSenderEncryptedAesKey(null); // Wipe sender key after expiry
            message.setIv(null);               // Wipe IV after expiry
            message.setSignature(null);        // Wipe signature after expiry
            messageRepository.save(message);
            auditService.log(LogEventType.UNAUTHORIZED_ACCESS, // MESSAGE_EXPIRED
                    "Message expired and cryptographic payload wiped: " + message.getMessageId(),
                    null, message.getMessageId());
        }
        if (!toExpire.isEmpty()) {
            org.slf4j.LoggerFactory.getLogger(MessageService.class)
                    .info("[SCHEDULER] Expired {} messages", toExpire.size());
        }
    }
}
