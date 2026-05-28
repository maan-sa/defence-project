package com.securecomm.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ResendRequestDto {

    @NotBlank(message = "messageId is required")
    private String messageId;
}
