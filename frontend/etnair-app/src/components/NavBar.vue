<template>
  <nav class="navbar" :class="{ scrolled: isScrolled }">
    <!-- Animated background blur layer -->
    <div class="navbar__bg"></div>

    <!-- Brand -->
    <RouterLink to="/home" class="navbar__brand">
      <div class="brand__icon">
        <img src="../assets/logo.png" alt="Logo" class="brand__img" />
        <span class="brand__pulse"></span>
      </div>
      <span class="brand__name">ETNAIR</span>
    </RouterLink>

    <!-- Desktop links -->
    <div class="navbar__links">
      <RouterLink
        v-for="link in navLinks"
        :key="link.to"
        :to="link.to"
        class="nav__pill"
        :class="{ active: route.path === link.to }"
      >
        <span class="nav__icon" v-html="link.icon"></span>
        <span class="nav__label">{{ link.label }}</span>
        <span v-if="route.path === link.to" class="nav__active-dot"></span>
      </RouterLink>
    </div>

    <!-- Actions -->
    <div class="navbar__actions">
      <RouterLink to="/profil" class="actions__avatar" :class="{ 'has-user': auth.user }">
        <span v-if="auth.user" class="avatar__initials">
          {{ auth.user.firstName?.[0] }}{{ auth.user.lastName?.[0] }}
        </span>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20c1.5-3.5 5-5 7-5s5.5 1.5 7 5" stroke-linecap="round" />
        </svg>
        <span v-if="auth.user" class="avatar__name">{{ auth.user.firstName }}</span>
        <span class="avatar__chevron">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12">
            <path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </RouterLink>
    </div>

    <!-- Mobile hamburger -->
    <button class="hamburger" @click="mobileOpen = !mobileOpen" :class="{ open: mobileOpen }" aria-label="Menu">
      <span></span>
      <span></span>
      <span></span>
    </button>

    <!-- Mobile drawer -->
    <Transition name="drawer">
      <div v-if="mobileOpen" class="mobile-drawer">
        <div class="drawer__header">
          <div class="brand__icon small">
            <img src="../assets/logo.png" alt="Logo" class="brand__img" />
          </div>
          <span class="brand__name">ETNAIR</span>
        </div>

        <div class="drawer__links">
          <RouterLink
            v-for="(link, i) in navLinks"
            :key="link.to"
            :to="link.to"
            class="drawer__link"
            :class="{ active: route.path === link.to }"
            :style="`--i:${i}`"
            @click="mobileOpen = false"
          >
            <span class="nav__icon" v-html="link.icon"></span>
            <span>{{ link.label }}</span>
            <span v-if="route.path === link.to" class="drawer__active-chip">Actif</span>
          </RouterLink>
        </div>

        <RouterLink to="/profil" class="drawer__profil" @click="mobileOpen = false">
          <div class="drawer__avatar">
            <span v-if="auth.user">{{ auth.user.firstName?.[0] }}{{ auth.user.lastName?.[0] }}</span>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="18" height="18">
              <circle cx="12" cy="8" r="4" />
              <path d="M5 20c1.5-3.5 5-5 7-5s5.5 1.5 7 5" stroke-linecap="round" />
            </svg>
          </div>
          <div>
            <p class="drawer__profil-name">{{ auth.user ? `${auth.user.firstName} ${auth.user.lastName}` : 'Mon profil' }}</p>
            <p class="drawer__profil-sub">Voir et modifier mon profil</p>
          </div>
          <span class="drawer__arrow">→</span>
        </RouterLink>
      </div>
    </Transition>

    <!-- Mobile overlay -->
    <Transition name="fade-overlay">
      <div v-if="mobileOpen" class="mobile-overlay" @click="mobileOpen = false"></div>
    </Transition>
  </nav>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const auth = useAuthStore()

const mobileOpen = ref(false)
const isScrolled = ref(false)

function onScroll() {
  isScrolled.value = window.scrollY > 12
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))

const navLinks = [
  {
    to: '/home',
    label: 'Accueil',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
      <path d="M3 10.5 12 3l9 7.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M5.5 9.5V21h13V9.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`,
  },
  {
    to: '/explore',
    label: 'Explorer',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.35-4.35" stroke-linecap="round" />
    </svg>`,
  },
  {
    to: '/favorites',
    label: 'Favoris',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
      <path d="M12 20s-6.5-4.35-8.5-7.05C1.5 10.5 3 7 6.5 7c1.8 0 3.1 1 5.5 3 2.4-2 3.7-3 5.5-3 3.5 0 5 3.5 2.5 5.95C18.5 15.65 12 20 12 20Z" stroke-linejoin="round" />
    </svg>`,
  },
  {
    to: '/add-room',
    label: 'Devenir Hôte',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
      <line x1="12" y1="5" x2="12" y2="19"/>
      <line x1="5" y1="12" x2="19" y2="12"/>
    </svg>`,
  },
  {
    to: '/mon-espace',
    label: 'Mon espace',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
      <path d="M3 11.5 12 4l9 7.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M6.5 10.5V20h11V10.5" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M9.5 20v-5h5v5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>`,
  },
]
</script>

