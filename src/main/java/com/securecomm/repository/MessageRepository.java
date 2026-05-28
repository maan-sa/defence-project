package com.securecomm.repository;

import com.securecomm.entity.Message;
import com.securecomm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    Optional<Message> findByMessageId(String messageId);

    boolean existsByNonce(String nonce);

    boolean existsByMessageId(String messageId);

    @Query("SELECT m FROM Message m WHERE m.receiver.id = :receiverId ORDER BY m.timestamp DESC")
    List<Message> findByReceiverIdOrderByCreatedAtDesc(@Param("receiverId") Long receiverId);

    @Query("SELECT m FROM Message m WHERE m.sender.id = :senderId ORDER BY m.timestamp DESC")
    List<Message> findBySenderIdOrderByCreatedAtDesc(@Param("senderId") Long senderId);

    @Query("SELECT m FROM Message m WHERE m.expirationTime < :now AND m.status != 'EXPIRED'")
    List<Message> findMessagesToExpire(@Param("now") LocalDateTime now);

    @Modifying
    @Query("UPDATE Message m SET m.status = 'EXPIRED', m.encryptedContent = NULL, m.signature = NULL WHERE m.status != 'EXPIRED' AND (m.expirationTime IS NOT NULL AND m.expirationTime < CURRENT_TIMESTAMP)")
    int expireAllMessages();
}
