package com.securecomm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageRequest {

    private String receiverId; // Can be ID or username, I'll aim for ID as per prompt but handle gracefully

    @NotBlank(message = "messageId is required")
    private String messageId;

    @NotBlank(message = "encryptedContent is required")
    private String encryptedContent;

    @NotBlank(message = "signature is required")
    private String signature;

    @NotBlank(message = "nonce is required")
    private String nonce;

    @NotNull(message = "timestamp is required")
    private Long timestamp;
}
