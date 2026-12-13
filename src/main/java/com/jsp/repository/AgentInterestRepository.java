package com.jsp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.entity.AgentInterest;

public interface AgentInterestRepository
        extends JpaRepository<AgentInterest, Long> {

    List<AgentInterest> findByAgentId(Long agentId);

    boolean existsByAgentIdAndKeywordIgnoreCase(Long agentId, String keyword);
}
