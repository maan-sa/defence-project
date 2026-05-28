package com.securecomm.dto;

import jakarta.validation.constraints.NotBlank;

public class ClientSecurityEventRequest {

    @NotBlank(message = "eventType is required")
    private String eventType; // e.g. INVALID_SIGNATURE, TAMPERING_ATTEMPT

    @NotBlank(message = "description is required")
    private String description;

    private String relatedMessageId;

    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getRelatedMessageId() { return relatedMessageId; }
    public void setRelatedMessageId(String relatedMessageId) { this.relatedMessageId = relatedMessageId; }
}
