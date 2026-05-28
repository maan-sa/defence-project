package com.securecomm.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "security_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SecurityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LogEventType eventType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    private String relatedMessageId;

    private String affectedUser;

    @Column(nullable = false)
    private LocalDateTime timestamp;
}
