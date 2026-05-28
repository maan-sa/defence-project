package com.securecomm.dto;

import lombok.Data;

/**
 * Data Transfer Object for user registration requests.
 * Now includes device-specific information for the Device Loss Management System.
 */
@Data
public class RegisterRequest {
    private String username;
    private String password;
    private String role; // SOLDIER, COMMANDER, etc.
    
    // Device identity for initial registration
    private String deviceName;
    private String devicePublicKey;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }
    public String getDevicePublicKey() { return devicePublicKey; }
    public void setDevicePublicKey(String devicePublicKey) { this.devicePublicKey = devicePublicKey; }
}
