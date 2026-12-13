
package com.jsp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "agent_interests")
public class AgentInterest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "agentId is required")
    private Long agentId;

    @NotBlank(message = "keyword is required")
    private String keyword;

    public AgentInterest() {
    }

    public AgentInterest(Long agentId, String keyword) {
        this.agentId = agentId;
        this.keyword = keyword;
    }

    public Long getId() {
        return id;
    }

    public Long getAgentId() {
        return agentId;
    }

    public void setAgentId(Long agentId) {
        this.agentId = agentId;
    }

    public String getKeyword() {
        return keyword;
    }

    public void setKeyword(String keyword) {
        this.keyword = keyword;
    }
}
