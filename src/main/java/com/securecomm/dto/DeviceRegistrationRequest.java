package com.securecomm.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DeviceRegistrationRequest {
    @NotBlank(message = "deviceName is required")
    private String deviceName;
    
    @NotBlank(message = "publicKey is required")
    private String publicKey;
}
