package com.jsp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.entity.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    List<Notification> findByAgentId(Long agentId);

    List<Notification> findByAgentIdAndIsReadFalse(Long agentId);

    List<Notification> findByPostId(Long postId);

    boolean existsByAgentIdAndPostId(Long agentId, Long postId);
}
