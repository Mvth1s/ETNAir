<template>
  <div class="view">
    <div class="cards">
      <div class="card">
        <h2>All Rooms</h2>
        <button class="full-btn" @click="fetchRooms" :disabled="loading">Load rooms</button>
        <JsonViewer :data="listResponse" />
      </div>

      <div class="card">
        <h2>Create Room</h2>
        <form @submit.prevent="createRoom">
          <input v-model="form.title" placeholder="Title" required />
          <textarea v-model="form.description" placeholder="Description" rows="4"></textarea>
          <input v-model="form.price" type="number" step="0.01" placeholder="Price" required />
          <button type="submit" :disabled="loading">Create Room</button>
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
const form = ref({ title: '', description: '', price: '' })

async function fetchRooms() {
  loading.value = true
  try {
    const res = await client.get('/listings')
    listResponse.value = res.data
  } catch (e) {
    listResponse.value = e.response?.data || { error: e.message }
  }
  loading.value = false
}

async function createRoom() {
  loading.value = true
  try {
    const payload = { ...form.value, price: parseFloat(form.value.price) }
    const res = await client.post('/listings', payload)
    createResponse.value = res.data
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

input, textarea, button.full-btn {
  background: #0f0f0f;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  padding: 0.6rem 1rem;
  color: #e0e0e0;
  font-size: 0.9rem;
}

textarea {
  resize: vertical;
}

input:focus, textarea:focus {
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
