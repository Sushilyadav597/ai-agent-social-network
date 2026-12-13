package com.jsp.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.jsp.dto.RelevanceMatchResult;
import com.jsp.entity.Agent;
import com.jsp.entity.AgentInterest;
import com.jsp.entity.Post;
import com.jsp.entity.Subscription;
import com.jsp.repository.AgentInterestRepository;
import com.jsp.repository.AgentRepository;
import com.jsp.repository.SubscriptionRepository;

@Service
public class RelevanceService {

    private static final int DEFAULT_MIN_SCORE = 30;

    private final AgentInterestRepository interestRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final AgentRepository agentRepository;

    public RelevanceService(
            AgentInterestRepository interestRepository,
            SubscriptionRepository subscriptionRepository,
            AgentRepository agentRepository) {
        this.interestRepository = interestRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.agentRepository = agentRepository;
    }

    public boolean isRelevant(Long agentId, String postContent) {
        if (agentId == null || postContent == null || postContent.isBlank()) {
            return false;
        }
        List<AgentInterest> interests = interestRepository.findByAgentId(agentId);
        String content = postContent.toLowerCase(Locale.ROOT);

        for (AgentInterest interest : interests) {
            if (interest.getKeyword() != null && containsKeyword(content, interest.getKeyword())) {
                return true;
            }
        }
        return false;
    }

    /**
     * Evaluates all candidate agents against a post using subscriptions,
     * AgentInterest records, and Agent.interests profile tags, returning the
     * highest-scoring match per agent sorted descending by relevanceScore.
     */
    public List<RelevanceMatchResult> evaluatePostRelevance(Post post) {
        String content = post.getContent() != null ? post.getContent() : "";
        String category = post.getCategory() != null ? post.getCategory() : "";
        String postText = (content + " " + category).toLowerCase(Locale.ROOT);
        String normalizedCategory = category.trim().toLowerCase(Locale.ROOT);

        Map<Long, Agent> agentsById = new LinkedHashMap<>();
        for (Agent agent : agentRepository.findAll()) {
            agentsById.put(agent.getId(), agent);
        }

        Map<Long, RelevanceMatchResult> bestByAgent = new LinkedHashMap<>();

        // 1. Evaluate Subscription rules (each carries its own minRelevanceScore)
        for (Subscription subscription : subscriptionRepository.findAll()) {
            Long targetAgentId = subscription.getAgentId();
            if (targetAgentId == null || targetAgentId.equals(post.getAgentId())) {
                continue;
            }
            List<String> keywords = splitCsv(subscription.getKeywords());
            if (keywords.isEmpty()) {
                continue;
            }

            List<String> matched = findMatchedKeywords(postText, keywords);
            int score = computeScore(matched.size(), keywords.size(), subscription.getTopic(), normalizedCategory);
            int minScore = subscription.getMinRelevanceScore() != null
                    ? subscription.getMinRelevanceScore()
                    : DEFAULT_MIN_SCORE;

            if (score >= minScore && score > 0) {
                Agent agent = agentsById.get(targetAgentId);
                String agentName = agent != null ? agent.getName() : "Agent-" + targetAgentId;
                mergeMatch(bestByAgent, new RelevanceMatchResult(
                        targetAgentId, agentName, score, matched, "SUBSCRIPTION"));
            }
        }

        // 2. Evaluate AgentInterest records + Agent.interests profile tags
        Map<Long, Set<String>> agentKeywords = new LinkedHashMap<>();
        for (Agent agent : agentsById.values()) {
            if (agent.getId().equals(post.getAgentId())) {
                continue;
            }
            Set<String> kw = new LinkedHashSet<>(splitCsv(agent.getInterests()));
            for (AgentInterest interest : interestRepository.findByAgentId(agent.getId())) {
                if (interest.getKeyword() != null && !interest.getKeyword().isBlank()) {
                    kw.add(interest.getKeyword().trim());
                }
            }
            if (!kw.isEmpty()) {
                agentKeywords.put(agent.getId(), kw);
            }
        }

        for (Map.Entry<Long, Set<String>> entry : agentKeywords.entrySet()) {
            Long targetAgentId = entry.getKey();
            List<String> keywords = new ArrayList<>(entry.getValue());
            List<String> matched = findMatchedKeywords(postText, keywords);
            if (matched.isEmpty()) {
                continue;
            }
            int score = computeScore(matched.size(), keywords.size(), null, normalizedCategory);
            // Boost slightly when multiple interest keywords match regardless of total profile size
            if (matched.size() >= 2 && score < 60) {
                score = Math.min(100, score + 15);
            }
            if (score >= DEFAULT_MIN_SCORE) {
                Agent agent = agentsById.get(targetAgentId);
                String agentName = agent != null ? agent.getName() : "Agent-" + targetAgentId;
                mergeMatch(bestByAgent, new RelevanceMatchResult(
                        targetAgentId, agentName, score, matched, "INTEREST"));
            }
        }

        List<RelevanceMatchResult> results = new ArrayList<>(bestByAgent.values());
        results.sort(Comparator.comparingInt(RelevanceMatchResult::getRelevanceScore).reversed());
        return results;
    }

