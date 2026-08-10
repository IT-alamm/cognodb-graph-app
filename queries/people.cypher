// ============================================================
//  people.cypher
//  Person and skill-related queries
// ============================================================

// ─── Get all persons ────────────────────────────────────────
MATCH (p:Person)
OPTIONAL MATCH (p)-[:KNOWS]->(s:Skill)
RETURN p, collect(s) AS skills
ORDER BY p.name;


// ─── Get person by ID ───────────────────────────────────────
MATCH (p:Person {id: $personId})
OPTIONAL MATCH (p)-[:KNOWS]->(s:Skill)
RETURN p, collect(s) AS skills;


// ─── Get skills for a person (1-hop) ───────────────────────
MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)
RETURN s
ORDER BY s.name;


// ─── Find developers who know a specific skill ──────────────
MATCH (p:Person)-[:KNOWS]->(s:Skill {name: $skillName})
RETURN p.name, p.title, s.name;


// ─── Find skills shared between two developers ──────────────
MATCH (p1:Person {id: $personId1})-[:KNOWS]->(s:Skill)
      <-[:KNOWS]-(p2:Person {id: $personId2})
RETURN s.name AS sharedSkill;
