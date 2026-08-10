import { useState, useEffect, useCallback } from 'react'
import { fetchPersons, fetchRecommendations } from '../api/apiClient'
import RecommendationCard from '../components/RecommendationCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorBanner from '../components/ErrorBanner'
import EmptyState from '../components/EmptyState'
import SkillBadge from '../components/SkillBadge'

// ─────────────────────────────────────────────────────────────────────────────
//  Cypher query display (educational transparency)
// ─────────────────────────────────────────────────────────────────────────────
const QUERY_PREVIEW = `// 3-hop graph traversal on CognoDB
MATCH (p:Person {id: $personId})-[:KNOWS]->(s:Skill)
      <-[:REQUIRES]-(project:Project)
      -[:BELONGS_TO]->(category:Category)
WITH p, project, category, collect(DISTINCT s) AS matched
MATCH (project)-[:REQUIRES]->(allSkill:Skill)
WITH p, project, category, matched,
     collect(DISTINCT allSkill) AS required
RETURN project, category, matched, required,
  toInteger(
    toFloat(size(matched)) / toFloat(size(required)) * 100
  ) AS matchScore
ORDER BY matchScore DESC`

// ─────────────────────────────────────────────────────────────────────────────
//  HomePage
// ─────────────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [persons,          setPersons]          = useState([])
  const [selectedPersonId, setSelectedPersonId] = useState('')
  const [result,           setResult]           = useState(null)
  const [loadingPersons,   setLoadingPersons]   = useState(true)
  const [loadingRecs,      setLoadingRecs]      = useState(false)
  const [personError,      setPersonError]      = useState(null)
  const [recError,         setRecError]         = useState(null)
  const [showQuery,        setShowQuery]        = useState(false)

  // Load developer list on mount
  const loadPersons = useCallback(async () => {
    try {
      setLoadingPersons(true)
      setPersonError(null)
      const data = await fetchPersons()
      setPersons(data)
    } catch (err) {
      setPersonError(err.message)
    } finally {
      setLoadingPersons(false)
    }
  }, [])

  useEffect(() => { loadPersons() }, [loadPersons])

  // Fetch recommendations
  const handleFind = async () => {
    if (!selectedPersonId) return
    try {
      setLoadingRecs(true)
      setRecError(null)
      setResult(null)
      const data = await fetchRecommendations(selectedPersonId)
      setResult(data)
    } catch (err) {
      setRecError(err.message)
    } finally {
      setLoadingRecs(false)
    }
  }

  const selectedPerson = persons.find(p => p.id === selectedPersonId)
  const knownSkillIds  = result?.knownSkills?.map(s => s.id) || []

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">

      {/* ── Hero Section ─────────────────────────────────────────── */}
      <section className="text-center mb-16 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full
                        bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm font-medium mb-6">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
          Graph-Powered Recommendations
        </div>

        <h1 className="text-5xl md:text-6xl font-black mb-4 leading-tight">
          Find Projects That{' '}
          <span className="gradient-text">Match Your Skills</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
          Powered by{' '}
          <span className="text-brand-400 font-semibold">CognoDB</span> graph database.
          Multi-hop relationship traversal connects you to the right projects
          — something relational databases struggle with.
        </p>
      </section>

      {/* ── Why Graph Database — Callout ──────────────────────────── */}
      <section className="glass-card p-6 mb-12 animate-slide-up">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: '🔗',
              title: 'Relationship-First',
              desc: 'Graph databases natively model connections. Skills linking people to projects is a graph problem.',
            },
            {
              icon: '🚀',
              title: 'Multi-Hop Traversal',
              desc: 'Person → Skill ← Project → Category in one Cypher query. SQL would require 3 JOINs.',
            },
            {
              icon: '⚡',
              title: 'openCypher over Bolt',
              desc: 'CognoDB uses the same protocol as Neo4j, compatible with official Neo4j Java Driver.',
            },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="flex gap-4">
              <span className="text-2xl flex-shrink-0">{icon}</span>
              <div>
                <h3 className="font-semibold text-white mb-1">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Developer Selector ────────────────────────────────────── */}
      <section className="glass-card p-8 mb-10 animate-slide-up">
        <h2 className="text-xl font-bold text-white mb-2">Select a Developer</h2>
        <p className="text-sm text-slate-400 mb-6">
          Choose a developer profile to see which projects match their known skills via graph traversal.
        </p>

        {personError ? (
          <ErrorBanner message={personError} onRetry={loadPersons} />
        ) : loadingPersons ? (
          <div className="flex items-center gap-3 text-slate-400">
            <div className="w-5 h-5 rounded-full border-2 border-brand-500/30 border-t-brand-500 animate-spin" />
            Loading developers from graph…
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-4">
            <select
              id="developer-select"
              className="select-field flex-1"
              value={selectedPersonId}
              onChange={(e) => { setSelectedPersonId(e.target.value); setResult(null) }}
              aria-label="Select a developer"
            >
              <option value="">— Choose a developer —</option>
              {persons.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.title}
                </option>
              ))}
            </select>

            <button
              id="find-projects-btn"
              className="btn-primary px-8 relative z-10"
              onClick={handleFind}
              disabled={!selectedPersonId || loadingRecs}
              aria-label="Find matching projects"
            >
              <span className="relative z-10">
                {loadingRecs ? 'Searching…' : 'Find Projects'}
              </span>
            </button>
          </div>
        )}

        {/* Selected developer's skills preview */}
        {selectedPerson && result && (
          <div className="mt-6 pt-6 border-t border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white"
                   style={{ background: selectedPerson.avatarColor }}>
                {selectedPerson.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-white">{selectedPerson.name}</p>
                <p className="text-xs text-slate-500">{selectedPerson.title}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">Known Skills</p>
            <div className="flex flex-wrap gap-2">
              {result.knownSkills.map(s => (
                <SkillBadge key={s.id} name={s.name} category={s.category} matched />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── Results Area ──────────────────────────────────────────── */}
      {loadingRecs && (
        <LoadingSpinner message="Finding recommendations…" />
      )}

      {recError && !loadingRecs && (
        <ErrorBanner message={recError} onRetry={handleFind} />
      )}

      {result && !loadingRecs && !recError && (
        <section className="animate-fade-in">
          {/* Result header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">
                Recommended Projects
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                {result.recommendedProjects.length} project
                {result.recommendedProjects.length !== 1 ? 's' : ''} found via graph traversal
              </p>
            </div>

            {/* Cypher query toggle */}
            <button
              id="toggle-query-btn"
              onClick={() => setShowQuery(v => !v)}
              className="btn-secondary text-sm"
              aria-expanded={showQuery}
            >
              {showQuery ? 'Hide' : 'View'} Cypher Query
            </button>
          </div>

          {/* Cypher query block */}
          {showQuery && (
            <div className="mb-6 animate-slide-up">
              <p className="section-header mb-2">Query Executed on CognoDB</p>
              <pre className="code-block">{QUERY_PREVIEW}</pre>
            </div>
          )}

          {result.recommendedProjects.length === 0 ? (
            <EmptyState
              icon="🕸️"
              title="No matching projects found"
              description="This developer's skills don't match any project requirements in the graph yet. Try adding more skills to their profile."
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {result.recommendedProjects.map((project, i) => (
                <RecommendationCard
                  key={project.id}
                  project={project}
                  knownSkillIds={knownSkillIds}
                  index={i}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── SQL vs Graph Comparison ───────────────────────────────── */}
      <section className="mt-20 pt-12 border-t border-white/5">
        <p className="section-header text-center mb-2">Why Graph vs Relational?</p>
        <h2 className="text-3xl font-bold text-white text-center mb-8">
          Same Query,{' '}
          <span className="gradient-text">Very Different Complexity</span>
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {/* SQL */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2 py-1 rounded text-xs font-bold bg-red-500/15 border border-red-500/30 text-red-400">SQL</span>
              <span className="text-sm text-slate-400">3 JOINs required</span>
            </div>
            <pre className="code-block text-red-300/80">{`SELECT p.*
FROM projects p
JOIN project_skills ps ON p.id = ps.project_id
JOIN user_skills   us ON ps.skill_id = us.skill_id
JOIN categories    c  ON p.category_id = c.id
WHERE us.user_id = ?
  AND ps.skill_id IN (
    SELECT skill_id FROM user_skills
    WHERE user_id = ?
  )
ORDER BY
  (matched / total) DESC`}</pre>
          </div>

          {/* Cypher */}
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2 py-1 rounded text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">Cypher</span>
              <span className="text-sm text-slate-400">Natural traversal</span>
            </div>
            <pre className="code-block text-emerald-300/80">{`MATCH (p:Person {id: $id})
      -[:KNOWS]->(s:Skill)
      <-[:REQUIRES]-(proj:Project)
      -[:BELONGS_TO]->(cat:Category)
RETURN proj, cat,
  count(s) AS matchCount
ORDER BY matchCount DESC`}</pre>
          </div>
        </div>
      </section>
    </div>
  )
}
