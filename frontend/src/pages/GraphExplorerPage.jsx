import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchGraphData } from '../api/apiClient'
import GraphCanvas from '../components/GraphCanvas'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorBanner from '../components/ErrorBanner'

const NODE_TYPE_COLORS = {
  Person:     'bg-brand-500/20 border-brand-500/40 text-brand-300',
  Skill:      'bg-cyan-500/20  border-cyan-500/40  text-cyan-300',
  Project:    'bg-purple-500/20 border-purple-500/40 text-purple-300',
  Category:   'bg-emerald-500/20 border-emerald-500/40 text-emerald-300',
  Technology: 'bg-amber-500/20 border-amber-500/40 text-amber-300',
}

export default function GraphExplorerPage() {
  const { id: personId } = useParams()
  const [graphData, setGraphData] = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)

  const load = useCallback(async () => {
    if (!personId) return
    try {
      setLoading(true)
      setError(null)
      const data = await fetchGraphData(personId)
      setGraphData(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [personId])

  useEffect(() => { load() }, [load])

  // Group nodes by type for the sidebar
  const groupedNodes = graphData?.nodes?.reduce((acc, node) => {
    acc[node.type] = acc[node.type] || []
    acc[node.type].push(node)
    return acc
  }, {}) || {}

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">

      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <Link to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-300 transition-colors mb-6">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back to Recommendations
        </Link>

        <h1 className="text-4xl font-black text-white mb-2">
          Graph <span className="gradient-text">Explorer</span>
        </h1>
        <p className="text-slate-400">
          Interactive visualization of the graph relationships centered on this project.
          Drag nodes to rearrange. The graph data comes directly from CognoDB.
        </p>
      </div>

      {loading && <LoadingSpinner message="Fetching graph from CognoDB…" />}
      {error   && <ErrorBanner message={error} onRetry={load} />}

      {graphData && !loading && (
        <div className="grid lg:grid-cols-4 gap-6 animate-slide-up">

          {/* Sidebar — node legend */}
          <aside className="lg:col-span-1 space-y-4">
            <div className="glass-card p-5">
              <p className="section-header mb-4">Graph Nodes</p>
              <div className="space-y-4">
                {Object.entries(groupedNodes).map(([type, nodeList]) => (
                  <div key={type}>
                    <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold
                                    border mb-2 ${NODE_TYPE_COLORS[type] || ''}`}>
                      {type}
                      <span className="opacity-60">({nodeList.length})</span>
                    </div>
                    <ul className="space-y-1 pl-1">
                      {nodeList.map((n) => (
                        <li key={n.id}
                            className="text-xs text-slate-400 truncate pl-2 border-l border-white/10">
                          {n.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Edge stats */}
            <div className="glass-card p-5">
              <p className="section-header mb-3">Relationships</p>
              {graphData.edges && (
                <div className="space-y-2">
                  {[...new Set(graphData.edges.map(e => e.relationship))].map(rel => {
                    const count = graphData.edges.filter(e => e.relationship === rel).length
                    return (
                      <div key={rel} className="flex items-center justify-between">
                        <span className="text-xs font-mono text-brand-300">{rel}</span>
                        <span className="text-xs text-slate-500">{count}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </aside>

          {/* Main canvas */}
          <div className="lg:col-span-3 glass-card p-4">
            <div className="flex items-center justify-between mb-4 px-2">
              <div>
                <p className="font-semibold text-white">
                  {graphData.nodes?.length || 0} nodes
                  {' · '}
                  {graphData.edges?.length || 0} edges
                </p>
                <p className="text-xs text-slate-500">Drag nodes to explore the graph</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                <span className="w-2 h-2 rounded-full bg-accent-emerald" />
                Live from CognoDB
              </div>
            </div>

            <GraphCanvas
              nodes={graphData.nodes || []}
              edges={graphData.edges || []}
            />
          </div>
        </div>
      )}

      {/* Traversal path explanation */}
      {graphData && !loading && (
        <div className="mt-10 glass-card p-6 animate-fade-in">
          <p className="section-header mb-4">Graph Traversal Path</p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {[
              { label: 'Person',     color: '#6366f1' },
              { label: '─[:KNOWS]→',  color: '#475569' },
              { label: 'Skill',      color: '#06b6d4' },
              { label: '←[:REQUIRES]─', color: '#475569' },
              { label: 'Project',    color: '#a855f7' },
              { label: '─[:BELONGS_TO]→', color: '#475569' },
              { label: 'Category',   color: '#10b981' },
            ].map(({ label, color }, i) => (
              <span key={i} className="font-mono text-xs px-2 py-1 rounded"
                    style={{ color, background: color + '15', border: `1px solid ${color}30` }}>
                {label}
              </span>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">
            This 3-hop traversal is expressed in a single Cypher query and executed natively
            by CognoDB — no JOINs, no subqueries.
          </p>
        </div>
      )}
    </div>
  )
}
