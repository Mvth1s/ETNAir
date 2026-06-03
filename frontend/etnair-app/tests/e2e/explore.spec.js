import { test, expect } from '@playwright/test'

const rooms = [
  {
    id: 1,
    title: 'Studio Parisien',
    city: 'Paris',
    address: '1 Rue de Paris, Paris',
    price: 89,
    numberOfRooms: 1,
    description: 'Un studio cosy au coeur de Paris.',
    rate: 4.7,
    createdAt: '2025-01-01T00:00:00Z'
  },
  {
    id: 2,
    title: 'Maison Lyonnaise',
    city: 'Lyon',
    address: '2 Rue de Lyon, Lyon',
    price: 120,
    numberOfRooms: 2,
    description: 'Maison lumineuse et spacieuse à Lyon.',
    rate: 4.9,
    createdAt: '2025-02-01T00:00:00Z'
  }
]

const reviews = [
  { id: 1, roomId: 1, rate: 5, user: { name: 'Alice' }, content: 'Super séjour !' },
  { id: 2, roomId: 2, rate: 4, user: { name: 'Bob' }, content: 'Très bien situé.' }
]

const availabilities = [
  { roomId: 1, startDate: '2025-01-01', endDate: '2026-01-01', isAvailable: true },
  { roomId: 2, startDate: '2025-01-01', endDate: '2026-01-01', isAvailable: true }
]

const favorites = []

function routeMockApi(page) {
  return Promise.all([
    page.route('**/rooms/*', async route => {
      const url = new URL(route.request().url())
      const roomId = Number(url.pathname.split('/').pop())
      const room = rooms.find(r => r.id === roomId)
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(room || {})
      })
    }),
    page.route('**/rooms?**', async route => {
      const url = new URL(route.request().url())
      const city = url.searchParams.get('city')
      const filtered = city ? rooms.filter(r => r.city.toLowerCase() === city.toLowerCase()) : rooms
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(filtered)
      })
    }),
    page.route('**/rooms', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(rooms)
      })
    }),
    page.route('**/reviews', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(reviews)
      })
    }),
    page.route('**/availabilities', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(availabilities)
      })
    }),
    page.route('**/favorites', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(favorites)
      })
    })
  ])
}

test('Recherche d’annonces affiche des résultats correspondant à la destination', async ({ page }) => {
  await routeMockApi(page)

  await page.goto('/explore')
  await expect(page.locator('.results-section .room-card')).toHaveCount(2)

  await page.fill('.destination-field input[type="text"]', 'Paris')
  await page.click('.primary-button:has-text("Rechercher")')
  await page.waitForURL('**destination=Paris**')
  await page.waitForSelector('.results-section .room-card')

  await expect(page.locator('.results-section .room-card')).toHaveCount(1)
  await expect(page.locator('.room-title')).toContainText('Studio Parisien')
})

test('Consultation des détails depuis les résultats affiche la bonne annonce', async ({ page }) => {
  await routeMockApi(page)

  await page.goto('/explore')
  await page.click('.results-section .room-card:has-text("Studio Parisien")')

  await expect(page).toHaveURL(/\/details\/1$/)
  await expect(page.locator('.details-hero h1')).toHaveText('Studio Parisien')
  await expect(page.locator('.location-line')).toContainText('Paris')
  await expect(page.locator('.reviews-section')).toContainText('Super séjour')
})

test('Le bouton Réserver redirige vers l’authentification si non connecté', async ({ page }) => {
  await routeMockApi(page)

  await Promise.all([
    page.waitForResponse(response => response.url().includes('/rooms/2') && response.status() === 200),
    page.goto('/details/2')
  ])

  await expect(page.locator('.details-hero h1')).toHaveText('Maison Lyonnaise')

  await page.click('.details-card .primary-button:has-text("Reserver")')
  await expect(page).toHaveURL(/\/auth\?redirect=\/reserve-room\/2$/)
  await expect(page.locator('.title')).toContainText('Bienvenue')
})
