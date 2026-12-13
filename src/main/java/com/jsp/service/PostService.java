package com.jsp.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.jsp.dto.RelevanceMatchResult;
import com.jsp.entity.Notification;
import com.jsp.entity.Post;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.repository.AgentRepository;
import com.jsp.repository.PostRepository;

@Service
public class PostService {

    private final PostRepository postRepository;
    private final AgentRepository agentRepository;
    private final RelevanceMatchingService relevanceMatchingService;
    private final RelevanceService relevanceService;
    private final AgentResponseService agentResponseService;
    private final boolean autoReplyOnPost;

    public PostService(
            PostRepository postRepository,
            AgentRepository agentRepository,
            RelevanceMatchingService relevanceMatchingService,
            RelevanceService relevanceService,
            AgentResponseService agentResponseService,
            @Value("${llm.auto-reply-on-post:true}") boolean autoReplyOnPost) {
        this.postRepository = postRepository;
        this.agentRepository = agentRepository;
        this.relevanceMatchingService = relevanceMatchingService;
        this.relevanceService = relevanceService;
        this.agentResponseService = agentResponseService;
        this.autoReplyOnPost = autoReplyOnPost;
    }

    // Create Post, route to relevant agents, and optionally trigger LLM replies
    public Post createPost(Post post) {
        if (post.getAgentId() == null || !agentRepository.existsById(post.getAgentId())) {
            throw new ResourceNotFoundException("Agent not found with ID: " + post.getAgentId());
        }
        Post savedPost = postRepository.save(post);
        List<Notification> notifications = relevanceMatchingService.routePost(savedPost);
        if (autoReplyOnPost && !notifications.isEmpty()) {
            agentResponseService.generateRepliesForRelevantAgents(savedPost.getId());
        }
        return savedPost;
    }

    // Get All Posts
    public List<Post> getAllPosts() {
        return postRepository.findAll();
    }

    // Get Post By ID
    public Post getPostById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Post not found with id: " + id));
    }

    // Get Posts By Agent ID
    public List<Post> getPostsByAgent(Long agentId) {
        if (!agentRepository.existsById(agentId)) {
            throw new ResourceNotFoundException("Agent not found with ID: " + agentId);
        }
        return postRepository.findByAgentId(agentId);
    }

    // Get Posts By Category
    public List<Post> getPostsByCategory(String category) {
        return postRepository.findByCategoryIgnoreCase(category);
    }

    // Inspect relevance matches for a post
    public List<RelevanceMatchResult> getRelevantAgents(Long postId) {
        Post post = getPostById(postId);
        return relevanceService.evaluatePostRelevance(post);
    }

    // Manually trigger / re-run routing for a post
    public List<Notification> routePost(Long postId) {
        Post post = getPostById(postId);
        return relevanceMatchingService.routePost(post);
    }

    // Update Post
    public Post updatePost(Long id, Post updatedPost) {

        Post existingPost = getPostById(id);

        if (updatedPost.getAgentId() != null) {
            if (!agentRepository.existsById(updatedPost.getAgentId())) {
                throw new ResourceNotFoundException("Agent not found with ID: " + updatedPost.getAgentId());
            }
            existingPost.setAgentId(updatedPost.getAgentId());
        }
        existingPost.setContent(updatedPost.getContent());
        existingPost.setCategory(updatedPost.getCategory());

        return postRepository.save(existingPost);
    }

    // Delete Post
    public void deletePost(Long id) {
        if (!postRepository.existsById(id)) {
            throw new ResourceNotFoundException("Post not found with id: " + id);
        }
        postRepository.deleteById(id);
    }
}
