package com.jsp.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.jsp.dto.RelevanceMatchResult;
import com.jsp.entity.Notification;
import com.jsp.entity.Post;
import com.jsp.repository.NotificationRepository;

@Service
public class RelevanceMatchingService {

    private final RelevanceService relevanceService;
    private final NotificationService notificationService;
    private final NotificationRepository notificationRepository;

    public RelevanceMatchingService(
            RelevanceService relevanceService,
            NotificationService notificationService,
            NotificationRepository notificationRepository) {
        this.relevanceService = relevanceService;
        this.notificationService = notificationService;
        this.notificationRepository = notificationRepository;
    }

    /**
     * Routes a post to all relevant agents based on subscriptions and interests,
     * creating deduplicated notifications and returning the generated notifications.
     */
    public List<Notification> routePost(Post post) {
        List<RelevanceMatchResult> matches = relevanceService.evaluatePostRelevance(post);
        List<Notification> createdNotifications = new ArrayList<>();

        for (RelevanceMatchResult match : matches) {
            if (post.getId() != null
                    && notificationRepository.existsByAgentIdAndPostId(match.getAgentId(), post.getId())) {
                continue;
            }

            Notification notification = new Notification();
            notification.setAgentId(match.getAgentId());
            notification.setPostId(post.getId());
            notification.setRelevanceScore(match.getRelevanceScore());

            String keywordsSummary = String.join(", ", match.getMatchedKeywords());
            notification.setMessage(
                    "Relevant post matched [" + match.getSource() + "] on keywords ("
                            + keywordsSummary + ") with score " + match.getRelevanceScore()
                            + "%: " + post.getContent());

            createdNotifications.add(notificationService.createNotification(notification));
        }

        return createdNotifications;
    }

    public void matchPostWithSubscriptions(Post post) {
        routePost(post);
    }
}
