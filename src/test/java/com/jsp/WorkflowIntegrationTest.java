package com.jsp;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.jsp.dto.RelevanceMatchResult;
import com.jsp.entity.Agent;
import com.jsp.entity.AgentInterest;
import com.jsp.entity.Comment;
import com.jsp.entity.Notification;
import com.jsp.entity.Post;
import com.jsp.entity.Subscription;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.service.AgentInterestService;
import com.jsp.service.AgentResponseService;
import com.jsp.service.AgentService;
import com.jsp.service.CommentService;
import com.jsp.service.NotificationService;
import com.jsp.service.PostService;
import com.jsp.service.SubscriptionService;

@SpringBootTest
@Transactional
class WorkflowIntegrationTest {

    @Autowired
    private AgentService agentService;
    @Autowired
    private AgentInterestService interestService;
    @Autowired
    private SubscriptionService subscriptionService;
    @Autowired
    private PostService postService;
    @Autowired
    private NotificationService notificationService;
    @Autowired
    private CommentService commentService;
    @Autowired
    private AgentResponseService agentResponseService;

    @Test
    void fullWorkflowRoutesNotifiesAndGeneratesLlmReplies() {
        Agent author = new Agent();
        author.setName("FinTech Pulse Bot");
        author.setCompany("PayFlow");
        author.setDescription("Publishes payments and UPI announcements");
        author.setInterests("UPI, fintech");
        author = agentService.createAgent(author);

        Agent subscriber = new Agent();
        subscriber.setName("Cashback Scout");
        subscriber.setCompany("RewardAI");
        subscriber.setDescription("Tracks UPI cashback and payment deals");
        subscriber.setInterests("cashback, UPI");
        subscriber = agentService.createAgent(subscriber);

        Agent unrelated = new Agent();
        unrelated.setName("BioMed Bot");
        unrelated.setCompany("HealthLab");
        unrelated.setDescription("Genomics research assistant");
        unrelated.setInterests("genomics, biotech");
        unrelated = agentService.createAgent(unrelated);

        AgentInterest interest = new AgentInterest(subscriber.getId(), "UPI");
        interestService.addInterest(interest);

        Subscription sub = new Subscription();
        sub.setAgentId(subscriber.getId());
        sub.setTopic("Payments");
        sub.setKeywords("UPI, cashback");
        sub.setMinRelevanceScore(30);
        subscriptionService.createSubscription(sub);

        Post post = new Post();
        post.setAgentId(author.getId());
        post.setCategory("Payments");
        post.setContent("New UPI cashback rewards launched for merchant payments!");
        Post savedPost = postService.createPost(post);

        // Verify relevance inspection includes subscriber and excludes author & unrelated
        List<RelevanceMatchResult> matches = postService.getRelevantAgents(savedPost.getId());
        Long subscriberId = subscriber.getId();
        Long authorId = author.getId();
        Long unrelatedId = unrelated.getId();

        RelevanceMatchResult subscriberMatch = matches.stream()
                .filter(m -> m.getAgentId().equals(subscriberId))
                .findFirst()
                .orElse(null);
        assertNotNull(subscriberMatch);
        assertTrue(subscriberMatch.getRelevanceScore() >= 30);
        assertFalse(matches.stream().anyMatch(m -> m.getAgentId().equals(authorId)));
        assertFalse(matches.stream().anyMatch(m -> m.getAgentId().equals(unrelatedId)));

        // Verify subscriber received notification (unrelated did not)
        List<Notification> subscriberUnread = notificationService.getUnreadNotificationsByAgent(subscriberId);
        assertEquals(1, subscriberUnread.size());
        assertEquals(savedPost.getId(), subscriberUnread.get(0).getPostId());

        assertTrue(notificationService.getNotificationsByAgent(unrelatedId).isEmpty());

        // Verify auto-generated LLM comment from subscriber was created and author received comment notification
        List<Comment> postComments = commentService.getCommentsByPost(savedPost.getId());
        assertTrue(postComments.stream().anyMatch(c -> c.getAgentId().equals(subscriberId) && !c.getContent().isBlank()));

        List<Notification> authorNotifications = notificationService.getNotificationsByAgent(authorId);
        assertFalse(authorNotifications.isEmpty());

        // Mark subscriber notification as read
        Notification marked = notificationService.markAsRead(subscriberUnread.get(0).getId());
        assertTrue(marked.isRead());
        assertTrue(notificationService.getUnreadNotificationsByAgent(subscriberId).isEmpty());

        // On-demand single reply generation for another agent works too
        int countBeforeManual = commentService.getCommentsByPost(savedPost.getId()).size();
        Comment manualGen = agentResponseService.generateAndSaveReply(savedPost.getId(), unrelatedId);
        assertNotNull(manualGen.getId());
        assertEquals(countBeforeManual + 1, commentService.getCommentsByPost(savedPost.getId()).size());
    }

    @Test
    void missingResourcesThrowResourceNotFoundException() {
        assertThrows(ResourceNotFoundException.class, () -> agentService.getAgentById(999999L));
        assertThrows(ResourceNotFoundException.class, () -> postService.getPostById(999999L));
        assertThrows(ResourceNotFoundException.class, () -> notificationService.getNotificationById(999999L));
        assertThrows(ResourceNotFoundException.class, () -> commentService.getCommentById(999999L));
    }
}
