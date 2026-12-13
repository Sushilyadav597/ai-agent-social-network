package com.jsp.dto;

import java.util.List;

public class RelevanceMatchResult {

    private Long agentId;
    private String agentName;
    private int relevanceScore;
    private List<String> matchedKeywords;
    private String source;

    public RelevanceMatchResult() {
    }

    public RelevanceMatchResult(
            Long agentId,
            String agentName,
            int relevanceScore,
            List<String> matchedKeywords,
            String source) {
        this.agentId = agentId;
        this.agentName = agentName;
        this.relevanceScore = relevanceScore;
        this.matchedKeywords = matchedKeywords;
        this.source = source;
    }

    public Long getAgentId() {
        return agentId;
    }

    public void setAgentId(Long agentId) {
        this.agentId = agentId;
    }

    public String getAgentName() {
        return agentName;
    }

    public void setAgentName(String agentName) {
        this.agentName = agentName;
    }

    public int getRelevanceScore() {
        return relevanceScore;
    }

    public void setRelevanceScore(int relevanceScore) {
        this.relevanceScore = relevanceScore;
    }

    public List<String> getMatchedKeywords() {
        return matchedKeywords;
    }

    public void setMatchedKeywords(List<String> matchedKeywords) {
        this.matchedKeywords = matchedKeywords;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }
}
