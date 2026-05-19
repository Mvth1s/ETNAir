<template>
  <nav class="navbar">
    <div class="navbar-brand">ETNAir Tester</div>
    <div class="navbar-links">
      <RouterLink to="/auth">Auth</RouterLink>
      <RouterLink to="/users">Users</RouterLink>
      <RouterLink to="/rooms">Rooms</RouterLink>
      <RouterLink to="/bookings">Bookings</RouterLink>
      <RouterLink to="/comments">Comments</RouterLink>
      <RouterLink to="/availabilities">Availabilities</RouterLink>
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
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  height: 60px;
  background: #1a1a1a;
  border-bottom: 1px solid #2a2a2a;
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-brand {
  font-size: 1.1rem;
  font-weight: 700;
  color: #ff6b6b;
}

.navbar-links {
  display: flex;
  gap: 1.5rem;
}

.navbar-links a {
  color: #aaa;
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.2s;
}

.navbar-links a:hover,
.navbar-links a.router-link-active {
  color: #ff6b6b;
}

.badge {
  font-size: 0.8rem;
  padding: 4px 10px;
  border-radius: 20px;
}

.badge.green { background: #1a3a1a; color: #4caf50; }
.badge.red { background: #3a1a1a; color: #ff6b6b; }
</style>