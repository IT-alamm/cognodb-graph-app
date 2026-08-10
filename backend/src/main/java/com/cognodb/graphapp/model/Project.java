package com.cognodb.graphapp.model;

import java.util.List;

/**
 * Represents a project node in the graph.
 *
 * Graph node label: Project
 * Properties: id, name, description, difficulty, duration
 *
 * Relationships queried:
 *   (:Project)-[:REQUIRES]->(:Skill)
 *   (:Project)-[:BELONGS_TO]->(:Category)
 *   (:Project)-[:USES]->(:Technology)
 */
public record Project(
        String id,
        String name,
        String description,
        String difficulty,     // "Beginner", "Intermediate", "Advanced"
        String duration,       // e.g. "4 weeks"
        String categoryId,
        String categoryName,
        List<Skill> requiredSkills,
        List<String> technologies,
        int matchScore         // percentage match with querying person's skills
) {}
