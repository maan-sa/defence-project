package com.securecomm.controller;

import com.securecomm.dto.PublicKeyRequest;
import com.securecomm.dto.UserResponse;
import com.securecomm.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(userService.getUserProfile(username));
    }

    @PostMapping("/public-key")
    public ResponseEntity<String> updatePublicKey(@Valid @RequestBody PublicKeyRequest request,
            Authentication authentication) {
        String username = authentication.getName();
        userService.updatePublicKey(username, request.getPublicKey());
        return ResponseEntity.ok("Public key updated successfully");
    }

    @GetMapping("/list")
    public ResponseEntity<List<UserResponse>> listUsers() {
        return ResponseEntity.ok(userService.listAllUsers());
    }
}
