package com.cognodb.graphapp.model;

import java.util.List;

/**
 * Wraps the complete recommendation response for a person:
 *   - The person's profile
 *   - Their known skills
 *   - Recommended projects (ordered by match score)
 *   - The Cypher query used (for transparency / educational purposes)
 */
public record RecommendationResult(
        Person person,
        List<Skill> knownSkills,
        List<Project> recommendedProjects,
        String cypherQuery
) {}
