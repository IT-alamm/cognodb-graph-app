import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import GraphExplorerPage from './pages/GraphExplorerPage'

function App() {
  return (
    <BrowserRouter>
      {/* Animated background orbs */}
      <div className="bg-mesh" aria-hidden="true">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/"              element={<HomePage />} />
            <Route path="/graph/:id"     element={<GraphExplorerPage />} />
            <Route path="*"              element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/5 py-6 px-8 text-center">
          <p className="text-sm text-slate-500">
            Built with{' '}
            <span className="text-brand-400">CognoDB</span>
            {' · '}
            <span className="text-brand-400">Spring Boot</span>
            {' · '}
            <span className="text-brand-400">React</span>
            {' '}· Graph-powered recommendations
          </p>
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App
