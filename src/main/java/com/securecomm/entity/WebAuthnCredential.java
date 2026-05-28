package com.securecomm.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "webauthn_credentials")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WebAuthnCredential {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private byte[] credentialId;

    @Column(nullable = false)
    private byte[] publicKeyRaw;

    private long signCount;

    @Column(nullable = false)
    private String transporter; // e.g., "usb", "nfc", "ble", "internal"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
}
