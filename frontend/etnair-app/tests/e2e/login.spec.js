import { test, expect } from '@playwright/test'

test('Connexion utilisateur (mock API)', async ({ page }) => {
  // Mock the /auth/login endpoint to return a valid JWT
  const payload = { id: 123, exp: Math.floor(Date.now() / 1000) + 3600 }
  const token = `h.${Buffer.from(JSON.stringify(payload)).toString('base64')}.s`

  await page.route('**/auth/login', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ token })
    })
  })

  await page.route('**/users/*', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ firstName: 'Jean', lastName: 'Dupont' })
    })
  })

  await page.goto('/auth')
  await page.fill('input[type="email"]', 'test@example.com')
  await page.fill('input[type="password"]', 'password')
  await page.click('button.submit-btn')

  // Should show success message
  await expect(page.locator('.success-message')).toContainText('Connexion réussie')

  // After the simulated redirect timer, the app should navigate to /home
  await page.waitForURL('**/home')
})
