package com.jsp.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jsp.entity.AgentInterest;
import com.jsp.service.AgentInterestService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/interests")
public class AgentInterestController {

    private final AgentInterestService interestService;

    public AgentInterestController(AgentInterestService interestService) {
        this.interestService = interestService;
    }

    @PostMapping
    public ResponseEntity<AgentInterest> addInterest(
            @Valid @RequestBody AgentInterest interest) {
        AgentInterest created = interestService.addInterest(interest);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<AgentInterest> getAllInterests() {
        return interestService.getAllInterests();
    }

    @GetMapping("/{agentId}")
    public List<AgentInterest> getInterests(
            @PathVariable("agentId") Long agentId) {
        return interestService.getInterestsByAgent(agentId);
    }

    @DeleteMapping("/{id}")
    public String deleteInterest(@PathVariable("id") Long id) {
        interestService.deleteInterest(id);
        return "Interest deleted successfully";
    }
}
