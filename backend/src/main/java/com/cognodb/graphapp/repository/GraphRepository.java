package com.cognodb.graphapp.repository;

import com.cognodb.graphapp.model.*;
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.neo4j.driver.Value;
import org.neo4j.driver.types.Node;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Repository;

import java.util.*;
import java.util.stream.Collectors;

import static org.neo4j.driver.Values.parameters;

/**
 * Central repository for all CognoDB Cypher queries.
 *
 * All queries are PARAMETERIZED — no string concatenation is used.
 * This prevents injection attacks and enables query plan caching.
 *
 * CognoDB supports the openCypher query language over the Bolt protocol,
 * which is fully compatible with the Neo4j Java Driver used here.
 */
@Repository
public class GraphRepository {

    private static final Logger log = LoggerFactory.getLogger(GraphRepository.class);
    private final Driver driver;

    public GraphRepository(Driver driver) {
        this.driver = driver;
    }

    // ============================================================
    //  PERSON QUERIES
    // ============================================================

    /**
     * Retrieves all Person nodes with their known skills.
     *
     * Cypher:
     *   MATCH (p:Person)
     *   OPTIONAL MATCH (p)-[:KNOWS]->(s:Skill)
     *   RETURN p, collect(s) AS skills
     *   ORDER BY p.name
     */
    public List<Person> findAllPersons() {
        String cypher = """
                MATCH (p:Person)
                OPTIONAL MATCH (p)-[:KNOWS]->(s:Skill)
                RETURN p, collect(s) AS skills
                ORDER BY p.name
                """;

        log.debug("Executing findAllPersons: {}", cypher.strip());

        try (Session session = driver.session()) {
            return session.run(cypher).list(record -> {
                Node pNode = record.get("p").asNode();
                List<String> skillIds = record.get("skills").asList(
                        v -> v.asNode().get("id").asString()
                );
                return new Person(
                        pNode.get("id").asString(),
                        pNode.get("name").asString(),
                        pNode.get("title").asString("Developer"),
                        pNode.get("avatarColor").asString("#6366f1"),
                        skillIds
                );
            });
        }
    }

    /**
     * Finds a single Person by ID.
     *
     * @param personId parameterized — NOT concatenated into the query
     */
    public Optional<Person> findPersonById(String personId) {
        String cypher = """
                MATCH (p:Person {id: $personId})
                OPTIONAL MATCH (p)-[:KNOWS]->(s:Skill)
                RETURN p, collect(s) AS skills
                """;

        log.debug("Executing findPersonById with personId={}", personId);

        try (Session session = driver.session()) {
            return session.run(cypher, parameters("personId", personId))
                    .stream()
                    .findFirst()
                    .map(record -> {
                        Node pNode = record.get("p").asNode();
                        List<String> skillIds = record.get("skills").asList(
                                v -> v.asNode().get("id").asString()
                        );
                        return new Person(
                                pNode.get("id").asString(),
                                pNode.get("name").asString(),
                                pNode.get("title").asString("Developer"),
                                pNode.get("avatarColor").asString("#6366f1"),
                                skillIds
                        );
                    });
        }
    }

    // ============================================================
    //  SKILL QUERIES
    // ============================================================

    /**
     * Retrieves all skills known by a specific person.
     *
     * 1-hop traversal: (Person)-[:KNOWS]->(Skill)
     *
     * @param personId parameterized
     */
    public List<Skill> findSkillsByPersonId(String personId) {
        String cypher = """
                MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)
                RETURN s
                ORDER BY s.name
                """;

        log.debug("Executing findSkillsByPersonId with personId={}", personId);

        try (Session session = driver.session()) {
            return session.run(cypher, parameters("personId", personId))
                    .list(record -> mapSkill(record.get("s").asNode()));
        }
    }

    // ============================================================
    //  RECOMMENDATION QUERIES (Multi-hop traversal)
    // ============================================================

