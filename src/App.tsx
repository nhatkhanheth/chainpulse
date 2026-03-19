import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Dashboard from '@/pages/Dashboard'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-900 text-white">
          <header className="border-b border-slate-800 px-6 py-4">
            <div className="max-w-7xl mx-auto flex items-center gap-3">
              <span className="text-2xl">⛓️</span>
              <span className="font-bold text-lg tracking-tight">
                Chain<span className="text-violet-400">Pulse</span>
              </span>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
            </Routes>
          </main>
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
