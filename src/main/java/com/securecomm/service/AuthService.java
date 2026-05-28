package com.securecomm.service;

import com.securecomm.dto.AuthResponse;
import com.securecomm.dto.LoginRequest;
import com.securecomm.dto.RegisterRequest;
import com.securecomm.exception.AppException;
import com.securecomm.entity.LogEventType;
import com.securecomm.entity.User;
import com.securecomm.entity.UserRole;
import com.securecomm.repository.UserRepository;
import com.securecomm.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.KeyPair;

@Service
@Transactional
public class AuthService {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtUtil jwtUtil;
        private final AuditService auditService;
        private final RsaKeyService rsaKeyService;
        private final DeviceService deviceService;

        public AuthService(UserRepository userRepository,
                        PasswordEncoder passwordEncoder,
                        JwtUtil jwtUtil,
                        AuditService auditService,
                        RsaKeyService rsaKeyService,
                        DeviceService deviceService) {
                this.userRepository = userRepository;
                this.passwordEncoder = passwordEncoder;
                this.jwtUtil = jwtUtil;
                this.auditService = auditService;
                this.rsaKeyService = rsaKeyService;
                this.deviceService = deviceService;
        }

        public AuthResponse register(RegisterRequest request) {
                auditService.logTrace(LogEventType.API_ACCESS, "Initiating user registration for: " + request.getUsername(), "register", null);
                if (userRepository.existsByUsername(request.getUsername())) {
                        throw new AppException("Username already taken", HttpStatus.CONFLICT);
                }

                UserRole role;
                try {
                        role = UserRole.valueOf(request.getRole().toUpperCase());
                        if (role == UserRole.ADMIN) {
                                throw new AppException("Admin accounts cannot be created via public registration", HttpStatus.FORBIDDEN);
                        }
                } catch (IllegalArgumentException e) {
                        throw new AppException("Invalid role. Must be COMMANDER or SOLDIER", HttpStatus.BAD_REQUEST);
                }

                // Generate RSA-2048 key pair automatically for the new user
                KeyPair keyPair = rsaKeyService.generateKeyPair();
                String publicKeyBase64  = rsaKeyService.exportPublicKey(keyPair);
                String privateKeyBase64 = rsaKeyService.exportPrivateKey(keyPair);

                User user = User.builder()
                                .username(request.getUsername())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .role(role)
                                .publicKey(publicKeyBase64)   // persisted for others to encrypt to this user
                                .privateKey(privateKeyBase64) // persisted for server-side signing
                                .build();

                user = userRepository.save(user);

                // Register the device that performed the registration
                String pubKey = request.getDevicePublicKey() != null ? request.getDevicePublicKey() : publicKeyBase64;
                String dName  = request.getDeviceName() != null ? request.getDeviceName() : "Initial Device";
                com.securecomm.entity.Device device = deviceService.registerDevice(user, dName, pubKey);

                String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole().name());
                auditService.log(LogEventType.LOGIN_SUCCESS,
                                "User registered with auto-generated RSA key pair: " + user.getUsername(), user.getId());

                return AuthResponse.builder()
                                .token(token)
                                .userId(user.getId())
                                .username(user.getUsername())
                                .role(user.getRole().name())
                                .locked(false)
                                .requiresKeyRegeneration(false)
                                .publicKey(publicKeyBase64)
                                .privateKey(privateKeyBase64)
                                .deviceId(device.getId())
                                .build();
        }

        public AuthResponse login(LoginRequest request) {
                User user = userRepository.findByUsername(request.getUsername())
                                .orElseThrow(() -> {
                                        auditService.log(LogEventType.LOGIN_FAILURE,
                                                        "Login attempt for unknown username: " + request.getUsername());
                                        return new AppException("Invalid credentials", HttpStatus.UNAUTHORIZED);
                                });

                // Check account lock
                if (user.isLocked()) {
                        auditService.log(LogEventType.LOGIN_FAILURE,
                                        "Login attempt on locked account: " + user.getUsername(), user.getId());
                        throw new AppException("Account is locked due to suspicious activity. Contact administrator.",
                                        HttpStatus.FORBIDDEN);
                }

                auditService.logTrace(LogEventType.API_ACCESS, "Initiating standard login for user: " + request.getUsername(), "login", user.getId());
                // Verify password
                if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                        auditService.log(LogEventType.LOGIN_FAILURE,
                                        "Failed login for user: " + user.getUsername(), user.getId());
                        auditService.checkAndEnforceSuspiciousLogin(user.getId(), user.getUsername());
                        throw new AppException("Invalid credentials", HttpStatus.UNAUTHORIZED);
                }

                auditService.log(LogEventType.LOGIN_SUCCESS,
                                "User logged in: " + user.getUsername(), user.getId());

                String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole().name());

                String deviceId = null;
                // Register/Update device if provided
                if (request.getDeviceName() != null && request.getDevicePublicKey() != null) {
                    com.securecomm.entity.Device device = deviceService.registerDevice(user, request.getDeviceName(), request.getDevicePublicKey());
                    deviceId = device.getId();
                }

                return AuthResponse.builder()
                                .token(token)
                                .userId(user.getId())
                                .username(user.getUsername())
                                .role(user.getRole().name())
                                .locked(user.isLocked())
                                .requiresKeyRegeneration(user.isRequiresKeyRegeneration())
                                .publicKey(user.getPublicKey())
                                .privateKey(user.getPrivateKey())
                                .deviceId(deviceId)
                                .build();
        }
}
