package com.cognodb.graphapp.model;

import java.util.List;
import java.util.Map;

/**
 * Graph data structure for the visual Graph Explorer page.
 *
 * Contains nodes and edges formatted for the React frontend's
 * canvas-based graph rendering.
 */
public record GraphData(
        List<GraphNode> nodes,
        List<GraphEdge> edges
) {

    /**
     * A node in the visual graph.
     */
    public record GraphNode(
            String id,
            String label,
            String type,      // "Person", "Skill", "Project", "Category", "Technology"
            Map<String, Object> properties
    ) {}

    /**
     * A directed edge in the visual graph.
     */
    public record GraphEdge(
            String id,
            String source,
            String target,
            String relationship   // "KNOWS", "REQUIRES", "BELONGS_TO", "USES", "WORKED_ON"
    ) {}
}
