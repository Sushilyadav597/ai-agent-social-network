package com.jsp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jsp.entity.Subscription;
import com.jsp.exception.ResourceNotFoundException;
import com.jsp.repository.AgentRepository;
import com.jsp.repository.SubscriptionRepository;

@Service
public class SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final AgentRepository agentRepository;

    public SubscriptionService(
            SubscriptionRepository subscriptionRepository,
            AgentRepository agentRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.agentRepository = agentRepository;
    }

    public Subscription createSubscription(Subscription subscription) {
        if (subscription.getAgentId() == null || !agentRepository.existsById(subscription.getAgentId())) {
            throw new ResourceNotFoundException("Agent not found with ID: " + subscription.getAgentId());
        }
        if (subscription.getMinRelevanceScore() == null) {
            subscription.setMinRelevanceScore(30);
        }
        return subscriptionRepository.save(subscription);
    }

    public List<Subscription> getAllSubscriptions() {
        return subscriptionRepository.findAll();
    }

    public Subscription getSubscriptionById(Long id) {
        return subscriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription not found with ID: " + id));
    }

    public List<Subscription> getSubscriptionsByAgent(Long agentId) {
        if (!agentRepository.existsById(agentId)) {
            throw new ResourceNotFoundException("Agent not found with ID: " + agentId);
        }
        return subscriptionRepository.findByAgentId(agentId);
    }

    public Subscription updateSubscription(Long id, Subscription updated) {
        Subscription existing = getSubscriptionById(id);
        if (updated.getTopic() != null) {
            existing.setTopic(updated.getTopic());
        }
        if (updated.getKeywords() != null && !updated.getKeywords().isBlank()) {
            existing.setKeywords(updated.getKeywords());
        }
        if (updated.getMinRelevanceScore() != null) {
            existing.setMinRelevanceScore(updated.getMinRelevanceScore());
        }
        return subscriptionRepository.save(existing);
    }

    public void deleteSubscription(Long id) {
        if (!subscriptionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Subscription not found with ID: " + id);
        }
        subscriptionRepository.deleteById(id);
    }
}
