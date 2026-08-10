package com.cognodb.graphapp.model;

/**
 * Represents a category node in the graph.
 *
 * Graph node label: Category
 * Examples: "Web Development", "Data Engineering", "DevOps", "Mobile"
 */
public record Category(
        String id,
        String name,
        String icon,   // emoji or icon key for frontend
        String color
) {}
