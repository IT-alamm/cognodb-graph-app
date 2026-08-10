package com.cognodb.graphapp.controller;

import com.cognodb.graphapp.model.RecommendationResult;
import com.cognodb.graphapp.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for project recommendations.
 *
 * GET /api/recommendations/{personId}
 *   Returns recommended projects for a developer based on their known skills,
 *   using a multi-hop graph traversal query:
 *   (Person)-[:KNOWS]->(Skill)<-[:REQUIRES]-(Project)-[:BELONGS_TO]->(Category)
 */
@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/{personId}")
    public ResponseEntity<RecommendationResult> getRecommendations(@PathVariable String personId) {
        RecommendationResult result = recommendationService.getRecommendationsForPerson(personId);
        return ResponseEntity.ok(result);
    }
}
