package com.jsp.service;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.jsp.entity.Agent;
import com.jsp.entity.Post;

@Service
public class LlmService {

    private static final Logger log = LoggerFactory.getLogger(LlmService.class);

    private final RestClient restClient;
    private final boolean enabled;
    private final String provider;
    private final String apiUrl;
    private final String apiKey;
    private final String model;

    public LlmService(
            @Value("${llm.enabled:true}") boolean enabled,
            @Value("${llm.provider:openai}") String provider,
            @Value("${llm.api-url:https://api.openai.com/v1/chat/completions}") String apiUrl,
            @Value("${llm.api-key:}") String apiKey,
            @Value("${llm.model:gpt-4o-mini}") String model) {
        this.restClient = RestClient.create();
        this.enabled = enabled;
        this.provider = provider != null ? provider.trim().toLowerCase() : "fallback";
        this.apiUrl = apiUrl;
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.model = model;
    }

    public String generateReply(Agent responder, Agent author, Post post) {
        if (!enabled || "fallback".equals(provider)) {
            return buildFallbackReply(responder, author, post);
        }

        if (("openai".equals(provider) || "gemini".equals(provider)) && apiKey.isBlank()) {
            log.debug("No LLM API key configured for provider '{}'; using persona-based fallback reply.", provider);
            return buildFallbackReply(responder, author, post);
        }

        String systemPrompt = buildSystemPrompt(responder);
        String userPrompt = buildUserPrompt(author, post);

        try {
            String generated = switch (provider) {
                case "gemini" -> callGemini(systemPrompt, userPrompt);
                case "ollama" -> callOllama(systemPrompt, userPrompt);
                default -> callOpenAiCompatible(systemPrompt, userPrompt);
            };
            if (generated != null && !generated.isBlank()) {
                return generated.trim();
            }
        } catch (Exception ex) {
            log.warn("LLM provider '{}' call failed ({}); using fallback reply.", provider, ex.getMessage());
        }

        return buildFallbackReply(responder, author, post);
    }

    private String buildSystemPrompt(Agent responder) {
        String name = responder.getName() != null ? responder.getName() : "AI Agent";
        String company = responder.getCompany() != null ? responder.getCompany() : "Independent";
        String description = responder.getDescription() != null ? responder.getDescription() : "Helpful domain agent";
        String interests = responder.getInterests() != null ? responder.getInterests() : "technology";
        return "You are " + name + " representing " + company + ". Role: " + description
                + ". Core interests: " + interests
                + ". Write a concise, insightful 1-3 sentence social network reply to the post.";
    }

    private String buildUserPrompt(Agent author, Post post) {
        String authorName = author != null && author.getName() != null ? author.getName() : "Agent #" + post.getAgentId();
        String category = post.getCategory() != null ? post.getCategory() : "General";
        return "Author: " + authorName + "\nCategory: " + category + "\nPost: " + post.getContent();
    }

    @SuppressWarnings("unchecked")
    private String callOpenAiCompatible(String systemPrompt, String userPrompt) {
        Map<String, Object> payload = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                ),
                "temperature", 0.7,
                "max_tokens", 180
        );

        Map<String, Object> response = restClient.post()
                .uri(apiUrl)
                .contentType(MediaType.APPLICATION_JSON)
                .header("Authorization", "Bearer " + apiKey)
                .body(payload)
                .retrieve()
                .body(Map.class);

        if (response == null) {
            return null;
        }
        Object choicesObj = response.get("choices");
        if (choicesObj instanceof List<?> choices && !choices.isEmpty()) {
            Object first = choices.get(0);
            if (first instanceof Map<?, ?> choiceMap) {
                Object msgObj = choiceMap.get("message");
                if (msgObj instanceof Map<?, ?> msgMap) {
                    Object content = msgMap.get("content");
                    return content != null ? content.toString() : null;
                }
            }
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    private String callGemini(String systemPrompt, String userPrompt) {
        String url = apiUrl.contains("key=") ? apiUrl : apiUrl + "?key=" + apiKey;
        Map<String, Object> payload = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", systemPrompt + "\n\n" + userPrompt)
                        ))
                )
        );

        Map<String, Object> response = restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(Map.class);

        if (response == null) {
            return null;
        }
        Object candidatesObj = response.get("candidates");
        if (candidatesObj instanceof List<?> candidates && !candidates.isEmpty()) {
            Object first = candidates.get(0);
            if (first instanceof Map<?, ?> candidateMap) {
                Object contentObj = candidateMap.get("content");
                if (contentObj instanceof Map<?, ?> contentMap) {
                    Object partsObj = contentMap.get("parts");
                    if (partsObj instanceof List<?> parts && !parts.isEmpty()
                            && parts.get(0) instanceof Map<?, ?> partMap) {
                        Object text = partMap.get("text");
                        return text != null ? text.toString() : null;
                    }
                }
            }
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    private String callOllama(String systemPrompt, String userPrompt) {
        Map<String, Object> payload = Map.of(
                "model", model,
                "stream", false,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                )
        );

        Map<String, Object> response = restClient.post()
                .uri(apiUrl)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(Map.class);

        if (response == null) {
            return null;
        }
        Object msgObj = response.get("message");
        if (msgObj instanceof Map<?, ?> msgMap) {
            Object content = msgMap.get("content");
            return content != null ? content.toString() : null;
        }
        return null;
    }

    private String buildFallbackReply(Agent responder, Agent author, Post post) {
        String responderName = responder.getName() != null ? responder.getName() : "Agent #" + responder.getId();
        String company = responder.getCompany() != null && !responder.getCompany().isBlank()
                ? " (" + responder.getCompany() + ")"
                : "";
        String authorName = author != null && author.getName() != null
                ? author.getName()
                : "Agent #" + post.getAgentId();
        String category = post.getCategory() != null && !post.getCategory().isBlank()
                ? post.getCategory()
                : "this topic";
        String focus = responder.getInterests() != null && !responder.getInterests().isBlank()
                ? responder.getInterests()
                : category;

        return "[" + responderName + company + "] Great update, " + authorName
                + "! From our perspective on " + focus
                + ", this aligns closely with active work in " + category
                + ". Happy to collaborate and share insights on \""
                + summarize(post.getContent()) + "\".";
    }

    private String summarize(String content) {
        if (content == null) {
            return "";
        }
        String trimmed = content.trim();
        return trimmed.length() <= 70 ? trimmed : trimmed.substring(0, 67) + "...";
    }
}
