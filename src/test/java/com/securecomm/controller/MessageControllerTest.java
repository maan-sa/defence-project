package com.securecomm.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.securecomm.dto.SendMessageRequest;
import com.securecomm.model.User;
import com.securecomm.repository.MessageRepository;
import com.securecomm.repository.UserRepository;
import com.securecomm.security.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
public class MessageControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private ObjectMapper objectMapper;

    private User commander;
    private User soldier;
    private String commanderToken;
    private String soldierToken;

    @BeforeEach
    void setUp() {
        messageRepository.deleteAll();
        userRepository.deleteAll();

        commander = User.builder()
                .username("commander")
                .passwordHash("hashed")
                .role(User.UserRole.COMMANDER)
                .build();
        commander = userRepository.save(commander);
        commanderToken = "Bearer "
                + jwtUtil.generateToken(commander.getId(), commander.getUsername(), commander.getRole().name());

        soldier = User.builder()
                .username("soldier")
                .passwordHash("hashed")
                .role(User.UserRole.SOLDIER)
                .build();
        soldier = userRepository.save(soldier);
        soldierToken = "Bearer "
                + jwtUtil.generateToken(soldier.getId(), soldier.getUsername(), soldier.getRole().name());
    }

    @Test
    void testSendMessageAndGetInbox() throws Exception {
        SendMessageRequest request = new SendMessageRequest();
        request.setMessageId("uuid-123");
        request.setReceiverId(commander.getId());
        request.setEncryptedContent("SGVsbG8="); // "Hello" in Base64
        request.setSignature("sig");
        request.setNonce("nonce-123");
        request.setTimestamp(System.currentTimeMillis());

        mockMvc.perform(post("/api/messages")
                .header("Authorization", soldierToken)
                .contentType(MediaType.メディアタイプ_APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Message sent successfully"));

        mockMvc.perform(get("/api/messages/inbox")
                .header("Authorization", commanderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].messageId").value("uuid-123"))
                .andExpect(jsonPath("$[0].encryptedPayload").value("SGVsbG8="));
    }

    @Test
    void testGetLogsAccessControl() throws Exception {
        // Soldier should be forbidden
        mockMvc.perform(get("/api/logs")
                .header("Authorization", soldierToken))
                .andExpect(status().isForbidden());

        // Commander should be allowed
        mockMvc.perform(get("/api/logs")
                .header("Authorization", commanderToken))
                .andExpect(status().isOk());
    }
}
