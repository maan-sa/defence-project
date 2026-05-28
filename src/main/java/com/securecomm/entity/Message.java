package com.securecomm.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("messageId")
    @Column(unique = true, nullable = false)
    private String messageId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MessageType messageType;

    public enum MessageType {
        TEXT, VOICE, IMAGE
    }

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private User sender;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receiver_id", nullable = false)
    @JsonIgnore
    private User receiver;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "device_id")
    @JsonProperty("deviceId")
    private Device targetDevice;

    public Long getSenderId() {
        return sender != null ? sender.getId() : null;
    }

    public Long getReceiverId() {
        return receiver != null ? receiver.getId() : null;
    }

    @Column(columnDefinition = "TEXT", nullable = false)
    private String encryptedContent;

    @Column(columnDefinition = "TEXT")
    private String encryptedAesKey;

    @Column(columnDefinition = "TEXT")
    private String senderEncryptedAesKey;

    @Column(columnDefinition = "TEXT")
    private String iv;

    @Column(columnDefinition = "TEXT")
    private String ocrTextEncrypted;

    @Column(columnDefinition = "TEXT")
    private String locationDataEncrypted;

    @Column(nullable = false)
    private Integer ttlMinutes;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String signature;

    @Column(nullable = false)
    private String nonce;

    @JsonProperty("rawTimestamp")
    @Column(nullable = false)
    private String rawTimestamp;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    private LocalDateTime receivedAt;

    // Added back fields needed for business logic
    private LocalDateTime expirationTime;

    @Transient
    private String decryptedContent;

    @Builder.Default
    private boolean read = false;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MessageStatus status = MessageStatus.DELIVERED;

    public enum MessageStatus {
        DELIVERED,
        EXPIRED,
        READ
    }

    public boolean isExpired() {
        return expirationTime != null && LocalDateTime.now().isAfter(expirationTime);
    }
}
