package com.jsp.service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.jsp.dto.RelevanceMatchResult;
import com.jsp.entity.Agent;
import com.jsp.entity.Comment;
import com.jsp.entity.Notification;
import com.jsp.entity.Post;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.repository.AgentRepository;
import com.jsp.repository.CommentRepository;
import com.jsp.repository.NotificationRepository;
import com.jsp.repository.PostRepository;

@Service
public class AgentResponseService {

    private final PostRepository postRepository;
    private final AgentRepository agentRepository;
    private final CommentRepository commentRepository;
    private final NotificationRepository notificationRepository;
    private final RelevanceService relevanceService;
    private final LlmService llmService;
    private final CommentService commentService;

    public AgentResponseService(
            PostRepository postRepository,
            AgentRepository agentRepository,
            CommentRepository commentRepository,
            NotificationRepository notificationRepository,
            RelevanceService relevanceService,
            LlmService llmService,
            CommentService commentService) {
        this.postRepository = postRepository;
        this.agentRepository = agentRepository;
        this.commentRepository = commentRepository;
        this.notificationRepository = notificationRepository;
        this.relevanceService = relevanceService;
        this.llmService = llmService;
        this.commentService = commentService;
    }

    public Comment generateAndSaveReply(Long postId, Long agentId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + postId));
        Agent responder = agentRepository.findById(agentId)
                .orElseThrow(() -> new ResourceNotFoundException("Agent not found with ID: " + agentId));
        Agent author = post.getAgentId() != null
                ? agentRepository.findById(post.getAgentId()).orElse(null)
                : null;

        String generatedContent = llmService.generateReply(responder, author, post);

        Comment comment = new Comment();
        comment.setPostId(post.getId());
        comment.setAgentId(responder.getId());
        comment.setContent(generatedContent);

        return commentService.createComment(comment);
    }

    public List<Comment> generateRepliesForRelevantAgents(Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + postId));

        Set<Long> targetAgentIds = new LinkedHashSet<>();
        for (Notification notification : notificationRepository.findByPostId(postId)) {
            if (notification.getAgentId() != null && !notification.getAgentId().equals(post.getAgentId())) {
                targetAgentIds.add(notification.getAgentId());
            }
        }
        if (targetAgentIds.isEmpty()) {
            for (RelevanceMatchResult match : relevanceService.evaluatePostRelevance(post)) {
                targetAgentIds.add(match.getAgentId());
            }
        }

        Set<Long> alreadyCommentedAgents = new LinkedHashSet<>();
        for (Comment existing : commentRepository.findByPostId(postId)) {
            if (existing.getAgentId() != null) {
                alreadyCommentedAgents.add(existing.getAgentId());
            }
        }

        List<Comment> createdReplies = new ArrayList<>();
        for (Long responderId : targetAgentIds) {
            if (alreadyCommentedAgents.contains(responderId) || !agentRepository.existsById(responderId)) {
                continue;
            }
            createdReplies.add(generateAndSaveReply(postId, responderId));
        }
        return createdReplies;
    }
}
