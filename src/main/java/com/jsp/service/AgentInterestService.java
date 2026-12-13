package com.jsp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jsp.entity.AgentInterest;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.repository.AgentInterestRepository;
import com.jsp.repository.AgentRepository;

@Service
public class AgentInterestService {

    private final AgentInterestRepository interestRepository;
    private final AgentRepository agentRepository;

    public AgentInterestService(
            AgentInterestRepository interestRepository,
            AgentRepository agentRepository) {
        this.interestRepository = interestRepository;
        this.agentRepository = agentRepository;
    }

    public AgentInterest addInterest(AgentInterest interest) {
        if (interest.getAgentId() == null || !agentRepository.existsById(interest.getAgentId())) {
            throw new ResourceNotFoundException("Agent not found with ID: " + interest.getAgentId());
        }
        String trimmedKeyword = interest.getKeyword().trim();
        if (interestRepository.existsByAgentIdAndKeywordIgnoreCase(interest.getAgentId(), trimmedKeyword)) {
            throw new IllegalArgumentException(
                    "Interest keyword '" + trimmedKeyword + "' already exists for agent " + interest.getAgentId());
        }
        interest.setKeyword(trimmedKeyword);
        return interestRepository.save(interest);
    }

    public List<AgentInterest> getAllInterests() {
        return interestRepository.findAll();
    }

    public List<AgentInterest> getInterestsByAgent(Long agentId) {
        if (!agentRepository.existsById(agentId)) {
            throw new ResourceNotFoundException("Agent not found with ID: " + agentId);
        }
        return interestRepository.findByAgentId(agentId);
    }

    public void deleteInterest(Long id) {
        if (!interestRepository.existsById(id)) {
            throw new ResourceNotFoundException("Interest not found with ID: " + id);
        }
        interestRepository.deleteById(id);
    }
}
