import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import client from '../../src/api/client'
import { useAuthStore } from '../../src/stores/auth'

vi.mock('../../src/api/client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(() => Promise.resolve({ data: { firstName: 'Jean', lastName: 'Dupont' } }))
  }
}))

describe('Auth Store - JWT handling', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    client.post.mockReset()
    client.get.mockReset().mockResolvedValue({ data: { firstName: 'Jean', lastName: 'Dupont' } })
  })

  it('login stocke le token et le payload utilisateur', async () => {
    const payload = { id: 7, exp: Math.floor(Date.now() / 1000) + 3600 }
    const token = `h.${Buffer.from(JSON.stringify(payload)).toString('base64')}.s`

    client.post.mockResolvedValue({ data: { token } })
    client.get.mockResolvedValue({ data: { firstName: 'Jean', lastName: 'Dupont' } })

    const store = useAuthStore()
    await store.login('test@example.com', 'password')

    expect(store.token).toBe(token)
    expect(store.user.id).toBe(7)
    expect(client.post).toHaveBeenCalledWith('/auth/login', { email: 'test@example.com', password: 'password' })
  })

  it('init récupère le token depuis localStorage et initialise le user', async () => {
    const payload = { id: 9, exp: Math.floor(Date.now() / 1000) + 3600 }
    const token = `h.${Buffer.from(JSON.stringify(payload)).toString('base64')}.s`
    localStorage.setItem('token', token)

    const store = useAuthStore()
    await store.init()

    expect(store.token).toBe(token)
    expect(store.user.id).toBe(9)
  })
})
