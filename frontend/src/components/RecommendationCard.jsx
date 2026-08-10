import { Link } from 'react-router-dom'
import SkillBadge from './SkillBadge'

const difficultyConfig = {
  Beginner:     { color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', dot: 'bg-emerald-400' },
  Intermediate: { color: 'text-amber-400',   bg: 'bg-amber-500/10   border-amber-500/30',   dot: 'bg-amber-400'   },
  Advanced:     { color: 'text-rose-400',     bg: 'bg-rose-500/10    border-rose-500/30',     dot: 'bg-rose-400'     },
}

/**
 * Recommendation card displaying a matched project with:
 *  - Match score ring
 *  - Required skills (with matched/unmatched distinction)
 *  - Category badge
 *  - Link to Graph Explorer
 *
 * @param {Object}   project       - Project data from API
 * @param {string[]} knownSkillIds - IDs of skills the developer already knows
 * @param {number}   index         - Position in list (for staggered animation delay)
 */
export default function RecommendationCard({ project, knownSkillIds = [], index = 0 }) {
  const {
    id, name, description, difficulty, duration,
    categoryName, requiredSkills, technologies, matchScore,
  } = project

  const diff = difficultyConfig[difficulty] || difficultyConfig.Intermediate
  const matchColor =
    matchScore >= 80 ? '#10b981' :
    matchScore >= 50 ? '#f59e0b' : '#6366f1'

  // Circumference for the SVG ring
  const radius = 22
  const circ   = 2 * Math.PI * radius
  const offset = circ - (matchScore / 100) * circ

  return (
    <article
      className="glass-card p-6 flex flex-col gap-5 animate-slide-up"
      style={{ animationDelay: `${index * 80}ms` }}
      aria-label={`Project: ${name}`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Category */}
          <p className="section-header mb-2">{categoryName}</p>
          <h3 className="font-bold text-white text-xl leading-snug mb-1">{name}</h3>
          {description && (
            <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">{description}</p>
          )}
        </div>

        {/* Match score ring */}
        <div className="flex-shrink-0 flex flex-col items-center gap-1" aria-label={`Match score: ${matchScore}%`}>
          <svg width="56" height="56" className="-rotate-90">
            {/* Track */}
            <circle cx="28" cy="28" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
            {/* Progress */}
            <circle
              cx="28" cy="28" r={radius}
              fill="none" stroke={matchColor} strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
          </svg>
          <span className="text-xs font-bold" style={{ color: matchColor, marginTop: '-44px', lineHeight: '56px' }}>
            {matchScore}%
          </span>
          <span className="text-[10px] text-slate-500 -mt-1">match</span>
        </div>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-2">
        {/* Difficulty */}
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${diff.bg} ${diff.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${diff.dot}`} />
          {difficulty}
        </span>
        {/* Duration */}
        {duration && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                           bg-white/5 border border-white/10 text-slate-400">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" /><path d="m12 6 0 6 4 2" />
            </svg>
            {duration}
          </span>
        )}
      </div>

      {/* Skills */}
      <div>
        <p className="text-xs text-slate-500 mb-2 font-medium">Required Skills</p>
        <div className="flex flex-wrap gap-2">
          {requiredSkills.map((skill) => (
            <SkillBadge
              key={skill.id}
              name={skill.name}
              category={skill.category}
              matched={knownSkillIds.includes(skill.id)}
            />
          ))}
        </div>
      </div>

      {/* Technologies */}
      {technologies && technologies.length > 0 && (
        <div>
          <p className="text-xs text-slate-500 mb-2 font-medium">Technologies</p>
          <div className="flex flex-wrap gap-1.5">
            {technologies.map((tech) => (
              <span key={tech}
                className="px-2 py-0.5 rounded text-xs font-mono
                           bg-brand-900/40 border border-brand-700/30 text-brand-300">
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
        <span className="text-xs text-slate-600 font-mono">id: {id}</span>
        <Link
          to={`/graph/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-400
                     hover:text-brand-300 transition-colors duration-200"
          id={`explore-graph-${id}`}
        >
          Explore Graph
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    </article>
  )
}
