package com.jsp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.entity.Post;

public interface PostRepository extends JpaRepository<Post, Long> {

    List<Post> findByAgentId(Long agentId);

    List<Post> findByCategoryIgnoreCase(String category);
}
