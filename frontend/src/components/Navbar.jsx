import { Link, useLocation } from 'react-router-dom'

const GraphIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5"  r="2" />
    <circle cx="5"  cy="19" r="2" />
    <circle cx="19" cy="19" r="2" />
    <line x1="12" y1="7"  x2="5"  y2="17" />
    <line x1="12" y1="7"  x2="19" y2="17" />
    <line x1="7"  y1="19" x2="17" y2="19" />
  </svg>
)

export default function Navbar() {
  const location = useLocation()

  const navLinks = [
    { to: '/',       label: 'Recommendations' },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-white/5"
            style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(20px)' }}>
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between"
           role="navigation" aria-label="Main navigation">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-purple
                          flex items-center justify-center shadow-glow-sm
                          group-hover:shadow-glow transition-all duration-300">
            <GraphIcon />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-bold text-lg tracking-tight text-white">DevGraph</span>
            <span className="text-[10px] text-slate-500 font-mono">powered by CognoDB</span>
          </div>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${location.pathname === to
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* DB badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03]">
          <span className="w-2 h-2 rounded-full bg-accent-emerald animate-pulse-slow" />
          <span className="text-xs font-mono text-slate-400">CognoDB</span>
        </div>
      </nav>
    </header>
  )
}
