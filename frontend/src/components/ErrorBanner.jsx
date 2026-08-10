export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="glass-card border-red-500/30 bg-red-500/5 p-6 animate-fade-in"
         role="alert" aria-live="polite">
      <div className="flex items-start gap-4">
        {/* Error icon */}
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30
                        flex items-center justify-center">
          <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-red-300 mb-1">Connection Error</h3>
          <p className="text-sm text-red-400/80 leading-relaxed">
            {message || 'Unable to connect to the graph database. Please try again later.'}
          </p>
        </div>
      </div>

      {onRetry && (
        <div className="mt-4 pl-14">
          <button
            onClick={onRetry}
            id="retry-btn"
            className="px-4 py-2 rounded-lg text-sm font-medium
                       bg-red-500/15 border border-red-500/30 text-red-300
                       hover:bg-red-500/25 transition-all duration-200"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  )
}
