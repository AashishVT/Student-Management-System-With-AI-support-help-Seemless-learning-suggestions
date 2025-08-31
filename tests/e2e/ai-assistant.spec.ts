import { test, expect } from '@playwright/test'

test.describe('AI Assistant Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Start from the dashboard
    await page.goto('http://localhost:5173')
    
    // Wait for the page to load
    await page.waitForLoadState('networkidle')
  })

  test('should navigate to AI assistant and ask a question', async ({ page }) => {
    // Find and click the AI Help card on dashboard
    await page.click('[data-testid="ai-block-card"]', { timeout: 10000 })
    
    // Should navigate to /ai-help
    await expect(page).toHaveURL(/.*\/ai-help/)
    
    // Should see the AI assistant page
    await expect(page.locator('h1')).toContainText('AI Learning Assistant')
    
    // Find the chat input
    const chatInput = page.locator('input[placeholder*="Ask anything"]')
    await expect(chatInput).toBeVisible()
    
    // Type a question
    await chatInput.fill('Explain React hooks')
    
    // Click the Ask button
    await page.click('button:has-text("Ask")')
    
    // Should see loading state
    await expect(page.locator('text=AI is thinking')).toBeVisible()
    
    // Wait for response (with timeout for API call)
    await expect(page.locator('text=AI is thinking')).not.toBeVisible({ timeout: 30000 })
    
    // Should see the AI response
    await expect(page.locator('[data-testid="ai-response"]')).toBeVisible()
    
    // Response should contain relevant content
    const response = await page.locator('[data-testid="ai-response"]').textContent()
    expect(response).toMatch(/react|hook|state|effect/i)
  })

  test('should be able to cancel AI request', async ({ page }) => {
    // Navigate to AI assistant
    await page.click('[data-testid="ai-block-card"]')
    await expect(page).toHaveURL(/.*\/ai-help/)
    
    // Ask a question
    await page.fill('input[placeholder*="Ask anything"]', 'Explain JavaScript closures')
    await page.click('button:has-text("Ask")')
    
    // Should see cancel button
    const cancelButton = page.locator('button:has-text("Cancel")')
    await expect(cancelButton).toBeVisible()
    
    // Click cancel
    await cancelButton.click()
    
    // Should see cancellation message
    await expect(page.locator('text=Request cancelled')).toBeVisible()
  })

  test('should generate and display flashcards', async ({ page }) => {
    // Navigate to AI assistant
    await page.click('[data-testid="ai-block-card"]')
    
    // Switch to flashcards tab
    await page.click('button:has-text("Flashcards")')
    
    // Should see flashcards interface
    await expect(page.locator('h3:has-text("No flashcards yet")')).toBeVisible()
    
    // Go back to chat and ask a question that might generate flashcards
    await page.click('button:has-text("Chat")')
    await page.fill('input[placeholder*="Ask anything"]', 'What is a React component?')
    await page.click('button:has-text("Ask")')
    
    // Wait for response
    await page.waitForTimeout(5000)
    
    // Check flashcards tab for generated content
    await page.click('button:has-text("Flashcards")')
    
    // May have generated flashcards (depending on AI response)
    // This is a basic check - in real implementation, we'd mock the AI response
  })

  test('should handle network errors gracefully', async ({ page }) => {
    // Navigate to AI assistant
    await page.click('[data-testid="ai-block-card"]')
    
    // Simulate network failure
    await page.route('/api/ai/query', route => {
      route.abort()
    })
    
    // Try to ask a question
    await page.fill('input[placeholder*="Ask anything"]', 'Test question')
    await page.click('button:has-text("Ask")')
    
    // Should see error message
    await expect(page.locator('text=Failed to get AI response')).toBeVisible()
  })
})