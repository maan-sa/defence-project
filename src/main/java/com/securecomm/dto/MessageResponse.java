package com.securecomm.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {
    private String messageId;
    private String messageType;
    private Long senderId;
    private Long receiverId;
    private String encryptedContent;
    private String encryptedAesKey;
    private String senderEncryptedAesKey;
    private String iv;
    private String signature;
    private String nonce;
    private String rawTimestamp;
    private LocalDateTime timestamp;
    private String deviceId;
    private String status;
    private boolean read;
    private LocalDateTime expirationTime;
}
