import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ApiError } from './api/client'
import { AuthProvider } from './auth/AuthProvider'
import { LeagueProvider } from './league/LeagueProvider'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Asking again can't fix a 4xx answer (not found, not allowed), so only other errors are retried.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status < 500) && failureCount < 3,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <LeagueProvider>
            <App />
          </LeagueProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
