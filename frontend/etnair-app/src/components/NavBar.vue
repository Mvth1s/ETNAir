<template>
  <nav class="navbar">
    <div class="navbar__brand">
      <div class="brand__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M3 10.5 12 3l9 7.5" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M5.5 9.5V21h13V9.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <span class="brand__name">StayNest</span>
    </div>

    <div class="navbar__links">
      <RouterLink to="/home" class="nav__pill" :class="{ active: route.path === '/home' }">
        <span class="nav__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 10.5 12 3l9 7.5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M5.5 9.5V21h13V9.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span>Accueil</span>
      </RouterLink>

      <RouterLink to="/explore" class="nav__pill" :class="{ active: route.path === '/explore' }">
        <span class="nav__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="6" />
            <path d="m20 20-4.35-4.35" stroke-linecap="round" />
          </svg>
        </span>
        <span>Explorer</span>
      </RouterLink>

      <RouterLink to="/favorites" class="nav__pill" :class="{ active: route.path === '/favorites' }">
        <span class="nav__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 20s-6.5-4.35-8.5-7.05C1.5 10.5 3 7 6.5 7c1.8 0 3.1 1 5.5 3 2.4-2 3.7-3 5.5-3 3.5 0 5 3.5 2.5 5.95C18.5 15.65 12 20 12 20Z" stroke-linejoin="round" />
          </svg>
        </span>
        <span>Favoris</span>
      </RouterLink>

      <RouterLink to="/add-room" class="nav__pill" :class="{ active: route.path === '/add-room' }">
        <span class="nav__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </span>
        <span>Devenir Hôte</span>
      </RouterLink>

      <RouterLink to="/mon-espace" class="nav__pill" :class="{ active: route.path === '/mon-espace' }">
        <span class="nav__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 11.5 12 4l9 7.5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M6.5 10.5V20h11V10.5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M9.5 20v-5h5v5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span>Mon espace</span>
      </RouterLink>
    </div>

    <div class="navbar__actions">
      <RouterLink to="/profil" class="actions__avatar">
        <span v-if="auth.user" class="avatar__name">{{ auth.user.name }}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20c1.5-3.5 5-5 7-5s5.5 1.5 7 5" stroke-linecap="round" />
        </svg>
      </RouterLink>
    </div>
  </nav>
</template>

<script setup>
import { useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const auth = useAuthStore()
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 16px 24px;
  background: #ffffff;
  border-bottom: 1px solid rgba(124, 58, 237, 0.12);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.04);
}

.navbar__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
}

.brand__icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.9rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #7c3aed;
  color: #ffffff;
}

.brand__icon svg {
  width: 1.4rem;
  height: 1.4rem;
}

.brand__name {
  font-size: 1.1rem;
  font-weight: 800;
  color: #7c3aed;
  letter-spacing: -0.02em;
}

.navbar__links {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.nav__pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.7rem 1rem;
  border-radius: 999px;
  color: #6b7280;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.95rem;
  transition: background-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.nav__pill:hover {
  background: #f3f4f6;
  color: #111827;
}

.nav__pill.active {
  background: #7c3aed;
  color: #ffffff;
}

.nav__pill.active .nav__icon {
  color: #ffffff;
}

.nav__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  color: #6b7280;
}

.nav__icon svg {
  width: 1rem;
  height: 1rem;
}

.navbar__actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-shrink: 0;
}

.actions__avatar {
  border: 1px solid rgba(124, 58, 237, 0.18);
  border-radius: 999px;
  background: #ffffff;
  color: #111827;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  min-width: 2rem;
  height: 2.5rem;
  padding: 0 0.75rem;
  gap: 0rem;
}

.actions__avatar svg {
  width: 1.15rem;
  height: 1.15rem;
  flex-shrink: 0;
}

.avatar__name {
  font-size: 0.9rem;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
}

@media (max-width: 900px) {
  .navbar {
    flex-wrap: wrap;
    justify-content: center;
  }

  .navbar__brand {
    width: 100%;
    justify-content: center;
  }

  .navbar__links {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 640px) {
  .navbar {
    padding: 14px 16px;
  }

  .navbar__links {
    gap: 0.5rem;
  }

  .nav__pill {
    padding: 0.65rem 0.85rem;
    font-size: 0.9rem;
  }
}
</style>