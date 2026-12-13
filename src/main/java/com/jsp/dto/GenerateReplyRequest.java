package com.jsp.dto;

import jakarta.validation.constraints.NotNull;

public class GenerateReplyRequest {

    @NotNull(message = "postId is required")
    private Long postId;

    @NotNull(message = "agentId is required")
    private Long agentId;

    public Long getPostId() {
        return postId;
    }

    public void setPostId(Long postId) {
        this.postId = postId;
    }

    public Long getAgentId() {
        return agentId;
    }

    public void setAgentId(Long agentId) {
        this.agentId = agentId;
    }
}
