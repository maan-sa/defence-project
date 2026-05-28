package com.securecomm.controller;

import com.securecomm.dto.*;
import com.securecomm.service.WebAuthnService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/webauthn")
public class WebAuthnController {

    private final WebAuthnService webAuthnService;

    public WebAuthnController(WebAuthnService webAuthnService) {
        this.webAuthnService = webAuthnService;
    }

    @PostMapping("/register/options")
    public ResponseEntity<WebAuthnRegistrationOptions> getRegistrationOptions(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(webAuthnService.getRegistrationOptions(userDetails.getUsername()));
    }

    @PostMapping("/register/verify")
    public ResponseEntity<Void> verifyRegistration(@AuthenticationPrincipal UserDetails userDetails,
                                                  @Valid @RequestBody WebAuthnRegistrationResponse response) {
        webAuthnService.verifyRegistration(userDetails.getUsername(), response);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login/options")
    public ResponseEntity<WebAuthnAuthenticationOptions> getAuthenticationOptions(@RequestParam String username) {
        return ResponseEntity.ok(webAuthnService.getAuthenticationOptions(username));
    }

    @PostMapping("/login/verify")
    public ResponseEntity<Void> verifyAuthentication(@RequestParam String username,
                                                    @Valid @RequestBody WebAuthnAuthenticationResponse response) {
        webAuthnService.verifyAuthentication(username, response);
        return ResponseEntity.ok().build();
    }
}
