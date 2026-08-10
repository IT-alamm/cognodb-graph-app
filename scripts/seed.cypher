// ============================================================
//  CognoDB Seed Data
//  Developer Skill & Project Recommendation System
//
//  Run this script against your CognoDB instance using the
//  CognoDB web console or any Bolt-compatible Cypher client.
//
//  Execute all CREATE statements first, then the MATCH+CREATE
//  relationship statements below.
// ============================================================


// ─── 1. Create Person Nodes ─────────────────────────────────
CREATE
  (:Person {
    id: "p1",
    name: "Rahul Sharma",
    title: "Full Stack Developer",
    avatarColor: "#6366f1"
  }),
  (:Person {
    id: "p2",
    name: "Priya Patel",
    title: "Data Engineer",
    avatarColor: "#a855f7"
  }),
  (:Person {
    id: "p3",
    name: "Amit Verma",
    title: "Backend Developer",
    avatarColor: "#06b6d4"
  }),
  (:Person {
    id: "p4",
    name: "Sneha Gupta",
    title: "DevOps Engineer",
    avatarColor: "#10b981"
  }),
  (:Person {
    id: "p5",
    name: "Rohan Mehta",
    title: "Mobile Developer",
    avatarColor: "#f59e0b"
  });


// ─── 2. Create Skill Nodes ──────────────────────────────────
CREATE
  (:Skill { id: "s1",  name: "Java",        category: "Language",  color: "#f59e0b" }),
  (:Skill { id: "s2",  name: "React",        category: "Framework", color: "#06b6d4" }),
  (:Skill { id: "s3",  name: "Python",       category: "Language",  color: "#3b82f6" }),
  (:Skill { id: "s4",  name: "Spring Boot",  category: "Framework", color: "#6b7280" }),
  (:Skill { id: "s5",  name: "Docker",       category: "Tool",      color: "#1d4ed8" }),
  (:Skill { id: "s6",  name: "Kubernetes",   category: "Tool",      color: "#1e40af" }),
  (:Skill { id: "s7",  name: "PostgreSQL",   category: "Database",  color: "#0369a1" }),
  (:Skill { id: "s8",  name: "AWS",          category: "Cloud",     color: "#d97706" }),
  (:Skill { id: "s9",  name: "React Native", category: "Framework", color: "#0ea5e9" }),
  (:Skill { id: "s10", name: "Kafka",        category: "Tool",      color: "#dc2626" }),
  (:Skill { id: "s11", name: "TypeScript",   category: "Language",  color: "#2563eb" }),
  (:Skill { id: "s12", name: "GraphQL",      category: "Framework", color: "#a855f7" });


// ─── 3. Create Category Nodes ───────────────────────────────
CREATE
  (:Category { id: "c1", name: "Web Development",  icon: "🌐", color: "#6366f1" }),
  (:Category { id: "c2", name: "Data Engineering", icon: "📊", color: "#a855f7" }),
  (:Category { id: "c3", name: "DevOps",           icon: "⚙️",  color: "#06b6d4" }),
  (:Category { id: "c4", name: "Mobile",           icon: "📱", color: "#10b981" });


// ─── 4. Create Technology Nodes ─────────────────────────────
CREATE
  (:Technology { id: "t1", name: "GitHub Actions" }),
  (:Technology { id: "t2", name: "Terraform"      }),
  (:Technology { id: "t3", name: "Apache Spark"   }),
  (:Technology { id: "t4", name: "Redis"          }),
  (:Technology { id: "t5", name: "Nginx"          });