    /**
     * Core recommendation query — 2-hop traversal minimum.
     *
     * Finds projects that require skills the person already knows,
     * then traverses further to get the project's category (3-hop).
     *
     * Graph traversal path:
     *   (Person)-[:KNOWS]->(Skill)<-[:REQUIRES]-(Project)-[:BELONGS_TO]->(Category)
     *
     * Match score = (person's matching skills / total project required skills) * 100
     *
     * @param personId parameterized — safe against injection
     */
    public List<Map<String, Object>> findRecommendedProjectsForPerson(String personId) {
        String cypher = """
                // 3-hop traversal: Person → Skill ← Project → Category
                MATCH (p:Person {id: $personId})-[:KNOWS]->(matchedSkill:Skill)
                      <-[:REQUIRES]-(project:Project)
                      -[:BELONGS_TO]->(category:Category)
                
                // Gather all skills required by each project
                WITH p, project, category,
                     collect(DISTINCT matchedSkill) AS matchedSkills
                
                MATCH (project)-[:REQUIRES]->(allSkill:Skill)
                WITH p, project, category, matchedSkills,
                     collect(DISTINCT allSkill) AS allRequiredSkills
                
                // Optional: gather technologies used by the project
                OPTIONAL MATCH (project)-[:USES]->(tech:Technology)
                WITH p, project, category, matchedSkills, allRequiredSkills,
                     collect(DISTINCT tech.name) AS technologies
                
                // Calculate match percentage
                WITH p, project, category, matchedSkills, allRequiredSkills, technologies,
                     (toFloat(size(matchedSkills)) / toFloat(size(allRequiredSkills)) * 100) AS matchScore
                
                RETURN
                    project,
                    category,
                    matchedSkills,
                    allRequiredSkills,
                    technologies,
                    toInteger(matchScore) AS matchScore
                
                ORDER BY matchScore DESC
                """;

        log.debug("Executing findRecommendedProjectsForPerson with personId={}", personId);

        try (Session session = driver.session()) {
            return session.run(cypher, parameters("personId", personId))
                    .list(record -> {
                        Map<String, Object> row = new HashMap<>();
                        row.put("project", record.get("project").asNode());
                        row.put("category", record.get("category").asNode());
                        row.put("matchedSkills", record.get("matchedSkills").asList(v -> v.asNode()));
                        row.put("allRequiredSkills", record.get("allRequiredSkills").asList(v -> v.asNode()));
                        row.put("technologies", record.get("technologies").asList(Value::asString));
                        row.put("matchScore", record.get("matchScore").asInt());
                        return row;
                    });
        }
    }

    // ============================================================
    //  GRAPH EXPLORER QUERIES
    // ============================================================

    /**
     * Returns full graph data for a given person — all nodes and edges
     * reachable within 3 hops, for the visual Graph Explorer UI.
     *
     * @param personId parameterized
     */
    public Map<String, List<Map<String, Object>>> findGraphDataForPerson(String personId) {
        String cypher = """
                MATCH path = (p:Person {id: $personId})-[:KNOWS|WORKED_ON*1..3]->(n)
                UNWIND relationships(path) AS rel
                RETURN
                    startNode(rel) AS source,
                    endNode(rel)   AS target,
                    type(rel)      AS relType
                
                UNION
                
                MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)<-[:REQUIRES]-(proj:Project)
                RETURN
                    s   AS source,
                    proj AS target,
                    'REQUIRES' AS relType
                
                UNION
                
                MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)<-[:REQUIRES]-(proj:Project)
                      -[:BELONGS_TO]->(cat:Category)
                RETURN
                    proj AS source,
                    cat  AS target,
                    'BELONGS_TO' AS relType
                """;

        log.debug("Executing findGraphDataForPerson with personId={}", personId);

        try (Session session = driver.session()) {
            List<Map<String, Object>> edges = session.run(cypher, parameters("personId", personId))
                    .list(record -> {
                        Map<String, Object> edge = new HashMap<>();
                        edge.put("source", record.get("source").asNode());
                        edge.put("target", record.get("target").asNode());
                        edge.put("relType", record.get("relType").asString());
                        return edge;
                    });

            Map<String, List<Map<String, Object>>> result = new HashMap<>();
            result.put("edges", edges);
            return result;
        }
    }

    // ============================================================
    //  HELPER MAPPERS
    // ============================================================

    private Skill mapSkill(Node node) {
        return new Skill(
                node.get("id").asString(),
                node.get("name").asString(),
                node.get("category").asString("General"),
                node.get("color").asString("#6366f1")
        );
    }
}