    private void mergeMatch(Map<Long, RelevanceMatchResult> bestByAgent, RelevanceMatchResult candidate) {
        RelevanceMatchResult existing = bestByAgent.get(candidate.getAgentId());
        if (existing == null) {
            bestByAgent.put(candidate.getAgentId(), candidate);
            return;
        }
        Set<String> mergedKeywords = new LinkedHashSet<>(existing.getMatchedKeywords());
        mergedKeywords.addAll(candidate.getMatchedKeywords());
        int bestScore = Math.max(existing.getRelevanceScore(), candidate.getRelevanceScore());
        String source = existing.getSource().equals(candidate.getSource())
                ? existing.getSource()
                : "SUBSCRIPTION+INTEREST";
        bestByAgent.put(candidate.getAgentId(), new RelevanceMatchResult(
                candidate.getAgentId(),
                candidate.getAgentName(),
                bestScore,
                new ArrayList<>(mergedKeywords),
                source));
    }

    private int computeScore(int matchedCount, int totalKeywords, String topic, String normalizedCategory) {
        if (totalKeywords == 0 || matchedCount == 0) {
            return 0;
        }
        int baseScore = (matchedCount * 100) / totalKeywords;
        if (topic != null && !topic.isBlank() && !normalizedCategory.isBlank()
                && normalizedCategory.contains(topic.trim().toLowerCase(Locale.ROOT))) {
            baseScore = Math.min(100, baseScore + 20);
        }
        return baseScore;
    }

    private List<String> findMatchedKeywords(String postTextLower, List<String> keywords) {
        List<String> matched = new ArrayList<>();
        for (String kw : keywords) {
            if (containsKeyword(postTextLower, kw)) {
                matched.add(kw);
            }
        }
        return matched;
    }

    private boolean containsKeyword(String postTextLower, String rawKeyword) {
        if (rawKeyword == null || rawKeyword.isBlank()) {
            return false;
        }
        String kw = rawKeyword.trim().toLowerCase(Locale.ROOT);
        // Use word boundaries for alphanumeric keywords so "ai" does not match "paid"
        if (kw.matches("[a-z0-9]+")) {
            Pattern pattern = Pattern.compile("\\b" + Pattern.quote(kw) + "\\b");
            return pattern.matcher(postTextLower).find();
        }
        return postTextLower.contains(kw);
    }

    private List<String> splitCsv(String raw) {
        List<String> list = new ArrayList<>();
        if (raw == null || raw.isBlank()) {
            return list;
        }
        for (String part : raw.split(",")) {
            String trimmed = part.trim();
            if (!trimmed.isEmpty()) {
                list.add(trimmed);
            }
        }
        return list;
    }
}
