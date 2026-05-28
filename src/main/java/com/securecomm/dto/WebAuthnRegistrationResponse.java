package com.securecomm.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebAuthnRegistrationResponse {
    private String clientDataJSON;
    private String attestationObject;
    private String credentialId;
    private String transporter;
}
