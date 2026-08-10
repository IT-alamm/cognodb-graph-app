// ============================================================
//  graph-explore.cypher
//  Full graph exploration queries for the visual Graph Explorer
// ============================================================

// ─── All nodes and relationships reachable from a person ────
//  Up to 3 hops — powers the GraphExplorerPage canvas
MATCH path = (p:Person {id: $personId})-[:KNOWS|WORKED_ON*1..3]->(n)
UNWIND relationships(path) AS rel
RETURN
    startNode(rel) AS source,
    endNode(rel)   AS target,
    type(rel)      AS relType

UNION

MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)<-[:REQUIRES]-(proj:Project)
RETURN
    s    AS source,
    proj AS target,
    'REQUIRES' AS relType

UNION

MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)<-[:REQUIRES]-(proj:Project)
      -[:BELONGS_TO]->(cat:Category)
RETURN
    proj AS source,
    cat  AS target,
    'BELONGS_TO' AS relType;


// ─── Count nodes by label ────────────────────────────────────
MATCH (n)
RETURN labels(n) AS label, count(n) AS count;


// ─── Verify graph integrity ──────────────────────────────────
// Every project should belong to a category
MATCH (p:Project)
WHERE NOT (p)-[:BELONGS_TO]->(:Category)
RETURN p.name AS projectWithoutCategory;

// Every project should have at least 1 required skill
MATCH (p:Project)
WHERE NOT (p)-[:REQUIRES]->(:Skill)
RETURN p.name AS projectWithoutSkills;
