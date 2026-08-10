export default function EmptyState({ title, description, icon }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center animate-fade-in"
         role="status">
      {/* Icon */}
      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10
                      flex items-center justify-center text-3xl">
        {icon || '🔍'}
      </div>

      <div className="space-y-2 max-w-sm">
        <h3 className="font-semibold text-slate-300 text-lg">
          {title || 'No results found'}
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed">
          {description || 'Try selecting a different developer or adding more skills to the graph.'}
        </p>
      </div>
    </div>
  )
}