// ─── 5. Create Project Nodes ────────────────────────────────
CREATE
  (:Project {
    id: "pr1",
    name: "Employee Management System",
    description: "A full-featured HR management portal with role-based access, leave tracking, and payroll integration.",
    difficulty: "Intermediate",
    duration: "6 weeks"
  }),
  (:Project {
    id: "pr2",
    name: "Real-Time Analytics Dashboard",
    description: "Stream processing pipeline with live dashboards. Handles millions of events per hour.",
    difficulty: "Advanced",
    duration: "8 weeks"
  }),
  (:Project {
    id: "pr3",
    name: "E-Commerce Platform",
    description: "Scalable online store with product catalog, cart, payment gateway integration, and admin panel.",
    difficulty: "Intermediate",
    duration: "10 weeks"
  }),
  (:Project {
    id: "pr4",
    name: "CI/CD Pipeline Automation",
    description: "End-to-end DevOps pipeline with automated testing, containerization, and Kubernetes deployment.",
    difficulty: "Advanced",
    duration: "4 weeks"
  }),
  (:Project {
    id: "pr5",
    name: "Food Delivery App",
    description: "Cross-platform mobile app for food ordering with real-time tracking and push notifications.",
    difficulty: "Intermediate",
    duration: "8 weeks"
  }),
  (:Project {
    id: "pr6",
    name: "API Gateway Service",
    description: "Microservices API gateway with rate limiting, auth middleware, and load balancing.",
    difficulty: "Advanced",
    duration: "5 weeks"
  }),
  (:Project {
    id: "pr7",
    name: "Data Lake Platform",
    description: "Cloud-native data lake with ingestion, storage, and query layers using open formats.",
    difficulty: "Advanced",
    duration: "12 weeks"
  }),
  (:Project {
    id: "pr8",
    name: "Portfolio Website Builder",
    description: "No-code builder for developer portfolios with themes, custom domains, and analytics.",
    difficulty: "Beginner",
    duration: "3 weeks"
  });


// ============================================================
//  Relationship Creation
//  Run AFTER all CREATE statements above.
// ============================================================

// ─── Person KNOWS Skill ─────────────────────────────────────

// Rahul — Full Stack
MATCH (p:Person {id:"p1"}), (s:Skill {id:"s1"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p1"}), (s:Skill {id:"s2"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p1"}), (s:Skill {id:"s4"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p1"}), (s:Skill {id:"s7"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p1"}), (s:Skill {id:"s11"}) CREATE (p)-[:KNOWS]->(s);

