package com.securecomm.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebAuthnAuthenticationResponse {
    private String credentialId;
    private String clientDataJSON;
    private String authenticatorData;
    private String signature;
    private String userHandle;
}
