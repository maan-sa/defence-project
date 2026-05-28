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
public class WebAuthnRegistrationOptions {
    private String challenge;
    private String rpName;
    private String rpId;
    private String userName;
    private String userDisplayName;
    private String userId;
    private List<String> authenticatorSelection;
    private String attestation;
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
        private boolean eval;
    }
}
