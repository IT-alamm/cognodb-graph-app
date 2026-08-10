export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-24 animate-fade-in"
         role="status" aria-label={message}>

      {/* Animated graph-like spinner */}
      <div className="relative w-16 h-16">
        {/* Orbiting dots representing graph nodes */}
        <div className="absolute inset-0 rounded-full border-2 border-brand-500/20 animate-spin"
             style={{ animationDuration: '3s' }}>
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5
                          rounded-full bg-brand-400 shadow-glow-sm" />
        </div>
        <div className="absolute inset-2 rounded-full border-2 border-accent-purple/30 animate-spin"
             style={{ animationDuration: '2s', animationDirection: 'reverse' }}>
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2
                          rounded-full bg-accent-purple" />
        </div>
        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-brand-500 animate-pulse" />
        </div>
      </div>

      <div className="text-center space-y-1">
        <p className="text-slate-300 font-medium">{message}</p>
        <p className="text-xs text-slate-500">Traversing graph relationships…</p>
      </div>
    </div>
  )
}
