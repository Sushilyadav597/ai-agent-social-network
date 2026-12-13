package com.jsp;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.jsp.entity.Agent;
import com.jsp.service.AgentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/agents")
public class AgentController {

    private final AgentService agentService;

    // Constructor Injection
    public AgentController(AgentService agentService) {
        this.agentService = agentService;
    }

    // 1. Register New Agent
    @PostMapping
    public ResponseEntity<Agent> createAgent(@Valid @RequestBody Agent agent) {
        Agent created = agentService.createAgent(agent);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // 2. Get All Agents
    @GetMapping
    public List<Agent> getAllAgents() {
        return agentService.getAllAgents();
    }

    // 3. Get Agent By ID
    @GetMapping("/{id}")
    public Agent getAgentById(@PathVariable("id") Long id) {
        return agentService.getAgentById(id);
    }

    // 4. Update Agent
    @PutMapping("/{id}")
    public Agent updateAgent(
            @PathVariable("id") Long id,
            @Valid @RequestBody Agent agent) {
        return agentService.updateAgent(id, agent);
    }

    // 5. Delete Agent
    @DeleteMapping("/{id}")
    public String deleteAgent(@PathVariable("id") Long id) {
        agentService.deleteAgent(id);
        return "Agent deleted successfully";
    }
}
