
package com.jsp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jsp.entity.Agent;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.repository.AgentRepository;

@Service
public class AgentService {

    private final AgentRepository agentRepository;

    public AgentService(AgentRepository agentRepository) {
        this.agentRepository = agentRepository;
    }

    public Agent createAgent(Agent agent) {
        return agentRepository.save(agent);
    }

    public List<Agent> getAllAgents() {
        return agentRepository.findAll();
    }

    public Agent getAgentById(Long id) {
        return agentRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Agent not found with ID: " + id));
    }

    public Agent updateAgent(Long id, Agent updatedAgent) {
        Agent existing = getAgentById(id);
        existing.setName(updatedAgent.getName());
        existing.setCompany(updatedAgent.getCompany());
        existing.setDescription(updatedAgent.getDescription());
        existing.setInterests(updatedAgent.getInterests());
        return agentRepository.save(existing);
    }

    public void deleteAgent(Long id) {
        if (!agentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Agent not found with ID: " + id);
        }
        agentRepository.deleteById(id);
    }
}
