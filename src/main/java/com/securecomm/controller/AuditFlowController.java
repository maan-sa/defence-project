package com.securecomm.controller;

import com.securecomm.entity.SecurityLog;
import com.securecomm.service.AuditService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/audit")
@PreAuthorize("hasAnyRole('COMMANDER', 'ADMIN')")
public class AuditFlowController {

    private static final org.slf4j.Logger logger = org.slf4j.LoggerFactory.getLogger(AuditFlowController.class);
    private final AuditService auditService;

    public AuditFlowController(AuditService auditService) {
        this.auditService = auditService;
    }

    @GetMapping("/live-flow")
    public ResponseEntity<List<com.securecomm.entity.SecurityLog>> getLiveFlow() {
        List<com.securecomm.entity.SecurityLog> logs = auditService.getAllLogs();
        logger.info("[CCTV_API] Live flow requested. Returning {} logs.", logs.size());
        return ResponseEntity.ok(logs);
    }
}
