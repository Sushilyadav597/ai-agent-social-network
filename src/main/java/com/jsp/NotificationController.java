package com.jsp;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jsp.entity.Notification;
import com.jsp.service.NotificationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    // Create notification
    @PostMapping
    public ResponseEntity<Notification> createNotification(
            @Valid @RequestBody Notification notification) {
        Notification created = notificationService.createNotification(notification);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Get all notifications
    @GetMapping
    public List<Notification> getAllNotifications() {
        return notificationService.getAllNotifications();
    }

    // Get notification by ID
    @GetMapping("/{id}")
    public Notification getNotificationById(@PathVariable("id") Long id) {
        return notificationService.getNotificationById(id);
    }

    // Get notifications by agent ID
    @GetMapping("/agent/{agentId}")
    public List<Notification> getNotificationsByAgent(
            @PathVariable("agentId") Long agentId) {
        return notificationService.getNotificationsByAgent(agentId);
    }

    // Get unread notifications by agent ID
    @GetMapping("/agent/{agentId}/unread")
    public List<Notification> getUnreadNotificationsByAgent(
            @PathVariable("agentId") Long agentId) {
        return notificationService.getUnreadNotificationsByAgent(agentId);
    }

    // Get notifications by post ID
    @GetMapping("/post/{postId}")
    public List<Notification> getNotificationsByPost(
            @PathVariable("postId") Long postId) {
        return notificationService.getNotificationsByPost(postId);
    }

    // Mark notification as read
    @PutMapping("/{id}/read")
    public Notification markAsRead(@PathVariable("id") Long id) {
        return notificationService.markAsRead(id);
    }

    // Mark all notifications for an agent as read
    @PutMapping("/agent/{agentId}/read-all")
    public List<Notification> markAllAsRead(@PathVariable("agentId") Long agentId) {
        return notificationService.markAllAsRead(agentId);
    }

    // Delete notification
    @DeleteMapping("/{id}")
    public String deleteNotification(@PathVariable("id") Long id) {
        notificationService.deleteNotification(id);
        return "Notification deleted successfully";
    }
}
