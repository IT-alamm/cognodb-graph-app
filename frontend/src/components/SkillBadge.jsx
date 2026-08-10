/**
 * Displays a single skill as a colored badge.
 *
 * @param {string} name        - Skill name
 * @param {boolean} matched    - Whether this skill is in the user's known skills (highlights it)
 * @param {string} category    - Used to determine badge color
 */
export default function SkillBadge({ name, matched = false, category = 'General' }) {
  const colorMap = {
    Language:  'bg-blue-500/15    border-blue-500/30    text-blue-300',
    Framework: 'bg-purple-500/15  border-purple-500/30  text-purple-300',
    Tool:      'bg-amber-500/15   border-amber-500/30   text-amber-300',
    Cloud:     'bg-cyan-500/15    border-cyan-500/30    text-cyan-300',
    Database:  'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
    General:   'bg-slate-500/15   border-slate-500/30   text-slate-300',
  }

  const baseClass = colorMap[category] || colorMap.General
  const matchedClass = matched
    ? 'ring-1 ring-emerald-400/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
    : ''

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                  border ${baseClass} ${matchedClass} transition-all duration-200`}
    >
      {matched && (
        <svg className="w-3 h-3 text-emerald-400" viewBox="0 0 12 12" fill="currentColor">
          <path fillRule="evenodd" clipRule="evenodd"
            d="M9.7 3.3a1 1 0 0 1 0 1.4l-4 4a1 1 0 0 1-1.4 0l-2-2a1 1 0 0 1 1.4-1.4L5 6.6l3.3-3.3a1 1 0 0 1 1.4 0Z" />
        </svg>
      )}
      {name}
    </span>
  )
}
