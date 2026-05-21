import { defineStore } from 'pinia'
import { ref } from 'vue'
import client from '../api/client'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || null)

  function setToken(newToken) {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  function logout() {
    token.value = null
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

  return { token, login, register, logout }
})