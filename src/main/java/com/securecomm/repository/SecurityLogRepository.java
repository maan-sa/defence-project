package com.securecomm.repository;

import com.securecomm.entity.SecurityLog;
import com.securecomm.entity.LogEventType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SecurityLogRepository extends JpaRepository<SecurityLog, Long> {
    List<SecurityLog> findByAffectedUserOrderByTimestampDesc(String affectedUser);

    @Query("SELECT COUNT(l) FROM SecurityLog l WHERE l.affectedUser = :username AND l.eventType = :eventType AND l.timestamp > :since")
    long countByUserAndEventTypeSince(@Param("username") String username, @Param("eventType") LogEventType eventType,
            @Param("since") LocalDateTime since);

    List<SecurityLog> findAllByOrderByTimestampDesc();
}
