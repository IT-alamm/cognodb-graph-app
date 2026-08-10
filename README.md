# 🔗 DevGraph — Developer Skill & Project Recommendation System

> A graph-database-powered web application that connects developers to projects via their skills using multi-hop relationship traversal on **CognoDB**.

[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-6DB33F?logo=spring)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org)
[![CognoDB](https://img.shields.io/badge/Database-CognoDB-8B5CF6)](https://cognodb.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## 📋 Overview

DevGraph allows developers to select their profile and instantly see which projects match their skillset — powered by a live graph database traversal. The application demonstrates how graph databases make relationship-heavy queries natural and efficient.

**Core user journey:**
1. Select a developer profile
2. The app queries CognoDB using a 3-hop Cypher traversal
3. Matched projects are returned with a skill match percentage
4. Explore the underlying graph structure visually

---

## ✨ Features

- 🔍 **Graph-powered recommendations** — 3-hop traversal across Person, Skill, Project, Category
- 📊 **Match score** — calculates % of project skills the developer already knows
- 🕸️ **Interactive Graph Explorer** — force-directed canvas visualization of the graph
- 💡 **Cypher query viewer** — shows users the exact query executed on CognoDB
- 🆚 **SQL vs Graph comparison** — built into the UI for educational context
- ⚡ **Loading / Empty / Error states** — complete UX handling
- 🔐 **Secure config** — all credentials via environment variables, never hardcoded

---

## 🛠️ Technology Stack

| Layer          | Technology                      |
|----------------|---------------------------------|
| Frontend       | React 18 + Vite                 |
| Styling        | Tailwind CSS                    |
| HTTP Client    | Axios                           |
| Routing        | React Router v6                 |
| Backend        | Spring Boot 3.2 (Java 17)       |
| Graph Database | CognoDB                         |
| Query Language | openCypher                      |
| DB Protocol    | Bolt                            |
| DB Driver      | Neo4j Java Driver 5.18          |
| API Style      | REST                            |
| Version Control| Git + GitHub                    |

---

## 🤔 Why a Graph Database?

This application models a fundamentally **relationship-heavy domain**: developers know skills, projects require skills, and projects belong to categories.

### The Problem with Relational Databases

To answer "which projects match this developer's skills?" in SQL, you'd need:

```sql
SELECT p.*, COUNT(us.skill_id) AS match_count
FROM projects p
JOIN project_skills ps ON p.id = ps.project_id
JOIN user_skills us
  ON ps.skill_id = us.skill_id
  AND us.user_id = :userId
JOIN categories c ON p.category_id = c.id
GROUP BY p.id
ORDER BY match_count DESC;
```

3 JOINs, subqueries, and this only does 2 hops. Adding another layer (e.g. technologies used by projects) means yet another JOIN.

### The Graph Solution

In Cypher (CognoDB's query language):

```cypher
MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)
      <-[:REQUIRES]-(project:Project)
      -[:BELONGS_TO]->(category:Category)
RETURN project, category, count(s) AS matchScore
ORDER BY matchScore DESC
```

This is **3 hops** in a single, readable query. The graph structure makes the query mirror the domain naturally.

### Summary

| Aspect         | Relational (SQL)           | Graph (CognoDB / Cypher)     |
|----------------|----------------------------|------------------------------|
| Relationships  | Represented as JOIN tables  | First-class citizens (edges) |
| Multi-hop query| Deeply nested JOINs         | Natural path traversal        |
| Schema changes | Column/table migrations     | Add new node/edge types easily|
| Query readability| Low for complex traversals| High — mirrors the domain    |

---

## 🗺️ Graph Data Model

```
(Person)-[:KNOWS]->(Skill)<-[:REQUIRES]-(Project)
(Project)-[:BELONGS_TO]->(Category)
(Project)-[:USES]->(Technology)
(Person)-[:WORKED_ON]->(Project)
```

### Node Types

| Node         | Properties                              |
|--------------|-----------------------------------------|
| `Person`     | id, name, title, avatarColor            |
| `Skill`      | id, name, category, color               |
| `Project`    | id, name, description, difficulty, duration |
| `Category`   | id, name, icon, color                   |
| `Technology` | id, name                                |

### Relationship Types

| Relationship  | From       | To           | Meaning                         |
|---------------|------------|--------------|---------------------------------|
| `KNOWS`       | Person     | Skill        | Developer has this skill        |
| `REQUIRES`    | Project    | Skill        | Project needs this skill        |
| `BELONGS_TO`  | Project    | Category     | Project is in this category     |
| `USES`        | Project    | Technology   | Project uses this technology    |
| `WORKED_ON`   | Person     | Project      | Developer has worked on this    |

---

## 🏗️ Architecture

```
          React Frontend (Vite)
          /src/pages/*.jsx
               │
          Axios HTTP Client
               │
               ▼
      Spring Boot REST API
      /api/persons
      /api/recommendations/{id}
      /api/graph/{id}
               │
      Neo4j Java Driver (Bolt)
               │
               ▼
           CognoDB
      (openCypher over Bolt)
```

### Backend Package Structure

```
com.cognodb.graphapp
├── config/
│   └── CognoDBConfig.java       ← Driver bean + CORS
├── controller/
│   ├── PersonController.java    ← GET /api/persons
│   ├── RecommendationController ← GET /api/recommendations/{id}
│   └── GraphController.java     ← GET /api/graph/{id}
├── service/
│   ├── PersonService.java
│   └── RecommendationService.java
├── repository/
│   └── GraphRepository.java     ← All Cypher queries (parameterized)
├── model/
│   ├── Person.java
│   ├── Skill.java
│   ├── Project.java
│   ├── Category.java
│   ├── RecommendationResult.java
│   └── GraphData.java
└── exception/
    ├── ResourceNotFoundException.java
    └── GlobalExceptionHandler.java
```

---

## 🗄️ Database Setup (CognoDB)

### 1. Create a CognoDB Account

1. Go to [cognodb.com](https://cognodb.com) and sign up
2. Create a new graph database instance
3. Note your connection details:
   - **URI**: `bolt+s://your-instance.databases.cognodb.cloud`
   - **Username**: `cognodb`
   - **Password**: (set during instance creation)

### 2. Run Seed Data

Open the CognoDB web console and execute the Cypher script:

```bash
# Contents of scripts/seed.cypher
```

Or run it section by section:
1. First run all `CREATE` blocks (nodes)
2. Then run all `MATCH + CREATE` blocks (relationships)

The seed script creates:
- **5 developer profiles** (Rahul, Priya, Amit, Sneha, Rohan)
- **12 skills** across 5 categories
- **8 projects** with descriptions and difficulty
- **4 categories** (Web, Data, DevOps, Mobile)
- **5 technologies**
- **All relationships** between them

---

## 🔑 Environment Variables

**Backend** — set as OS environment variables or in a `.env` file (never commit `.env`):

```bash
COGNODB_URI=bolt+s://your-instance.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=your_password_here
```

**Frontend** — create `frontend/.env`:

```bash
# Empty = use Vite dev proxy (recommended for local dev)
VITE_API_BASE_URL=

# For production, set to your deployed backend URL:
# VITE_API_BASE_URL=https://your-backend.onrender.com
```

See `.env.example` files in `backend/` and `frontend/`.

---

## 🔍 Key Cypher Queries

### Recommendation Query (3-hop traversal)

```cypher
MATCH (p:Person {id: $personId})-[:KNOWS]->(matchedSkill:Skill)
      <-[:REQUIRES]-(project:Project)
      -[:BELONGS_TO]->(category:Category)
WITH p, project, category, collect(DISTINCT matchedSkill) AS matched
MATCH (project)-[:REQUIRES]->(allSkill:Skill)
WITH p, project, category, matched, collect(DISTINCT allSkill) AS required
OPTIONAL MATCH (project)-[:USES]->(tech:Technology)
WITH p, project, category, matched, required, collect(DISTINCT tech.name) AS techs
RETURN project, category, matched, required, techs,
       toInteger(toFloat(size(matched)) / toFloat(size(required)) * 100) AS matchScore
ORDER BY matchScore DESC
```

### Skills for a Person (1-hop)

```cypher
MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)
RETURN s ORDER BY s.name
```

All queries use **`$parameterName`** syntax — no string concatenation.

---

## 🚀 Running Locally

### Prerequisites

- Java 17+
- Node.js 18+
- Maven 3.8+
- A CognoDB account with seed data loaded

### Backend

```bash
cd backend

# Set environment variables (Windows PowerShell)
$env:COGNODB_URI      = "bolt+s://your-instance.databases.cognodb.cloud"
$env:COGNODB_USERNAME = "cognodb"
$env:COGNODB_PASSWORD = "your_password"

# Run
mvn spring-boot:run
# API available at http://localhost:8080
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:5173
```

---

## 📡 API Endpoints

| Method | Endpoint                          | Description                              |
|--------|-----------------------------------|------------------------------------------|
| GET    | `/api/persons`                    | All developer profiles                   |
| GET    | `/api/persons/{id}`               | Single developer                         |
| GET    | `/api/persons/{id}/skills`        | Developer's known skills (1-hop query)   |
| GET    | `/api/recommendations/{personId}` | Recommended projects (3-hop traversal)   |
| GET    | `/api/graph/{personId}`           | Graph nodes + edges for visualization    |

---

## 📸 Screenshots

> *(Add screenshots to `screenshots/` directory after running the app)*

| Home Page | Recommendations | Graph Explorer |
|-----------|----------------|---------------|
| `screenshots/home.png` | `screenshots/results.png` | `screenshots/graph.png` |

---

## 🌐 Hosted Demo

- **Live App**: [https://devgraph.vercel.app](https://devgraph.vercel.app) *(add your URL)*
- **API**: [https://devgraph-api.onrender.com](https://devgraph-api.onrender.com) *(add your URL)*

---

## 🎬 Video Demo

> *(Add your Loom / YouTube link here)*

---

## 📂 Repository Structure

```
cognodb-graph-app/
├── backend/                 ← Spring Boot API
│   ├── src/main/java/com/cognodb/graphapp/
│   ├── src/main/resources/
│   └── pom.xml
├── frontend/                ← React + Vite + Tailwind
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── pages/
│   └── package.json
├── scripts/
│   └── seed.cypher          ← CognoDB seed data
├── queries/
│   ├── recommendations.cypher
│   ├── people.cypher
│   └── graph-explore.cypher
├── docs/
│   └── graph-model.md
├── screenshots/
├── .gitignore
└── README.md
```

---

## 📜 License

MIT © 2024
