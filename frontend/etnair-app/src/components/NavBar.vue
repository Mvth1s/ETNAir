<template>
  <nav class="navbar">
    <div class="navbar-brand">ETNAir Tester</div>
    <div class="navbar-links">
      <RouterLink to="/home">Home</RouterLink>
      <RouterLink to="/explore">Explore</RouterLink>
      <RouterLink to="/favorites">Favorites</RouterLink>
      <RouterLink to="/add-room">AddRoom</RouterLink>
      <RouterLink to="/profil">Profil</RouterLink>
    </div>
    <div class="navbar-token">
      <span v-if="auth.token" class="badge green">🟢 Authentifié</span>
      <span v-else class="badge red">🔴 Non connecté</span>
    </div>
  </nav>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
</script>

<style scoped>
</style>