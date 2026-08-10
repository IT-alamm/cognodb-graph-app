package com.cognodb.graphapp.controller;

import com.cognodb.graphapp.model.GraphData;
import com.cognodb.graphapp.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for the visual Graph Explorer.
 *
 * GET /api/graph/{personId}
 *   Returns all graph nodes and edges reachable from a person
 *   within 3 hops, formatted for the React canvas renderer.
 */
@RestController
@RequestMapping("/api/graph")
public class GraphController {

    private final RecommendationService recommendationService;

    public GraphController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @GetMapping("/{personId}")
    public ResponseEntity<GraphData> getGraphData(@PathVariable String personId) {
        GraphData graphData = recommendationService.getGraphDataForPerson(personId);
        return ResponseEntity.ok(graphData);
    }
}
