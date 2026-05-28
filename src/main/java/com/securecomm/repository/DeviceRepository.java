package com.securecomm.repository;

import com.securecomm.entity.Device;
import com.securecomm.entity.DeviceStatus;
import com.securecomm.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeviceRepository extends JpaRepository<Device, String> {
    List<Device> findByUser(User user);
    List<Device> findByUser_Id(Long userId);
    List<Device> findByUserAndStatus(User user, DeviceStatus status);
    Optional<Device> findByPublicKey(String publicKey);
    Optional<Device> findByIdAndStatus(String id, DeviceStatus status);
}
