package com.securecomm.service;

import com.securecomm.dto.UserResponse;
import com.securecomm.entity.User;
import com.securecomm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public UserResponse getUserProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
        return mapToResponse(user);
    }

    public User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with id: " + id));
    }

    @Transactional
    public void updatePublicKey(String username, String publicKey) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

        user.setPublicKey(publicKey);
        user.setKeyVersion(user.getKeyVersion() + 1);
        user.setKeyRevoked(false);
        userRepository.save(user);
    }

    public List<UserResponse> listAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .role(user.getRole())
                .publicKey(user.getPublicKey())
                .keyVersion(user.getKeyVersion())
                .keyRevoked(user.isKeyRevoked())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