<style scoped>
/* ─── KEYFRAMES ──────────────────────────────────────────────────────────── */
@keyframes navbar-in {
  from { opacity: 0; transform: translateY(-100%); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes brand-pulse {
  0%, 100% { transform: scale(1);   opacity: 0.5; }
  50%       { transform: scale(1.8); opacity: 0; }
}

@keyframes active-dot-in {
  from { transform: scale(0); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}

@keyframes drawer-link-in {
  from { opacity: 0; transform: translateX(-16px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes shimmer {
  0%   { background-position: 200% center; }
  100% { background-position: -200% center; }
}

/* ─── NAVBAR BASE ────────────────────────────────────────────────────────── */
.navbar {
  position: sticky;
  top: 0;
  z-index: 200;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 12px 24px;
  animation: navbar-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  transition: padding 0.3s ease;
}

/* background layer with blur */
.navbar__bg {
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(124, 58, 237, 0.1);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.04);
  transition: background 0.3s ease, box-shadow 0.3s ease;
  z-index: -1;
}

.navbar.scrolled .navbar__bg {
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 4px 24px rgba(76, 29, 149, 0.1);
  border-bottom-color: rgba(124, 58, 237, 0.16);
}

/* ─── BRAND ──────────────────────────────────────────────────────────────── */
.navbar__brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
  text-decoration: none;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.navbar__brand:hover { transform: scale(1.04); }

.brand__icon {
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 0.85rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  position: relative;
  box-shadow: 0 4px 14px rgba(124, 58, 237, 0.35);
  transition: box-shadow 0.3s ease;
  flex-shrink: 0;
}

.brand__icon:hover {
  box-shadow: 0 6px 20px rgba(124, 58, 237, 0.5);
}

.brand__img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: inherit;
  transform: scale(1.1);
}

.brand__icon svg {
  width: 1.3rem;
  height: 1.3rem;
  position: relative;
  z-index: 1;
}

.brand__icon.small {
  width: 2rem;
  height: 2rem;
  border-radius: 0.65rem;
}

.brand__icon.small svg { width: 1.1rem; height: 1.1rem; }

/* pulse ring on brand icon */
.brand__pulse {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 2px solid #7c3aed;
  animation: brand-pulse 2.4s ease-out infinite;
}

.brand__name {
  font-size: 1.1rem;
  font-weight: 700;
  color: #4c1d95;
  letter-spacing: -0.01em;
  background: linear-gradient(135deg, #4c1d95, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* ─── NAV LINKS ──────────────────────────────────────────────────────────── */
.navbar__links {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.3rem;
}

.nav__pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.9rem;
  border-radius: 999px;
  color: #6b7280;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.88rem;
  position: relative;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease;
}

.nav__pill:hover {
  background: #f3f4f6;
  color: #4c1d95;
  transform: translateY(-1px);
}

.nav__pill.active {
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(124, 58, 237, 0.28);
}

.nav__pill.active .nav__icon { color: #ffffff; }

.nav__pill.active:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(124, 58, 237, 0.36);
}

/* shimmer on active pill */
.nav__pill.active::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%);
  background-size: 200% 100%;
  background-position: 200% center;
  pointer-events: none;
}

.nav__pill.active:hover::before {
  animation: shimmer 0.6s ease forwards;
}

.nav__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: inherit;
  flex-shrink: 0;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.nav__pill:hover .nav__icon { transform: scale(1.15); }

.nav__label { white-space: nowrap; }

/* active dot underline */
.nav__active-dot {
  position: absolute;
  bottom: -1px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.7);
  animation: active-dot-in 0.3s ease both;
}

/* ─── AVATAR ─────────────────────────────────────────────────────────────── */
.navbar__actions { flex-shrink: 0; }

.actions__avatar {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 1.5px solid rgba(124, 58, 237, 0.2);
  border-radius: 999px;
  background: #ffffff;
  color: #111827;
  text-decoration: none;
  padding: 0.45rem 0.75rem 0.45rem 0.45rem;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.actions__avatar:hover {
  border-color: #7c3aed;
  box-shadow: 0 4px 14px rgba(124, 58, 237, 0.16);
  transform: translateY(-1px);
}

.avatar__initials {
  width: 1.8rem;
  height: 1.8rem;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 800;
  flex-shrink: 0;
}

.avatar__name {
  font-size: 0.88rem;
  font-weight: 700;
  color: #111827;
  white-space: nowrap;
}

.avatar__chevron {
  color: #9ca3af;
  display: inline-flex;
  transition: transform 0.2s ease;
}

.actions__avatar:hover .avatar__chevron { transform: rotate(180deg); }

/* ─── HAMBURGER ──────────────────────────────────────────────────────────── */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  width: 2.4rem;
  height: 2.4rem;
  border: 1.5px solid rgba(124, 58, 237, 0.2);
  border-radius: 10px;
  background: #ffffff;
  cursor: pointer;
  padding: 0;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  flex-shrink: 0;
  z-index: 300;
}

.hamburger:hover {
  border-color: #7c3aed;
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.16);
}

.hamburger span {
  display: block;
  width: 16px;
  height: 2px;
  background: #4c1d95;
  border-radius: 2px;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease, width 0.3s ease;
  transform-origin: center;
}

.hamburger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.hamburger.open span:nth-child(2) { opacity: 0; width: 0; }
.hamburger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* ─── MOBILE OVERLAY ─────────────────────────────────────────────────────── */
.mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(17, 24, 39, 0.35);
  backdrop-filter: blur(2px);
  z-index: 250;
}

