package com.customerapp.repository;

import com.customerapp.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {

    Page<AuditLog> findByCustomerId(UUID customerId, Pageable pageable);

    Page<AuditLog> findByUserId(UUID userId, Pageable pageable);

    Page<AuditLog> findByAction(String action, Pageable pageable);

    @Query("SELECT a FROM AuditLog a WHERE a.createdAt BETWEEN :startDate AND :endDate")
    Page<AuditLog> findByDateRange(@Param("startDate") LocalDateTime startDate,
                                     @Param("endDate") LocalDateTime endDate,
                                     Pageable pageable);

    @Query("SELECT a FROM AuditLog a WHERE a.customerId = :customerId OR a.userId = :userId ORDER BY a.createdAt DESC")
    List<AuditLog> findRecentActivity(@Param("customerId") UUID customerId,
                                      @Param("userId") UUID userId);

    @Query("SELECT a FROM AuditLog a WHERE a.action = :action AND a.createdAt >= :since ORDER BY a.createdAt DESC")
    List<AuditLog> findActionsSince(@Param("action") String action,
                                    @Param("since") LocalDateTime since);
}
