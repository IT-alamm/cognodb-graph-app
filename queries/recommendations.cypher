// ============================================================
//  recommendations.cypher
//  Core multi-hop traversal query for project recommendations
//  Used in: GraphRepository.findRecommendedProjectsForPerson()
// ============================================================

// ─── Main Recommendation Query (3-hop traversal) ────────────
//
//  Hop 1: Person → [:KNOWS] → Skill
//  Hop 2: Skill  ← [:REQUIRES] ← Project
//  Hop 3: Project → [:BELONGS_TO] → Category
//
//  This is the "killer feature" of a graph database:
//  expressing relationship traversal naturally without JOINs.

MATCH (p:Person {id: $personId})-[:KNOWS]->(matchedSkill:Skill)
      <-[:REQUIRES]-(project:Project)
      -[:BELONGS_TO]->(category:Category)

// Collect all skills this person matched on this project
WITH p, project, category,
     collect(DISTINCT matchedSkill) AS matchedSkills

// Now find ALL skills required by the project (not just matched ones)
MATCH (project)-[:REQUIRES]->(allSkill:Skill)
WITH p, project, category, matchedSkills,
     collect(DISTINCT allSkill) AS allRequiredSkills

// Also grab optional technologies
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

ORDER BY matchScore DESC;


// ─── Alternative: Simple 2-hop (minimum required) ───────────
//
// This satisfies the "minimum 2-hop" requirement.

MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)
      <-[:REQUIRES]-(project:Project)
RETURN project, collect(s) AS matchedSkills
ORDER BY size(matchedSkills) DESC;


// ─── Why NOT SQL? ───────────────────────────────────────────
//
// Equivalent SQL (much more complex):
//
// SELECT p.*, COUNT(us.skill_id) AS match_count,
//        COUNT(ps.skill_id) AS total_required
// FROM projects p
// JOIN project_skills ps ON p.id = ps.project_id
// JOIN user_skills us
//   ON ps.skill_id = us.skill_id
//   AND us.user_id = :userId
// JOIN project_categories pc ON p.id = pc.project_id
// JOIN categories c ON pc.category_id = c.id
// GROUP BY p.id, c.id
// ORDER BY match_count DESC;
//
// Graph Cypher is shorter, more readable, and naturally
// handles variable-depth traversals that SQL cannot.