.fade-overlay-enter-active,
.fade-overlay-leave-active { transition: opacity 0.25s ease; }
.fade-overlay-enter-from,
.fade-overlay-leave-to { opacity: 0; }

/* ─── MOBILE DRAWER ──────────────────────────────────────────────────────── */
.mobile-drawer {
  position: absolute;
  top: 100%;
  right: 1.5rem;
  width: 280px;
  background: #ffffff;
  z-index: 260;
  display: flex;
  flex-direction: column;
  gap: 0;
  box-shadow: 0 10px 40px rgba(76, 29, 149, 0.2);
  border: 1px solid rgba(124, 58, 237, 0.1);
  border-radius: 20px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.drawer-enter-active { 
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); 
}
.drawer-leave-active { 
  transition: all 0.2s ease; 
}
.drawer-enter-from,
.drawer-leave-to { 
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
  transform-origin: top right;
}

.drawer__header {
  display: none;
}

.drawer__links {
  display: flex;
  flex-direction: column;
  padding: 0.75rem 0.75rem;
  gap: 0.25rem;
  flex: 1;
}

.drawer__link {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.9rem 1rem;
  border-radius: 14px;
  color: #4b5563;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.95rem;
  transition: background 0.2s ease, color 0.2s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  animation: drawer-link-in 0.3s calc(var(--i, 0) * 0.06s) ease both;
}

.drawer__link:hover {
  background: #f5f3ff;
  color: #7c3aed;
  transform: translateX(4px);
}

.drawer__link.active {
  background: linear-gradient(135deg, #ede9fe, #f5f3ff);
  color: #7c3aed;
}

.drawer__active-chip {
  margin-left: auto;
  background: #7c3aed;
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 800;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
}

.drawer__profil {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 1.2rem 1rem;
  border-top: 1px solid rgba(124, 58, 237, 0.08);
  text-decoration: none;
  background: #faf5ff;
  transition: background 0.2s ease;
}

.drawer__profil:hover { background: #f5f0ff; }

.drawer__avatar {
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 800;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.3);
}

.drawer__profil-name {
  font-weight: 700;
  font-size: 0.9rem;
  color: #111827;
}

.drawer__profil-sub {
  font-size: 0.78rem;
  color: #9ca3af;
  margin-top: 0.1rem;
}

.drawer__arrow {
  margin-left: auto;
  color: #7c3aed;
  font-size: 1.1rem;
  transition: transform 0.2s ease;
}

.drawer__profil:hover .drawer__arrow { transform: translateX(4px); }

/* ─── RESPONSIVE ─────────────────────────────────────────────────────────── */
@media (max-width: 1200px) {
  .navbar__links { 
    display: none !important; 
  }
  .navbar__actions { display: none; }
  .hamburger { display: flex; }

  .navbar {
    padding: 12px 16px;
    justify-content: space-between;
  }
}

@media (min-width: 1201px) {
  .hamburger { display: none; }
}
</style>
