import { useEffect, useRef, useCallback } from 'react'

const NODE_COLORS = {
  Person:     '#6366f1',
  Skill:      '#06b6d4',
  Project:    '#a855f7',
  Category:   '#10b981',
  Technology: '#f59e0b',
}

const NODE_RADII = {
  Person:     28,
  Skill:      22,
  Project:    26,
  Category:   20,
  Technology: 18,
}

/**
 * Canvas-based graph visualizer.
 *
 * Uses a simple force-directed layout simulation:
 *  - Repulsion between all nodes
 *  - Attraction along edges
 *  - Gravity toward center
 *
 * @param {Object[]} nodes  - Array of { id, label, type, properties }
 * @param {Object[]} edges  - Array of { id, source, target, relationship }
 */
export default function GraphCanvas({ nodes = [], edges = [] }) {
  const canvasRef = useRef(null)
  const stateRef  = useRef({ positions: {}, velocities: {}, dragging: null, animFrame: null })

  const initPositions = useCallback(() => {
    const state = stateRef.current
    const canvas = canvasRef.current
    if (!canvas) return

    const cx = canvas.width  / 2
    const cy = canvas.height / 2

    nodes.forEach((n, i) => {
      if (!state.positions[n.id]) {
        const angle = (i / nodes.length) * 2 * Math.PI
        const dist  = 150 + Math.random() * 80
        state.positions[n.id]  = { x: cx + Math.cos(angle) * dist, y: cy + Math.sin(angle) * dist }
        state.velocities[n.id] = { x: 0, y: 0 }
      }
    })
  }, [nodes])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || nodes.length === 0) return

    canvas.width  = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    const ctx = canvas.getContext('2d')
    const state = stateRef.current

    initPositions()

    const REPULSION  = 3000
    const ATTRACTION = 0.04
    const DAMPING    = 0.88
    const GRAVITY    = 0.02
    const cx = canvas.width  / 2
    const cy = canvas.height / 2

    const tick = () => {
      // Forces
      nodes.forEach((a) => {
        let fx = 0; let fy = 0
        const pa = state.positions[a.id]
        if (!pa) return

        // Repulsion
        nodes.forEach((b) => {
          if (a.id === b.id) return
          const pb = state.positions[b.id]
          if (!pb) return
          const dx = pa.x - pb.x
          const dy = pa.y - pb.y
          const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1)
          fx += (REPULSION * dx) / (dist * dist)
          fy += (REPULSION * dy) / (dist * dist)
        })

        // Gravity to center
        fx += (cx - pa.x) * GRAVITY
        fy += (cy - pa.y) * GRAVITY

        // Edge attraction
        edges.forEach((e) => {
          let other = null
          if (e.source === a.id) other = state.positions[e.target]
          if (e.target === a.id) other = state.positions[e.source]
          if (!other) return
          fx += (other.x - pa.x) * ATTRACTION
          fy += (other.y - pa.y) * ATTRACTION
        })

        const vel = state.velocities[a.id]
        vel.x = (vel.x + fx) * DAMPING
        vel.y = (vel.y + fy) * DAMPING
        pa.x += vel.x
        pa.y += vel.y
      })

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Edges
      edges.forEach((e) => {
        const s = state.positions[e.source]
        const t = state.positions[e.target]
        if (!s || !t) return

        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(t.x, t.y)
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)'
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Arrow head
        const angle = Math.atan2(t.y - s.y, t.x - s.x)
        const toR   = NODE_RADII[nodes.find(n => n.id === e.target)?.type] || 20
        const ax = t.x - Math.cos(angle) * (toR + 4)
        const ay = t.y - Math.sin(angle) * (toR + 4)
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(ax - 10 * Math.cos(angle - 0.4), ay - 10 * Math.sin(angle - 0.4))
        ctx.lineTo(ax - 10 * Math.cos(angle + 0.4), ay - 10 * Math.sin(angle + 0.4))
        ctx.closePath()
        ctx.fillStyle = 'rgba(99, 102, 241, 0.4)'
        ctx.fill()

        // Relationship label
        const mx = (s.x + t.x) / 2
        const my = (s.y + t.y) / 2
        ctx.font = '9px JetBrains Mono, monospace'
        ctx.fillStyle = 'rgba(148, 163, 184, 0.7)'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(e.relationship, mx, my - 8)
      })

      // Nodes
      nodes.forEach((n) => {
        const p = state.positions[n.id]
        if (!p) return
        const r     = NODE_RADII[n.type] || 20
        const color = NODE_COLORS[n.type] || '#6366f1'

        // Glow
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2)
        grd.addColorStop(0, color + '30')
        grd.addColorStop(1, 'transparent')
        ctx.beginPath()
        ctx.arc(p.x, p.y, r * 2, 0, 2 * Math.PI)
        ctx.fillStyle = grd
        ctx.fill()

        // Circle
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, 2 * Math.PI)
        ctx.fillStyle = color + '22'
        ctx.fill()
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.stroke()

        // Label
        ctx.font = `bold ${r < 22 ? 9 : 11}px Inter, sans-serif`
        ctx.fillStyle = '#e2e8f0'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        const maxLen = Math.floor(r / 3.5)
        const label  = n.label.length > maxLen ? n.label.slice(0, maxLen) + '…' : n.label
        ctx.fillText(label, p.x, p.y)

        // Type label below
        ctx.font = '8px Inter, sans-serif'
        ctx.fillStyle = color + 'bb'
        ctx.fillText(n.type, p.x, p.y + r + 12)
      })

      state.animFrame = requestAnimationFrame(tick)
    }

    state.animFrame = requestAnimationFrame(tick)

    // Mouse drag
    const onMouseDown = (e) => {
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      nodes.forEach((n) => {
        const p = state.positions[n.id]
        const r = NODE_RADII[n.type] || 20
        if (!p) return
        if (Math.hypot(mx - p.x, my - p.y) <= r) state.dragging = n.id
      })
    }
    const onMouseMove = (e) => {
      if (!state.dragging) return
      const rect = canvas.getBoundingClientRect()
      state.positions[state.dragging] = { x: e.clientX - rect.left, y: e.clientY - rect.top }
      state.velocities[state.dragging] = { x: 0, y: 0 }
    }
    const onMouseUp = () => { state.dragging = null }

    canvas.addEventListener('mousedown', onMouseDown)
    canvas.addEventListener('mousemove', onMouseMove)
    canvas.addEventListener('mouseup',   onMouseUp)

    return () => {
      cancelAnimationFrame(state.animFrame)
      canvas.removeEventListener('mousedown', onMouseDown)
      canvas.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('mouseup',   onMouseUp)
    }
  }, [nodes, edges, initPositions])

  if (nodes.length === 0) {
    return (
      <div className="w-full h-64 glass-card flex items-center justify-center text-slate-500 text-sm">
        No graph data available
      </div>
    )
  }

  return (
    <div className="w-full relative">
      {/* Legend */}
      <div className="absolute top-3 right-3 z-10 glass-card p-3 flex flex-col gap-1.5">
        {Object.entries(NODE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-3 h-3 rounded-full border-2" style={{ borderColor: color, background: color + '22' }} />
            {type}
          </div>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        className="w-full rounded-xl"
        style={{ height: '520px', cursor: 'grab' }}
        id="graph-canvas"
        aria-label="Interactive graph visualization"
      />
    </div>
  )
}
