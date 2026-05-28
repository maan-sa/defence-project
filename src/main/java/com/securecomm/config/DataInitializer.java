package com.securecomm.config;

import com.securecomm.entity.User;
import com.securecomm.entity.UserRole;
import com.securecomm.repository.UserRepository;
import com.securecomm.service.RsaKeyService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.security.KeyPair;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository, PasswordEncoder passwordEncoder, RsaKeyService rsaKeyService) {
        return args -> {
            // Create Default Admin (if not exists)
            if (userRepository.findByUsername("admin").isEmpty()) {
                KeyPair adminKeys = rsaKeyService.generateKeyPair();
                User admin = User.builder()
                        .username("admin")
                        .password(passwordEncoder.encode("admin123"))
                        .role(UserRole.ADMIN)
                        .publicKey(rsaKeyService.exportPublicKey(adminKeys))
                        .privateKey(rsaKeyService.exportPrivateKey(adminKeys))
                        .build();
                userRepository.save(admin);
                System.out.println(">>> Created Default Admin: admin / admin123");
            }

            // Create Default Commander (if not exists)
            if (userRepository.findByUsername("commander").isEmpty()) {
                KeyPair cmdKeys = rsaKeyService.generateKeyPair();
                User commander = User.builder()
                        .username("commander")
                        .password(passwordEncoder.encode("commander123"))
                        .role(UserRole.COMMANDER)
                        .publicKey(rsaKeyService.exportPublicKey(cmdKeys))
                        .privateKey(rsaKeyService.exportPrivateKey(cmdKeys))
                        .build();
                userRepository.save(commander);
                System.out.println(">>> Created Default Commander: commander / commander123");
            }

            // Create Default Soldier (if not exists)
            if (userRepository.findByUsername("soldier").isEmpty()) {
                KeyPair solKeys = rsaKeyService.generateKeyPair();
                User soldier = User.builder()
                        .username("soldier")
                        .password(passwordEncoder.encode("soldier123"))
                        .role(UserRole.SOLDIER)
                        .publicKey(rsaKeyService.exportPublicKey(solKeys))
                        .privateKey(rsaKeyService.exportPrivateKey(solKeys))
                        .build();
                userRepository.save(soldier);
                System.out.println(">>> Created Default Soldier: soldier / soldier123");
            }
        };
    }
}
