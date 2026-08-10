package com.cognodb.graphapp.model;

import java.util.List;

/**
 * Represents a developer/person node in the graph.
 *
 * Graph node label: Person
 * Properties: id, name, title, avatarColor
 */
public record Person(
        String id,
        String name,
        String title,
        String avatarColor,
        List<String> skillIds   // populated for display convenience
) {}
