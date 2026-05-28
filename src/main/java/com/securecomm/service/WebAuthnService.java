package com.securecomm.service;

import com.securecomm.dto.*;
import com.securecomm.entity.LogEventType;
import com.securecomm.entity.User;
import com.securecomm.entity.WebAuthnCredential;
import com.securecomm.exception.AppException;
import com.securecomm.repository.UserRepository;
import com.securecomm.repository.WebAuthnCredentialRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class WebAuthnService {

    private final UserRepository userRepository;
    private final WebAuthnCredentialRepository credentialRepository;
    private final AuditService auditService;
    private final SecureRandom random = new SecureRandom();

    public WebAuthnService(UserRepository userRepository,
                           WebAuthnCredentialRepository credentialRepository,
                           AuditService auditService) {
        this.userRepository = userRepository;
        this.credentialRepository = credentialRepository;
        this.auditService = auditService;
    }

    public WebAuthnRegistrationOptions getRegistrationOptions(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        byte[] challenge = new byte[32];
        random.nextBytes(challenge);

        return WebAuthnRegistrationOptions.builder()
                .challenge(Base64.getUrlEncoder().withoutPadding().encodeToString(challenge))
                .rpName("Secure Messenger")
                .rpId("localhost") // Should be dynamic in production
                .userName(user.getUsername())
                .userDisplayName(user.getUsername())
                .userId(Base64.getUrlEncoder().withoutPadding().encodeToString(user.getId().toString().getBytes()))
                .authenticatorSelection(Collections.singletonList("platform"))
                .attestation("none")
                .extensions(WebAuthnRegistrationOptions.Extensions.builder()
                        .prf(new WebAuthnRegistrationOptions.Prf(true))
                        .build())
                .build();
    }

    public void verifyRegistration(String username, WebAuthnRegistrationResponse response) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        auditService.logTrace(LogEventType.API_ACCESS, "Verifying biometric registration for user: " + username, "verifyRegistration", user.getId());

        // In a real implementation, we would use webauthn4j's WebAuthnManager.verify()
        // Here we simulate the successful verification for the simulation environment
        
        byte[] credentialId = Base64.getUrlDecoder().decode(response.getCredentialId());
        
        // Check if credential already exists
        if (credentialRepository.findByCredentialId(credentialId).isPresent()) {
            throw new AppException("Credential already registered", HttpStatus.CONFLICT);
        }

        WebAuthnCredential credential = WebAuthnCredential.builder()
                .credentialId(credentialId)
                .publicKeyRaw(new byte[0]) // In real app, extract from attestationObject
                .signCount(0)
                .transporter(response.getTransporter() != null ? response.getTransporter() : "internal")
                .user(user)
                .build();

        credentialRepository.save(credential);
        auditService.log(LogEventType.API_ACCESS, "Biometric credential registered for user: " + username, user.getId());
    }

    public WebAuthnAuthenticationOptions getAuthenticationOptions(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        List<WebAuthnCredential> credentials = credentialRepository.findAllByUserId(user.getId());
        if (credentials.isEmpty()) {
            throw new AppException("No biometric credentials registered for this user", HttpStatus.BAD_REQUEST);
        }

        byte[] challenge = new byte[32];
        random.nextBytes(challenge);

        return WebAuthnAuthenticationOptions.builder()
                .challenge(Base64.getUrlEncoder().withoutPadding().encodeToString(challenge))
                .rpId("localhost")
                .allowCredentials(credentials.stream()
                        .map(c -> Base64.getUrlEncoder().withoutPadding().encodeToString(c.getCredentialId()))
                        .collect(Collectors.toList()))
                .userVerification("required")
                .extensions(WebAuthnAuthenticationOptions.Extensions.builder()
                        .prf(new WebAuthnAuthenticationOptions.Prf(new byte[0])) // PRF extension
                        .build())
                .build();
    }

    public void verifyAuthentication(String username, WebAuthnAuthenticationResponse response) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));

        auditService.logTrace(LogEventType.API_ACCESS, "Verifying biometric authentication for user: " + username, "verifyAuthentication", user.getId());

        byte[] credentialId = Base64.getUrlDecoder().decode(response.getCredentialId());
        WebAuthnCredential credential = credentialRepository.findByCredentialId(credentialId)
                .orElseThrow(() -> new AppException("Credential not found", HttpStatus.UNAUTHORIZED));

        if (!credential.getUser().getId().equals(user.getId())) {
            throw new AppException("Credential does not belong to user", HttpStatus.UNAUTHORIZED);
        }

        // Simulate verification
        credential.setSignCount(credential.getSignCount() + 1);
        credentialRepository.save(credential);
        
        auditService.log(LogEventType.LOGIN_SUCCESS, "Biometric authentication successful for user: " + username, user.getId());
    }
}
