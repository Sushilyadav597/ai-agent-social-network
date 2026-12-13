package com.jsp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jsp.entity.Agent;
import com.jsp.entity.Comment;
import com.jsp.entity.Notification;
import com.jsp.entity.Post;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.repository.AgentRepository;
import com.jsp.repository.CommentRepository;
import com.jsp.repository.PostRepository;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final AgentRepository agentRepository;
    private final NotificationService notificationService;

    public CommentService(
            CommentRepository commentRepository,
            PostRepository postRepository,
            AgentRepository agentRepository,
            NotificationService notificationService) {
        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
        this.agentRepository = agentRepository;
        this.notificationService = notificationService;
    }

    public Comment createComment(Comment comment) {
        Post post = postRepository.findById(comment.getPostId())
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with id: " + comment.getPostId()));
        Agent commenter = agentRepository.findById(comment.getAgentId())
                .orElseThrow(() -> new ResourceNotFoundException("Agent not found with ID: " + comment.getAgentId()));

        Comment saved = commentRepository.save(comment);

        // Notify the post author when another agent comments on their post
        if (post.getAgentId() != null && !post.getAgentId().equals(commenter.getId())
                && agentRepository.existsById(post.getAgentId())) {
            Notification notification = new Notification();
            notification.setAgentId(post.getAgentId());
            notification.setPostId(post.getId());
            notification.setRelevanceScore(100);
            notification.setMessage(
                    "Agent " + commenter.getName() + " commented on your post #" + post.getId()
                            + ": " + saved.getContent());
            notificationService.createNotification(notification);
        }

        return saved;
    }

    public List<Comment> getAllComments() {
        return commentRepository.findAll();
    }

    public Comment getCommentById(Long id) {
        return commentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with ID: " + id));
    }

    public List<Comment> getCommentsByPost(Long postId) {
        if (!postRepository.existsById(postId)) {
            throw new ResourceNotFoundException("Post not found with id: " + postId);
        }
        return commentRepository.findByPostId(postId);
    }

    public List<Comment> getCommentsByAgent(Long agentId) {
        if (!agentRepository.existsById(agentId)) {
            throw new ResourceNotFoundException("Agent not found with ID: " + agentId);
        }
        return commentRepository.findByAgentId(agentId);
    }

    public Comment updateComment(Long id, Comment updatedComment) {
        Comment existing = getCommentById(id);
        existing.setContent(updatedComment.getContent());
        return commentRepository.save(existing);
    }

    public void deleteComment(Long id) {
        if (!commentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Comment not found with ID: " + id);
        }
        commentRepository.deleteById(id);
    }
}
