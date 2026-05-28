package com.securecomm.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PublicKeyRequest {

    @NotBlank(message = "Public key is required")
    private String publicKey; // Base64-encoded SPKI format RSA-2048 public key
}
