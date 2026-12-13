package com.jsp;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.jsp.entity.Subscription;
import com.jsp.service.SubscriptionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @PostMapping
    public ResponseEntity<Subscription> createSubscription(
            @Valid @RequestBody Subscription subscription) {
        Subscription created = subscriptionService.createSubscription(subscription);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<Subscription> getAllSubscriptions() {
        return subscriptionService.getAllSubscriptions();
    }

    @GetMapping("/{id}")
    public Subscription getSubscriptionById(@PathVariable("id") Long id) {
        return subscriptionService.getSubscriptionById(id);
    }

    @GetMapping("/agent/{agentId}")
    public List<Subscription> getSubscriptionsByAgent(@PathVariable("agentId") Long agentId) {
        return subscriptionService.getSubscriptionsByAgent(agentId);
    }

    @PutMapping("/{id}")
    public Subscription updateSubscription(
            @PathVariable("id") Long id,
            @RequestBody Subscription subscription) {
        return subscriptionService.updateSubscription(id, subscription);
    }

    @DeleteMapping("/{id}")
    public String deleteSubscription(@PathVariable("id") Long id) {
        subscriptionService.deleteSubscription(id);
        return "Subscription deleted successfully";
    }
}
