package com.securecomm.dto;

import com.securecomm.entity.UserRole;
import java.time.LocalDateTime;

public class UserResponse {
    private Long userId;
    private String username;
    private UserRole role;
    private String publicKey;
    private int keyVersion;
    private boolean keyRevoked;
    private LocalDateTime createdAt;

    public UserResponse() {}
    public UserResponse(Long userId, String username, UserRole role, String publicKey, int keyVersion, boolean keyRevoked, LocalDateTime createdAt) {
        this.userId = userId;
        this.username = username;
        this.role = role;
        this.publicKey = publicKey;
        this.keyVersion = keyVersion;
        this.keyRevoked = keyRevoked;
        this.createdAt = createdAt;
    }

    public static class UserResponseBuilder {
        private Long userId;
        private String username;
        private UserRole role;
        private String publicKey;
        private int keyVersion;
        private boolean keyRevoked;
        private LocalDateTime createdAt;
        public UserResponseBuilder userId(Long userId) { this.userId = userId; return this; }
        public UserResponseBuilder username(String username) { this.username = username; return this; }
        public UserResponseBuilder role(UserRole role) { this.role = role; return this; }
        public UserResponseBuilder publicKey(String publicKey) { this.publicKey = publicKey; return this; }
        public UserResponseBuilder keyVersion(int keyVersion) { this.keyVersion = keyVersion; return this; }
        public UserResponseBuilder keyRevoked(boolean keyRevoked) { this.keyRevoked = keyRevoked; return this; }
        public UserResponseBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public UserResponse build() { return new UserResponse(userId, username, role, publicKey, keyVersion, keyRevoked, createdAt); }
    }
    public static UserResponseBuilder builder() { return new UserResponseBuilder(); }

    public Long getUserId() { return userId; }
    public String getUsername() { return username; }
    public UserRole getRole() { return role; }
    public String getPublicKey() { return publicKey; }
    public int getKeyVersion() { return keyVersion; }
    public boolean isKeyRevoked() { return keyRevoked; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
