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
</style>