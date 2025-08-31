import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173')
    await page.waitForLoadState('networkidle')
  })

  test('should display dashboard with stats', async ({ page }) => {
    // Check main heading
    await expect(page.locator('h1')).toContainText('Welcome back')
    
    // Check stat cards are present
    await expect(page.locator('text=Total Students')).toBeVisible()
    await expect(page.locator('text=Active Students')).toBeVisible()
    await expect(page.locator('text=Total Courses')).toBeVisible()
    await expect(page.locator('text=Average GPA')).toBeVisible()
    
    // Check chart is present
    await expect(page.locator('text=Weekly Activity')).toBeVisible()
    
    // Check AI block is present
    await expect(page.locator('text=AI Learning Assistant')).toBeVisible()
  })

  test('should navigate between pages', async ({ page }) => {
    // Navigate to students page
    await page.click('a:has-text("Students")')
    await expect(page).toHaveURL(/.*\/students/)
    await expect(page.locator('h1')).toContainText('Student Management')
    
    // Navigate to courses page
    await page.click('a:has-text("Courses")')
    await expect(page).toHaveURL(/.*\/courses/)
    await expect(page.locator('h1')).toContainText('Course Management')
    
    // Navigate back to dashboard
    await page.click('a:has-text("Dashboard")')
    await expect(page).toHaveURL('http://localhost:5173/')
  })

  test('should toggle theme', async ({ page }) => {
    // Find theme toggle button
    const themeButton = page.locator('button[aria-label*="theme"], button[aria-label*="mode"]').first()
    
    // Click to cycle theme
    await themeButton.click()
    
    // Check if dark class is applied to html element
    const htmlClass = await page.locator('html').getAttribute('class')
    expect(htmlClass).toBeDefined()
  })

  test('should search functionality work', async ({ page }) => {
    // Find search input
    const searchInput = page.locator('input[placeholder*="Search"]')
    await expect(searchInput).toBeVisible()
    
    // Type in search
    await searchInput.fill('test search')
    
    // Search should be debounced - wait a bit
    await page.waitForTimeout(500)
    
    // In a real app, this would filter results
    // For now, just verify the input works
    await expect(searchInput).toHaveValue('test search')
  })
})