<template>
  <div class="view">
    <div class="cards">
      <div class="card">
        <h2>All Reviews</h2>
        <button class="full-btn" @click="fetchComments" :disabled="loading">Load reviews</button>
        <JsonViewer :data="listResponse" />
      </div>

      <div class="card">
        <h2>Create Review</h2>
        <form @submit.prevent="createComment">
          <textarea v-model="form.content" placeholder="Comment content" rows="4" required></textarea>
          <input v-model="form.rate" type="number" min="1" max="5" placeholder="Rate (1-5)" required />
          <input v-model="form.roomId" type="number" placeholder="Room ID" required />
          <input v-model="form.bookingId" type="number" placeholder="Booking ID (optional)" />
          <button type="submit" :disabled="loading">Create Review</button>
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
const form = ref({ content: '', rate: '', roomId: '', bookingId: '' })

async function fetchComments() {
  loading.value = true
  try {
    const res = await client.get('/reviews')
    listResponse.value = res.data
  } catch (e) {
    listResponse.value = e.response?.data || { error: e.message }
  }
  loading.value = false
}

async function createComment() {
  loading.value = true
  try {
    const payload = {
      content: form.value.content,
      rate: parseInt(form.value.rate, 10),
      roomId: parseInt(form.value.roomId, 10),
      bookingId: form.value.bookingId ? parseInt(form.value.bookingId) : undefined
    }
    const res = await client.post('/reviews', payload)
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

textarea, input, button.full-btn {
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

textarea:focus, input:focus {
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
