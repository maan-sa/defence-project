package com.securecomm.repository;

import com.securecomm.entity.ResendRequest;
import com.securecomm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ResendRequestRepository extends JpaRepository<ResendRequest, Long> {
    List<ResendRequest> findByOriginalSenderAndStatus(User originalSender, ResendRequest.ResendStatus status);
}
