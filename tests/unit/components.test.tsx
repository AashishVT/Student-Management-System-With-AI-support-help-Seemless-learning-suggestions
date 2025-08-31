import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StatCard } from '../../frontend/src/components/dashboard/StatCard'
import { LoadingSpinner } from '../../frontend/src/components/common/LoadingSpinner'
import { ThemeToggle } from '../../frontend/src/components/common/ThemeToggle'
import { AppProvider } from '../../frontend/src/contexts/AppContext'
import { Users } from 'lucide-react'

// Test wrapper component
function TestWrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <AppProvider>
          {children}
        </AppProvider>
      </QueryClientProvider>
    </BrowserRouter>
  )
}

describe('Component Tests', () => {
  describe('StatCard', () => {
    it('should render stat card with correct data', () => {
      render(
        <TestWrapper>
          <StatCard
            title="Total Students"
            value={1247}
            change={5.2}
            icon={Users}
            color="primary"
          />
        </TestWrapper>
      )

      expect(screen.getByText('1,247')).toBeInTheDocument()
      expect(screen.getByText('Total Students')).toBeInTheDocument()
      expect(screen.getByText('5.2%')).toBeInTheDocument()
    })

    it('should format decimal values correctly', () => {
      render(
        <TestWrapper>
          <StatCard
            title="Average GPA"
            value={3.456}
            change={1.2}
            icon={Users}
            color="primary"
            format="decimal"
          />
        </TestWrapper>
      )

      expect(screen.getByText('3.46')).toBeInTheDocument()
    })
  })

  describe('LoadingSpinner', () => {
    it('should render with correct size classes', () => {
      const { rerender } = render(<LoadingSpinner size="sm" />)
      expect(document.querySelector('.w-4')).toBeInTheDocument()

      rerender(<LoadingSpinner size="lg" />)
      expect(document.querySelector('.w-8')).toBeInTheDocument()
    })

    it('should have proper accessibility attributes', () => {
      render(<LoadingSpinner />)
      expect(screen.getByRole('status')).toBeInTheDocument()
      expect(screen.getByLabelText('Loading')).toBeInTheDocument()
    })
  })

  describe('ThemeToggle', () => {
    it('should cycle through themes when clicked', async () => {
      render(
        <TestWrapper>
          <ThemeToggle />
        </TestWrapper>
      )

      const button = screen.getByRole('button')
      
      // Initial state should be system theme
      expect(button).toHaveAttribute('aria-label', 'System theme')
      
      // Click to cycle to light theme
      fireEvent.click(button)
      await waitFor(() => {
        expect(button).toHaveAttribute('aria-label', 'Light mode')
      })
    })
  })
})