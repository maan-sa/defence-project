package com.securecomm.service;

import com.securecomm.entity.*;
import com.securecomm.exception.AppException;
import com.securecomm.repository.DeviceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class DeviceService {

    private final DeviceRepository deviceRepository;
    private final AuditService auditService;
    public DeviceService(DeviceRepository deviceRepository, AuditService auditService) {
        this.deviceRepository = deviceRepository;
        this.auditService = auditService;
    }

    public Device registerDevice(User user, String deviceName, String publicKey) {
        auditService.logTrace(LogEventType.API_ACCESS, "Registering/Updating device: " + deviceName, "registerDevice", user.getId());
        // Check if this physical device (by public key) is already known
        java.util.Optional<Device> existing = deviceRepository.findByPublicKey(publicKey);
        
        if (existing.isPresent()) {
            Device device = existing.get();
            if (device.getStatus() == DeviceStatus.REVOKED) {
                auditService.log(LogEventType.SECURITY_ALERT, 
                    "Blocked login attempt from REVOKED device: " + deviceName, user.getId(), null);
                throw new AppException("Security Error: This device has been REVOKED and cannot access the network.", 
                    HttpStatus.FORBIDDEN);
            }
            // If it's LOST but the user is logging in, we could auto-restore it or keep it LOST.
            // Let's at least update last seen.
            device.setLastSeen(LocalDateTime.now());
            device.setDeviceName(deviceName); // Update name if changed
            return deviceRepository.save(device);
        }

        Device device = Device.builder()
                .user(user)
                .deviceName(deviceName)
                .publicKey(publicKey)
                .status(DeviceStatus.ACTIVE)
                .registeredAt(LocalDateTime.now())
                .lastSeen(LocalDateTime.now())
                .build();
        
        device = deviceRepository.save(device);
        auditService.log(LogEventType.API_ACCESS, "New device registered: " + deviceName, user.getId(), null);
        return device;
    }

    public List<Device> getUserDevices(Long userId) {
        if (userId == null) {
            return deviceRepository.findAll();
        }
        return deviceRepository.findByUser_Id(userId);
    }

    public Device updateDeviceStatus(String deviceId, DeviceStatus newStatus, Long adminId) {
        auditService.logTrace(LogEventType.API_ACCESS, "Updating device status to " + newStatus + " for device: " + deviceId, "updateDeviceStatus", adminId);
        Device device = deviceRepository.findById(deviceId)
                .orElseThrow(() -> new AppException("Device not found", HttpStatus.NOT_FOUND));

        DeviceStatus oldStatus = device.getStatus();
        device.setStatus(newStatus);
        device = deviceRepository.save(device);

        LogEventType eventType = switch (newStatus) {
            case LOST -> LogEventType.DEVICE_LOST;
            case REVOKED -> LogEventType.DEVICE_REVOKED;
            case ACTIVE -> LogEventType.DEVICE_RESTORED;
        };

        auditService.log(eventType, 
            String.format("Device %s status changed from %s to %s", device.getDeviceName(), oldStatus, newStatus),
            adminId, null);

        // Security Workflow: If LOST, notify commander
        if (newStatus == DeviceStatus.LOST && device.getUser().getRole() == UserRole.SOLDIER) {
            notifyCommanderOfLostDevice(device);
        }

        return device;
    }

    private void notifyCommanderOfLostDevice(Device device) {
        // Logic to find commander and send system message
        // For now, we log it. In a real scenario, this would create a Message entity.
        auditService.log(LogEventType.SECURITY_ALERT, 
            "COMMANDER NOTIFICATION: Device belonging to " + device.getUser().getUsername() + " has been reported lost. Suspended messaging.",
            null, null);
    }

    public void updateLastSeen(String deviceId) {
        deviceRepository.findById(deviceId).ifPresent(d -> {
            d.setLastSeen(LocalDateTime.now());
            deviceRepository.save(d);
        });
    }

    public boolean isDeviceActive(String deviceId) {
        return deviceRepository.findById(deviceId)
                .map(d -> d.getStatus() == DeviceStatus.ACTIVE)
                .orElse(false);
    }
}
