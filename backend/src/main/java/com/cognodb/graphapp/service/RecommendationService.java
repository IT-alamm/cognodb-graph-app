package com.cognodb.graphapp.service;

import com.cognodb.graphapp.exception.ResourceNotFoundException;
import com.cognodb.graphapp.model.*;
import com.cognodb.graphapp.repository.GraphRepository;
import org.neo4j.driver.types.Node;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    private final GraphRepository graphRepository;
    private final PersonService personService;

    // The main recommendation Cypher query — returned to frontend for transparency
    private static final String RECOMMENDATION_QUERY = """
            MATCH (p:Person {id: $personId})-[:KNOWS]->(matchedSkill:Skill)
                  <-[:REQUIRES]-(project:Project)
                  -[:BELONGS_TO]->(category:Category)
            WITH p, project, category, collect(DISTINCT matchedSkill) AS matchedSkills
            MATCH (project)-[:REQUIRES]->(allSkill:Skill)
            WITH p, project, category, matchedSkills, collect(DISTINCT allSkill) AS allRequiredSkills
            OPTIONAL MATCH (project)-[:USES]->(tech:Technology)
            WITH p, project, category, matchedSkills, allRequiredSkills, collect(DISTINCT tech.name) AS technologies
            RETURN project, category, matchedSkills, allRequiredSkills, technologies,
                   toInteger(toFloat(size(matchedSkills)) / toFloat(size(allRequiredSkills)) * 100) AS matchScore
            ORDER BY matchScore DESC
            """;

    public RecommendationService(GraphRepository graphRepository, PersonService personService) {
        this.graphRepository = graphRepository;
        this.personService = personService;
    }

    /**
     * Full recommendation pipeline:
     * 1. Verify person exists
     * 2. Get their known skills (1-hop)
     * 3. Find recommended projects via 3-hop graph traversal
     * 4. Return structured result with match scores
     */
    public RecommendationResult getRecommendationsForPerson(String personId) {
        Person person = personService.getPersonById(personId);
        List<Skill> knownSkills = graphRepository.findSkillsByPersonId(personId);
        List<Map<String, Object>> rawResults = graphRepository.findRecommendedProjectsForPerson(personId);

        List<Project> projects = rawResults.stream()
                .map(this::mapToProject)
                .collect(Collectors.toList());

        return new RecommendationResult(person, knownSkills, projects, RECOMMENDATION_QUERY.strip());
    }

    /**
     * Builds the visual graph data for the Graph Explorer page.
     */
    public GraphData getGraphDataForPerson(String personId) {
        personService.getPersonById(personId); // validate exists

        Map<String, List<Map<String, Object>>> rawData =
                graphRepository.findGraphDataForPerson(personId);

        List<GraphData.GraphNode> nodes = new ArrayList<>();
        List<GraphData.GraphEdge> edges = new ArrayList<>();
        Set<String> seenNodeIds = new HashSet<>();

        List<Map<String, Object>> rawEdges = rawData.getOrDefault("edges", List.of());
        for (Map<String, Object> rawEdge : rawEdges) {
            Node source = (Node) rawEdge.get("source");
            Node target = (Node) rawEdge.get("target");
            String relType = (String) rawEdge.get("relType");

            addNodeIfNew(nodes, seenNodeIds, source);
            addNodeIfNew(nodes, seenNodeIds, target);

            String edgeId = source.get("id").asString() + "_" + relType + "_" + target.get("id").asString();
            edges.add(new GraphData.GraphEdge(edgeId,
                    source.get("id").asString(),
                    target.get("id").asString(),
                    relType));
        }

        return new GraphData(nodes, edges);
    }

    // ============================================================
    //  PRIVATE HELPERS
    // ============================================================

    private Project mapToProject(Map<String, Object> raw) {
        Node projectNode = (Node) raw.get("project");
        Node categoryNode = (Node) raw.get("category");

        @SuppressWarnings("unchecked")
        List<Node> matchedSkillNodes = (List<Node>) raw.get("matchedSkills");
        @SuppressWarnings("unchecked")
        List<Node> allSkillNodes = (List<Node>) raw.get("allRequiredSkills");
        @SuppressWarnings("unchecked")
        List<String> technologies = (List<String>) raw.get("technologies");
        int matchScore = (int) raw.get("matchScore");

        List<Skill> requiredSkills = allSkillNodes.stream()
                .map(n -> new Skill(
                        n.get("id").asString(),
                        n.get("name").asString(),
                        n.get("category").asString("General"),
                        n.get("color").asString("#6366f1")))
                .collect(Collectors.toList());

        return new Project(
                projectNode.get("id").asString(),
                projectNode.get("name").asString(),
                projectNode.get("description").asString(""),
                projectNode.get("difficulty").asString("Intermediate"),
                projectNode.get("duration").asString(""),
                categoryNode.get("id").asString(),
                categoryNode.get("name").asString(),
                requiredSkills,
                technologies,
                matchScore
        );
    }

    private void addNodeIfNew(List<GraphData.GraphNode> nodes, Set<String> seen, Node neo4jNode) {
        String id = neo4jNode.get("id").asString();
        if (seen.contains(id)) return;
        seen.add(id);

        String label = neo4jNode.get("name").asString("");
        String type = neo4jNode.labels().iterator().next(); // first label

        Map<String, Object> props = new HashMap<>();
        neo4jNode.keys().forEach(key -> props.put(key, neo4jNode.get(key).asObject()));

        nodes.add(new GraphData.GraphNode(id, label, type, props));
    }
}
