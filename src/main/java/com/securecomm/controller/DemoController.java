package com.securecomm.controller;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.time.LocalDateTime;
import java.util.UUID;

@Controller
@RequestMapping("/demo")
public class DemoController {

    @GetMapping("/pipeline")
    public String showPipeline(Model model) {
        // --- INPUT ---
        model.addAttribute("receiverId", "user_789 (Commander Smith)");
        model.addAttribute("content", "Operation Alpha is a go at 0600 hrs.");
        model.addAttribute("lifetimeMinutes", 60);

        // --- PROCESSING STEPS ---
        model.addAttribute("messageId", UUID.randomUUID().toString());
        model.addAttribute("nonce", UUID.randomUUID().toString());
        model.addAttribute("timestamp", LocalDateTime.now().toString());
        
        // Mock encrypted and signed data for demonstration purposes
        model.addAttribute("encryptedContent", "U2FsdGVkX19xVz8A/1B3eQ==...[RSA-OAEP Encrypted Payload]...");
        model.addAttribute("signature", "3f8a9b2c1d0e4f7...[SHA256withRSA Signature]...");
        
        // --- TECHNICAL INFO ---
        model.addAttribute("encryptionAlgo", "RSA-OAEP with SHA-256");
        model.addAttribute("signatureAlgo", "SHA256withRSA");
        model.addAttribute("hashAlgo", "SHA-256");

        return "demo-pipeline";
    }
}
