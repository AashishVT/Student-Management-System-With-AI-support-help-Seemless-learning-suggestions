import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@/contexts/QueryClientProvider'
import { AppProvider } from '@/contexts/AppContext'
import { StudyProvider } from '@/contexts/StudyContext'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider>
        <AppProvider>
          <StudyProvider>
            <App />
          </StudyProvider>
        </AppProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)