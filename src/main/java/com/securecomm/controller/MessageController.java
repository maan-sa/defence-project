package com.securecomm.controller;

import com.securecomm.dto.MessageResponse;
import com.securecomm.dto.SendMessageRequest;
import com.securecomm.entity.Message;
import com.securecomm.security.JwtUtil;
import com.securecomm.service.MessageService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api")
@PreAuthorize("hasAnyRole('SOLDIER', 'COMMANDER', 'ADMIN')")
public class MessageController {

    private final MessageService messageService;
    private final JwtUtil jwtUtil;

    public MessageController(MessageService messageService, JwtUtil jwtUtil) {
        this.messageService = messageService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/messages")
    public ResponseEntity<Map<String, Object>> sendMessage(
            @Valid @RequestBody SendMessageRequest request,
            HttpServletRequest httpRequest) {
        Long senderId = extractUserId(httpRequest);
        Message saved = messageService.sendMessage(senderId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Message sent successfully",
                "messageId", saved.getMessageId()));
    }

    @GetMapping("/messages/inbox")
    public ResponseEntity<List<MessageResponse>> getInbox(HttpServletRequest httpRequest) {
        Long userId = extractUserId(httpRequest);
        return ResponseEntity.ok(messageService.getReceivedMessages(userId));
    }

    @GetMapping("/messages/outbox")
    public ResponseEntity<List<MessageResponse>> getOutbox(HttpServletRequest httpRequest) {
        Long userId = extractUserId(httpRequest);
        return ResponseEntity.ok(messageService.getSentMessages(userId));
    }

    private Long extractUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);
        return jwtUtil.extractUserId(token);
    }
}
