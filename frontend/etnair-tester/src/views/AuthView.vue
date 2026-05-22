<template>
  <div class="view">
    <div class="cards">

      <!-- REGISTER -->
      <div class="card">
        <h2>Register</h2>
        <form @submit.prevent="handleRegister">
          <input v-model="reg.name" placeholder="Nom complet" required />
          <input v-model="reg.email" type="email" placeholder="Email" required />
          <input v-model="reg.password" type="password" placeholder="Mot de passe" required />
          <select v-model="reg.userType">
            <option value="client">Client</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" :disabled="loading">Register</button>
        </form>
        <JsonViewer :data="regResponse" />
      </div>

      <!-- LOGIN -->
      <div class="card">
        <h2>Login</h2>
        <form @submit.prevent="handleLogin">
          <input v-model="log.email" type="email" placeholder="Email" required />
          <input v-model="log.password" type="password" placeholder="Mot de passe" required />
          <button type="submit" :disabled="loading">Login</button>
        </form>
        <JsonViewer :data="logResponse" />

        <button v-if="auth.token" class="btn-logout" @click="auth.logout()">
          Se déconnecter
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import JsonViewer from '../components/JsonViewer.vue'

const auth = useAuthStore()
const loading = ref(false)

const reg = ref({ name: '', email: '', password: '', userType: 'client' })
const log = ref({ email: '', password: '' })
const regResponse = ref(null)
const logResponse = ref(null)

async function handleRegister() {
  loading.value = true
  try {
    regResponse.value = await auth.register(reg.value.name, reg.value.email, reg.value.password, reg.value.userType)
  } catch (e) {
    regResponse.value = e.response?.data || { error: e.message }
  }
  loading.value = false
}

async function handleLogin() {
  loading.value = true
  try {
    logResponse.value = await auth.login(log.value.email, log.value.password)
  } catch (e) {
    logResponse.value = e.response?.data || { error: e.message }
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

input, select {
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

button[type="submit"] {
  background: #ff6b6b;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.65rem;
  cursor: pointer;
  font-weight: 600;
  transition: opacity 0.2s;
}

button[type="submit"]:hover { opacity: 0.85; }
button[type="submit"]:disabled { opacity: 0.5; cursor: not-allowed; }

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