# Graph Data Model

## Node Labels and Properties

### Person
Represents a developer in the system.

| Property      | Type   | Example              |
|---------------|--------|----------------------|
| id            | String | "p1"                 |
| name          | String | "Rahul Sharma"       |
| title         | String | "Full Stack Developer"|
| avatarColor   | String | "#6366f1"            |

### Skill
A technical skill a developer can know or a project can require.

| Property  | Type   | Example     |
|-----------|--------|-------------|
| id        | String | "s1"        |
| name      | String | "Java"      |
| category  | String | "Language"  |
| color     | String | "#f59e0b"   |

Categories: Language, Framework, Tool, Cloud, Database

### Project
A software project with defined skill requirements.

| Property    | Type   | Example                        |
|-------------|--------|--------------------------------|
| id          | String | "pr1"                          |
| name        | String | "Employee Management System"   |
| description | String | "Full-featured HR portal…"     |
| difficulty  | String | "Intermediate"                 |
| duration    | String | "6 weeks"                      |

### Category
Groups projects by domain area.

| Property | Type   | Example           |
|----------|--------|-------------------|
| id       | String | "c1"              |
| name     | String | "Web Development" |
| icon     | String | "🌐"              |
| color    | String | "#6366f1"         |

### Technology
Specific tools/platforms used by a project.

| Property | Type   | Example           |
|----------|--------|-------------------|
| id       | String | "t1"              |
| name     | String | "GitHub Actions"  |

---

## Relationship Types

```
(Person)-[:KNOWS]->(Skill)
(Project)-[:REQUIRES]->(Skill)
(Project)-[:BELONGS_TO]->(Category)
(Project)-[:USES]->(Technology)
(Person)-[:WORKED_ON]->(Project)
```

---

## Multi-Hop Traversal Example

```
Rahul (Person)
    └── [:KNOWS] ──► Java (Skill)
                         ◄── [:REQUIRES] ── Employee Management System (Project)
                                                 └── [:BELONGS_TO] ──► Web Development (Category)
```

This 3-hop path is traversed in a single Cypher query.
