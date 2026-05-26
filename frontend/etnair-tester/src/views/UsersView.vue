<template>
  <div class="view">
    <div class="cards">
      <div class="card">
        <h2>All Users</h2>
        <button class="full-btn" @click="fetchUsers" :disabled="loading">Load users</button>
        <JsonViewer :data="listResponse" />
      </div>

      <div class="card">
        <h2>Create User</h2>
        <form @submit.prevent="createUser">
          <input v-model="form.name" placeholder="Nom complet" required />
          <input v-model="form.email" type="email" placeholder="Email" required />
          <input v-model="form.password" type="password" placeholder="Mot de passe" required />
          <select v-model="form.userType">
            <option value="client">Client</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" :disabled="loading">Create User</button>
        </form>
        <JsonViewer :data="createResponse" />
        <button v-if="auth.token" class="btn-logout" @click="auth.logout()">Se déconnecter</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import client from '../api/client'
import JsonViewer from '../components/JsonViewer.vue'

const auth = useAuthStore()
const loading = ref(false)
const listResponse = ref(null)
const createResponse = ref(null)
const form = ref({ name: '', email: '', password: '', userType: 'client' })

async function fetchUsers() {
  loading.value = true
  try {
    const res = await client.get('/users')
    listResponse.value = res.data
  } catch (e) {
    listResponse.value = e.response?.data || { error: e.message }
  }
  loading.value = false
}

async function createUser() {
  loading.value = true
  try {
    const res = await auth.register(
      form.value.name,
      form.value.email,
      form.value.password,
      form.value.userType
    )
    createResponse.value = res
  } catch (e) {
    createResponse.value = e.response?.data || { error: e.message }
  }
  loading.value = false
}
</script>

<style scoped>
.view {
  padding: 2rem;
}

.cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  max-width: 900px;
  margin: 0 auto;
}

.card {
  background: #1a1a1a;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

h2 {
  color: #ff6b6b;
  font-size: 1.1rem;
}

form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

input, select, button.full-btn {
  background: #0f0f0f;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  padding: 0.6rem 1rem;
  color: #e0e0e0;
  font-size: 0.9rem;
}

input:focus, select:focus {
  outline: none;
  border-color: #ff6b6b;
}

button[type="submit"], .full-btn {
  background: #ff6b6b;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.65rem;
  cursor: pointer;
  font-weight: 600;
  transition: opacity 0.2s;
}

button[type="submit"]:hover, .full-btn:hover { opacity: 0.85; }
button[type="submit"]:disabled, .full-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-logout {
  background: transparent;
  border: 1px solid #ff6b6b;
  color: #ff6b6b;
  border-radius: 8px;
  padding: 0.5rem;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-logout:hover { background: #3a1a1a; }
</style>
