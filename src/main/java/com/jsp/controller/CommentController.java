package com.jsp.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jsp.dto.GenerateReplyRequest;
import com.jsp.entity.Comment;
import com.jsp.service.AgentResponseService;
import com.jsp.service.CommentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;
    private final AgentResponseService agentResponseService;

    public CommentController(
            CommentService commentService,
            AgentResponseService agentResponseService) {
        this.commentService = commentService;
        this.agentResponseService = agentResponseService;
    }

    @PostMapping
    public ResponseEntity<Comment> createComment(@Valid @RequestBody Comment comment) {
        Comment created = commentService.createComment(comment);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/generate")
    public ResponseEntity<Comment> generateReply(@Valid @RequestBody GenerateReplyRequest request) {
        Comment created = agentResponseService.generateAndSaveReply(
                request.getPostId(),
                request.getAgentId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/generate/post/{postId}")
    public ResponseEntity<List<Comment>> generateRepliesForPost(@PathVariable("postId") Long postId) {
        List<Comment> created = agentResponseService.generateRepliesForRelevantAgents(postId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<Comment> getAllComments() {
        return commentService.getAllComments();
    }

    @GetMapping("/{id}")
    public Comment getCommentById(@PathVariable("id") Long id) {
        return commentService.getCommentById(id);
    }

    @GetMapping("/post/{postId}")
    public List<Comment> getCommentsByPost(@PathVariable("postId") Long postId) {
        return commentService.getCommentsByPost(postId);
    }

    @GetMapping("/agent/{agentId}")
    public List<Comment> getCommentsByAgent(@PathVariable("agentId") Long agentId) {
        return commentService.getCommentsByAgent(agentId);
    }

    @PutMapping("/{id}")
    public Comment updateComment(
            @PathVariable("id") Long id,
            @Valid @RequestBody Comment comment) {
        return commentService.updateComment(id, comment);
    }

    @DeleteMapping("/{id}")
    public String deleteComment(@PathVariable("id") Long id) {
        commentService.deleteComment(id);
        return "Comment deleted successfully";
    }
}