// Priya — Data Engineer
MATCH (p:Person {id:"p2"}), (s:Skill {id:"s3"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p2"}), (s:Skill {id:"s10"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p2"}), (s:Skill {id:"s7"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p2"}), (s:Skill {id:"s8"}) CREATE (p)-[:KNOWS]->(s);

// Amit — Backend
MATCH (p:Person {id:"p3"}), (s:Skill {id:"s1"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p3"}), (s:Skill {id:"s4"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p3"}), (s:Skill {id:"s12"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p3"}), (s:Skill {id:"s7"}) CREATE (p)-[:KNOWS]->(s);

// Sneha — DevOps
MATCH (p:Person {id:"p4"}), (s:Skill {id:"s5"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p4"}), (s:Skill {id:"s6"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p4"}), (s:Skill {id:"s8"}) CREATE (p)-[:KNOWS]->(s);

// Rohan — Mobile
MATCH (p:Person {id:"p5"}), (s:Skill {id:"s9"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p5"}), (s:Skill {id:"s2"}) CREATE (p)-[:KNOWS]->(s);
MATCH (p:Person {id:"p5"}), (s:Skill {id:"s11"}) CREATE (p)-[:KNOWS]->(s);


// ─── Project REQUIRES Skill ─────────────────────────────────

// Employee Management System
MATCH (pr:Project {id:"pr1"}), (s:Skill {id:"s1"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr1"}), (s:Skill {id:"s2"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr1"}), (s:Skill {id:"s4"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr1"}), (s:Skill {id:"s7"})  CREATE (pr)-[:REQUIRES]->(s);

// Real-Time Analytics Dashboard
MATCH (pr:Project {id:"pr2"}), (s:Skill {id:"s3"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr2"}), (s:Skill {id:"s10"}) CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr2"}), (s:Skill {id:"s7"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr2"}), (s:Skill {id:"s8"})  CREATE (pr)-[:REQUIRES]->(s);

// E-Commerce Platform
MATCH (pr:Project {id:"pr3"}), (s:Skill {id:"s2"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr3"}), (s:Skill {id:"s1"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr3"}), (s:Skill {id:"s4"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr3"}), (s:Skill {id:"s11"}) CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr3"}), (s:Skill {id:"s7"})  CREATE (pr)-[:REQUIRES]->(s);

// CI/CD Pipeline Automation
MATCH (pr:Project {id:"pr4"}), (s:Skill {id:"s5"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr4"}), (s:Skill {id:"s6"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr4"}), (s:Skill {id:"s8"})  CREATE (pr)-[:REQUIRES]->(s);

// Food Delivery App
MATCH (pr:Project {id:"pr5"}), (s:Skill {id:"s9"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr5"}), (s:Skill {id:"s2"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr5"}), (s:Skill {id:"s11"}) CREATE (pr)-[:REQUIRES]->(s);

// API Gateway Service
MATCH (pr:Project {id:"pr6"}), (s:Skill {id:"s1"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr6"}), (s:Skill {id:"s4"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr6"}), (s:Skill {id:"s12"}) CREATE (pr)-[:REQUIRES]->(s);

// Data Lake Platform
MATCH (pr:Project {id:"pr7"}), (s:Skill {id:"s3"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr7"}), (s:Skill {id:"s8"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr7"}), (s:Skill {id:"s10"}) CREATE (pr)-[:REQUIRES]->(s);

// Portfolio Website Builder
MATCH (pr:Project {id:"pr8"}), (s:Skill {id:"s2"})  CREATE (pr)-[:REQUIRES]->(s);
MATCH (pr:Project {id:"pr8"}), (s:Skill {id:"s11"}) CREATE (pr)-[:REQUIRES]->(s);


// ─── Project BELONGS_TO Category ────────────────────────────

MATCH (pr:Project {id:"pr1"}), (c:Category {id:"c1"}) CREATE (pr)-[:BELONGS_TO]->(c);
MATCH (pr:Project {id:"pr2"}), (c:Category {id:"c2"}) CREATE (pr)-[:BELONGS_TO]->(c);
MATCH (pr:Project {id:"pr3"}), (c:Category {id:"c1"}) CREATE (pr)-[:BELONGS_TO]->(c);
MATCH (pr:Project {id:"pr4"}), (c:Category {id:"c3"}) CREATE (pr)-[:BELONGS_TO]->(c);
MATCH (pr:Project {id:"pr5"}), (c:Category {id:"c4"}) CREATE (pr)-[:BELONGS_TO]->(c);
MATCH (pr:Project {id:"pr6"}), (c:Category {id:"c1"}) CREATE (pr)-[:BELONGS_TO]->(c);
MATCH (pr:Project {id:"pr7"}), (c:Category {id:"c2"}) CREATE (pr)-[:BELONGS_TO]->(c);
MATCH (pr:Project {id:"pr8"}), (c:Category {id:"c1"}) CREATE (pr)-[:BELONGS_TO]->(c);


// ─── Project USES Technology ────────────────────────────────

MATCH (pr:Project {id:"pr4"}), (t:Technology {id:"t1"}) CREATE (pr)-[:USES]->(t);
MATCH (pr:Project {id:"pr4"}), (t:Technology {id:"t2"}) CREATE (pr)-[:USES]->(t);
MATCH (pr:Project {id:"pr2"}), (t:Technology {id:"t3"}) CREATE (pr)-[:USES]->(t);
MATCH (pr:Project {id:"pr6"}), (t:Technology {id:"t4"}) CREATE (pr)-[:USES]->(t);
MATCH (pr:Project {id:"pr6"}), (t:Technology {id:"t5"}) CREATE (pr)-[:USES]->(t);


// ─── Person WORKED_ON Project ───────────────────────────────

MATCH (p:Person {id:"p1"}), (pr:Project {id:"pr1"}) CREATE (p)-[:WORKED_ON]->(pr);
MATCH (p:Person {id:"p1"}), (pr:Project {id:"pr8"}) CREATE (p)-[:WORKED_ON]->(pr);
MATCH (p:Person {id:"p2"}), (pr:Project {id:"pr2"}) CREATE (p)-[:WORKED_ON]->(pr);
MATCH (p:Person {id:"p4"}), (pr:Project {id:"pr4"}) CREATE (p)-[:WORKED_ON]->(pr);
