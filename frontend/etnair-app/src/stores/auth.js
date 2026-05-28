import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import client from '../api/client'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null)

  const user = ref(null)

  const isAuthenticated = computed(() => !!token.value)

  function init() {
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      try {
        const payload = JSON.parse(atob(savedToken.split('.')[1]))
        const isExpired = payload.exp < Math.floor(Date.now() / 1000)
        if (!isExpired) {
          token.value = savedToken
          user.value = payload
        } else {
          localStorage.removeItem('token')
          token.value = null
        }
      } catch {
        localStorage.removeItem('token')
        token.value = null
      }
    }
  }

  function setToken(newToken) {
    token.value = newToken
    localStorage.setItem('token', newToken)
    try {
      user.value = JSON.parse(atob(newToken.split('.')[1]))
    } catch {
      user.value = null
    }
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  async function login(email, password) {
    const res = await client.post('/auth/login', { email, password })
    setToken(res.data.token)
    return res.data
  }

  async function register(name, email, password, userType) {
    const res = await client.post('/auth/register', { name, email, password, userType })
    return res.data
  }

  return { token, user, isAuthenticated, init, login, register, logout }
})