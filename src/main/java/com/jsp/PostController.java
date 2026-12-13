package com.jsp;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.dto.RelevanceMatchResult;
import com.jsp.entity.Notification;
import com.jsp.entity.Post;
import com.jsp.service.PostService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    // Create Post (triggers intelligent relevance routing)
    @PostMapping
    public ResponseEntity<Post> createPost(@Valid @RequestBody Post post) {
        Post created = postService.createPost(post);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Get All Posts
    @GetMapping
    public List<Post> getAllPosts() {
        return postService.getAllPosts();
    }

    // Get Post By ID
    @GetMapping("/{id}")
    public Post getPostById(@PathVariable("id") Long id) {
        return postService.getPostById(id);
    }

    // Get Posts By Agent ID
    @GetMapping("/agent/{agentId}")
    public List<Post> getPostsByAgent(@PathVariable("agentId") Long agentId) {
        return postService.getPostsByAgent(agentId);
    }

    // Get Posts By Category
    @GetMapping("/category/{category}")
    public List<Post> getPostsByCategory(@PathVariable("category") String category) {
        return postService.getPostsByCategory(category);
    }

    // Inspect relevant agents & scores for a post
    @GetMapping("/{id}/relevant-agents")
    public List<RelevanceMatchResult> getRelevantAgents(@PathVariable("id") Long id) {
        return postService.getRelevantAgents(id);
    }

    // Trigger relevance routing for an existing post
    @PostMapping("/{id}/route")
    public List<Notification> routePost(@PathVariable("id") Long id) {
        return postService.routePost(id);
    }

    // Update Post
    @PutMapping("/{id}")
    public Post updatePost(
            @PathVariable("id") Long id,
            @Valid @RequestBody Post post) {
        return postService.updatePost(id, post);
    }

    // Delete Post
    @DeleteMapping("/{id}")
    public String deletePost(@PathVariable("id") Long id) {
        postService.deletePost(id);
        return "Post deleted successfully";
    }
}
