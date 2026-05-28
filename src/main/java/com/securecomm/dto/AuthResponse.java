package com.securecomm.dto;

public class AuthResponse {
    private String token;
    private Long userId;
    private String username;
    private String role;
    private boolean locked;
    private boolean requiresKeyRegeneration;
    private String privateKey;
    private String publicKey;
    private String deviceId;

    public AuthResponse() {}
    public AuthResponse(String token, Long userId, String username, String role, boolean locked, boolean requiresKeyRegeneration, String privateKey, String publicKey, String deviceId) {
        this.token = token;
        this.userId = userId;
        this.username = username;
        this.role = role;
        this.locked = locked;
        this.requiresKeyRegeneration = requiresKeyRegeneration;
        this.privateKey = privateKey;
        this.publicKey = publicKey;
        this.deviceId = deviceId;
    }

    public static class AuthResponseBuilder {
        private String token;
        private Long userId;
        private String username;
        private String role;
        private boolean locked;
        private boolean requiresKeyRegeneration;
        private String privateKey;
        private String publicKey;
        private String deviceId;
        public AuthResponseBuilder token(String token) { this.token = token; return this; }
        public AuthResponseBuilder userId(Long userId) { this.userId = userId; return this; }
        public AuthResponseBuilder username(String username) { this.username = username; return this; }
        public AuthResponseBuilder role(String role) { this.role = role; return this; }
        public AuthResponseBuilder locked(boolean locked) { this.locked = locked; return this; }
        public AuthResponseBuilder requiresKeyRegeneration(boolean requiresKeyRegeneration) { this.requiresKeyRegeneration = requiresKeyRegeneration; return this; }
        public AuthResponseBuilder privateKey(String privateKey) { this.privateKey = privateKey; return this; }
        public AuthResponseBuilder publicKey(String publicKey) { this.publicKey = publicKey; return this; }
        public AuthResponseBuilder deviceId(String deviceId) { this.deviceId = deviceId; return this; }
        public AuthResponse build() { return new AuthResponse(token, userId, username, role, locked, requiresKeyRegeneration, privateKey, publicKey, deviceId); }
    }
    public static AuthResponseBuilder builder() { return new AuthResponseBuilder(); }

    public String getToken() { return token; }
    public Long getUserId() { return userId; }
    public String getUsername() { return username; }
    public String getRole() { return role; }
    public boolean isLocked() { return locked; }
    public boolean isRequiresKeyRegeneration() { return requiresKeyRegeneration; }
    public String getPrivateKey() { return privateKey; }
    public String getPublicKey() { return publicKey; }
    public String getDeviceId() { return deviceId; }
}
