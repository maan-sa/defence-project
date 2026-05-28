package com.securecomm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * Simplified message request — the client only provides the recipient and plaintext content.
 * The server auto-generates: messageId, timestamp, nonce, encryption, and digital signature.
 */
public class SendMessageRequest {

    @NotNull(message = "receiverId is required")
    private Long receiverId;

    private String deviceId;

    @NotBlank(message = "messageId is required")
    private String messageId;

    @NotBlank(message = "timestamp is required")
    private String timestamp;

    @NotNull(message = "messageType is required")
    private String messageType;

    @NotBlank(message = "encryptedContent is required")
    private String encryptedContent;

    private String encryptedAesKey;
    private String senderEncryptedAesKey;
    private String iv;
    private String signature;
    private String nonce;
    private String ocrTextEncrypted;
    private String locationDataEncrypted;

    private Integer ttlMinutes;
    private Integer lifetimeMinutes; // Deprecated, but keeping for compatibility during transition

    public Long getReceiverId() { return receiverId; }
    public void setReceiverId(Long receiverId) { this.receiverId = receiverId; }
    
    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }

    public String getMessageId() { return messageId; }
    public void setMessageId(String messageId) { this.messageId = messageId; }
    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
    public String getMessageType() { return messageType; }
    public void setMessageType(String messageType) { this.messageType = messageType; }
    public String getEncryptedContent() { return encryptedContent; }
    public void setEncryptedContent(String encryptedContent) { this.encryptedContent = encryptedContent; }
    public String getEncryptedAesKey() { return encryptedAesKey; }
    public void setEncryptedAesKey(String encryptedAesKey) { this.encryptedAesKey = encryptedAesKey; }
    public String getSenderEncryptedAesKey() { return senderEncryptedAesKey; }
    public void setSenderEncryptedAesKey(String senderEncryptedAesKey) { this.senderEncryptedAesKey = senderEncryptedAesKey; }
    public String getIv() { return iv; }
    public void setIv(String iv) { this.iv = iv; }
    public String getSignature() { return signature; }
    public void setSignature(String signature) { this.signature = signature; }
    public String getNonce() { return nonce; }
    public void setNonce(String nonce) { this.nonce = nonce; }
    public String getOcrTextEncrypted() { return ocrTextEncrypted; }
    public void setOcrTextEncrypted(String ocrTextEncrypted) { this.ocrTextEncrypted = ocrTextEncrypted; }
    public String getLocationDataEncrypted() { return locationDataEncrypted; }
    public void setLocationDataEncrypted(String locationDataEncrypted) { this.locationDataEncrypted = locationDataEncrypted; }
    public Integer getTtlMinutes() { return ttlMinutes; }
    public void setTtlMinutes(Integer ttlMinutes) { this.ttlMinutes = ttlMinutes; }
    public Integer getLifetimeMinutes() { return lifetimeMinutes != null ? lifetimeMinutes : ttlMinutes; }
    public void setLifetimeMinutes(Integer lifetimeMinutes) { this.lifetimeMinutes = lifetimeMinutes; }
}
