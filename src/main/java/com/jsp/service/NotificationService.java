package com.jsp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jsp.entity.Notification;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.repository.AgentRepository;
import com.jsp.repository.NotificationRepository;
import com.jsp.repository.PostRepository;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final AgentRepository agentRepository;
    private final PostRepository postRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            AgentRepository agentRepository,
            PostRepository postRepository) {
        this.notificationRepository = notificationRepository;
        this.agentRepository = agentRepository;
        this.postRepository = postRepository;
    }

    // Save notification
    public Notification createNotification(Notification notification) {
        if (notification.getAgentId() == null || !agentRepository.existsById(notification.getAgentId())) {
            throw new ResourceNotFoundException("Agent not found with ID: " + notification.getAgentId());
        }
        if (notification.getPostId() != null && !postRepository.existsById(notification.getPostId())) {
            throw new ResourceNotFoundException("Post not found with id: " + notification.getPostId());
        }
        return notificationRepository.save(notification);
    }

    // Get all notifications
    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    // Get notification by ID
    public Notification getNotificationById(Long id) {
        return notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + id));
    }

    // Get notifications by agent ID
    public List<Notification> getNotificationsByAgent(Long agentId) {
        if (!agentRepository.existsById(agentId)) {
            throw new ResourceNotFoundException("Agent not found with ID: " + agentId);
        }
        return notificationRepository.findByAgentId(agentId);
    }

    // Get unread notifications by agent ID
    public List<Notification> getUnreadNotificationsByAgent(Long agentId) {
        if (!agentRepository.existsById(agentId)) {
            throw new ResourceNotFoundException("Agent not found with ID: " + agentId);
        }
        return notificationRepository.findByAgentIdAndIsReadFalse(agentId);
    }

    // Get notifications by post ID
    public List<Notification> getNotificationsByPost(Long postId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post not found with id: " + postId);
        }
        return notificationRepository.findByPostId(postId);
    }

    // Mark a single notification as read
    public Notification markAsRead(Long id) {
        Notification notification = getNotificationById(id);
        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    // Mark all notifications for an agent as read
    public List<Notification> markAllAsRead(Long agentId) {
        List<Notification> unread = getUnreadNotificationsByAgent(agentId);
        for (Notification notification : unread) {
            notification.setRead(true);
        }
        return notificationRepository.saveAll(unread);
    }

    // Delete notification
    public void deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Notification not found with ID: " + id);
        }
        notificationRepository.deleteById(id);
    }
}
