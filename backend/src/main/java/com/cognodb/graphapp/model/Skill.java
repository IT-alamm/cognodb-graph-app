package com.cognodb.graphapp.model;

/**
 * Represents a skill node in the graph.
 *
 * Graph node label: Skill
 * Properties: id, name, category, level
 */
public record Skill(
        String id,
        String name,
        String category,   // e.g. "Language", "Framework", "Tool", "Cloud"
        String color       // UI accent color per category
) {}
