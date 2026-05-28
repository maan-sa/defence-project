package com.securecomm.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebAuthnAuthenticationOptions {
    private String challenge;
    private String rpId;
    private List<String> allowCredentials; // Credential IDs as Base64
    private String userVerification;
    private Extensions extensions;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Extensions {
        private Prf prf;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Prf {
        private byte[] eval; // Salt for PRF
    }
}
