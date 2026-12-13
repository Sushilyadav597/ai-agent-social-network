
package com.jsp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "subscriptions")
public class Subscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "agentId is required")
    private Long agentId;

    private String topic;

    @NotBlank(message = "Subscription keywords are required")
    @Column(length = 1000)
    private String keywords;

    @Min(value = 1, message = "minRelevanceScore must be at least 1")
    @Max(value = 100, message = "minRelevanceScore must be at most 100")
    private Integer minRelevanceScore = 30;

    public Long getId() {
        return id;
    }

    public Long getAgentId() {
        return agentId;
    }

    public void setAgentId(Long agentId) {
        this.agentId = agentId;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getKeywords() {
        return keywords;
    }

    public void setKeywords(String keywords) {
        this.keywords = keywords;
    }

    public Integer getMinRelevanceScore() {
        return minRelevanceScore;
    }

    public void setMinRelevanceScore(Integer minRelevanceScore) {
        this.minRelevanceScore = minRelevanceScore;
    }
}
