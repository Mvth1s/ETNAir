<template>
  <div class="home-page">
    <section class="hero-section">
      <div class="hero-overlay"></div>
      <div class="hero-particles">
        <span v-for="i in 12" :key="i" class="particle" :style="`--i:${i}`"></span>
      </div>
      <div class="hero-content">
        <p class="eyebrow">ETNAIR</p>
        <h1>Trouvez votre lieu idéal</h1>
        <p class="hero-subtitle">
          Découvrez des logements uniques et réservez votre prochaine escapade en quelques clics.
        </p>

        <form class="search-card" @submit.prevent="handleSearch">
          <div class="search-grid">
            <label class="field">
              <span class="field-label">Destination</span>
              <div class="input-wrap">
                <span class="input-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <input v-model="search.destination" type="text" placeholder="Où allez-vous ?" />
              </div>
            </label>

            <label class="field">
              <span class="field-label">Début</span>
              <div class="input-wrap">
                <span class="input-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" />
                  </svg>
                </span>
                <input v-model="search.arrival" type="date" />
              </div>
            </label>

            <label class="field">
              <span class="field-label">Fin</span>
              <div class="input-wrap">
                <span class="input-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" />
                  </svg>
                </span>
                <input v-model="search.departure" type="date" />
              </div>
            </label>

            <label class="field">
              <span class="field-label">Voyageurs</span>
              <div class="input-wrap">
                <span class="input-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </span>
                <input v-model.number="search.guests" type="number" min="1" placeholder="1 voyageur" />
              </div>
            </label>
          </div>

          <button type="submit" class="search-button">
            <span class="button-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </span>
            Rechercher
          </button>

          <p v-if="searchMessage" class="search-message">{{ searchMessage }}</p>
        </form>
      </div>
    </section>

    <section class="benefits-section">
      <div class="section-header">
        <p class="section-kicker">Pourquoi choisir ETNAIR ?</p>
      </div>

      <div class="benefits-grid">
        <article class="benefit-card" v-for="(card, i) in benefitCards" :key="i" :style="`--delay:${i * 0.1}s`">
          <div class="benefit-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="card.icon"></svg>
          </div>
          <h3>{{ card.title }}</h3>
          <p>{{ card.desc }}</p>
        </article>
      </div>
    </section>

    <section v-if="rooms.length >= 3" class="listings-section">
      <div class="section-header">
        <p class="section-kicker">Recommandés pour vous</p>
      </div>
      <div class="listing-grid">
        <RoomCard v-for="room in recommendedRooms" :key="room.id" :room="room" />
      </div>
    </section>

    <section class="host-section">
      <div class="host-card">
        <div class="host-card-glow"></div>
        <div>
          <p class="section-kicker">Gérez votre logement</p>
          <h2>Publiez votre chambre et laissez les voyageurs réserver facilement</h2>
          <p class="host-copy">
            Créez votre annonce, attirez des voyageurs et transformez votre espace en source de revenus.
          </p>
        </div>
        <button class="host-button" @click="goToAddRoom">Devenir hôte</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import client from '../api/client'
import RoomCard from '../components/RoomCard.vue'

const router = useRouter()
const rooms = ref([])

const benefitCards = [
  {
    title: 'Paiement sécurisé',
    desc: 'Vos transactions sont protégées et sécurisées.',
    icon: '<path d="M12 3 4 7l8 4 8-4-8-4Z"/><path d="M4 12l8 4 8-4"/><path d="M4 17l8 4 8-4"/>',
  },
  {
    title: 'Meilleurs prix',
    desc: 'Trouvez les meilleures offres du marché.',
    icon: '<path d="M3 3v18h18"/><path d="M7 15v-4"/><path d="M12 15V8"/><path d="M17 15v-2"/>',
  },
  {
    title: 'Support 24/7',
    desc: 'Notre équipe est disponible à tout moment.',
    icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  },
  {
    title: 'Hôtes vérifiés',
    desc: 'Tous nos hôtes sont certifiés et vérifiés.',
    icon: '<path d="M20 6 9 17l-5-5"/>',
  },
]

const recommendedRooms = computed(() => {
  return [...rooms.value]
    .sort((a, b) => {
      const rateA = Number(a.averageRate || 0)
      const rateB = Number(b.averageRate || 0)
      if (rateB !== rateA) return rateB - rateA
      return (b.availableDays || 0) - (a.availableDays || 0)
    })
    .slice(0, 3)
})

async function fetchRooms() {
  try {
    const response = await client.get('/rooms')
    const reviewsResponse = await client.get('/reviews')
    const reviewCounts = reviewsResponse.data.reduce((acc, review) => {
      acc[review.roomId] = (acc[review.roomId] || 0) + 1
      return acc
    }, {})
    rooms.value = response.data.map((room) => ({
      ...room,
      picture: `https://picsum.photos/seed/${room.id}/900/700`,
      city: room.city,
      country: 'France',
      reviewCount: reviewCounts[room.id] || 0,
      averageRate: room.rate || 0,
    }))
  } catch (error) {
    console.error('Failed to fetch rooms:', error)
  }
}

onMounted(() => { fetchRooms() })

const search = ref({ destination: '', arrival: '', departure: '', guests: 1 })
const searchMessage = ref('')

function handleSearch() {
  const destination = search.value.destination || 'votre prochaine destination'
  const guests = search.value.guests || 1
  searchMessage.value = `Recherche préparée pour ${destination} pour ${guests} voyageur${guests > 1 ? 's' : ''}.`
  router.push({
    path: '/explore',
    query: {
      destination: search.value.destination || '',
      arrival: search.value.arrival || '',
      departure: search.value.departure || '',
      guests: String(search.value.guests || 1),
    },
  })
}

function goToAddRoom() {
  router.push('/add-room')
}
</script>

<style scoped>
/* ─── KEYFRAMES ──────────────────────────────────────────────────────────── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(28px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50%       { transform: translateY(-18px) scale(1.08); }
}

@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}

@keyframes pulse-ring {
  0%   { transform: scale(1);    opacity: 0.6; }
  100% { transform: scale(1.55); opacity: 0;   }
}

@keyframes slide-in-card {
  from { opacity: 0; transform: translateY(40px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0)    scale(1);    }
}

@keyframes glow-rotate {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

@keyframes particle-drift {
  0%   { transform: translate(0, 0) scale(1);    opacity: 0; }
  20%  { opacity: 0.7; }
  80%  { opacity: 0.4; }
  100% { transform: translate(var(--dx), var(--dy)) scale(0.3); opacity: 0; }
}

/* ─── BASE ───────────────────────────────────────────────────────────────── */
.home-page {
  background: #f8f7fb;
  color: #111827;
}

/* ─── HERO ───────────────────────────────────────────────────────────────── */
.hero-section {
  position: relative;
  min-height: 78vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 1.5rem;
  background-image: url('https://picsum.photos/seed/hero/1600/900');
  background-size: cover;
  background-position: center;
  overflow: hidden;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(237, 233, 254, 0.78), rgba(255, 255, 255, 0.58));
  animation: fadeIn 1s ease both;
}

/* floating particles */
.hero-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.particle {
  position: absolute;
  width: calc(6px + (var(--i) * 3px));
  height: calc(6px + (var(--i) * 3px));
  border-radius: 50%;
  background: radial-gradient(circle, #a78bfa, #7c3aed);
  opacity: 0;
  left: calc((var(--i) * 8.33%) - 4%);
  top: calc(20% + (var(--i) * 5%));
  --dx: calc((var(--i) * 11px) - 60px);
  --dy: calc(-80px - (var(--i) * 12px));
  animation: particle-drift calc(4s + (var(--i) * 0.4s)) ease-in-out infinite;
  animation-delay: calc(var(--i) * 0.35s);
}

.hero-content {
  position: relative;
  z-index: 1;
  width: min(1120px, 100%);
  text-align: center;
}

.eyebrow {
  color: #7c3aed;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-weight: 800;
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
  animation: fadeUp 0.6s ease both;
}

.hero-content h1 {
  font-size: clamp(2.3rem, 2.8vw, 3.1rem);
  line-height: 1.05;
  color: #4c1d95;
  margin-bottom: 0.9rem;
  animation: fadeUp 0.6s 0.15s ease both;

  /* shimmer sweep on load */
  background: linear-gradient(90deg, #4c1d95 30%, #a78bfa 50%, #4c1d95 70%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: fadeUp 0.6s 0.15s ease both, shimmer 3s 1s linear forwards;
}

.hero-subtitle {
  max-width: 720px;
  margin: 0 auto 1.8rem;
  color: #4b5563;
  font-size: 1.05rem;
  animation: fadeUp 0.6s 0.3s ease both;
}

/* ─── SEARCH CARD ────────────────────────────────────────────────────────── */
.search-card {
  background: rgba(255, 255, 255, 0.97);
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow:
    0 24px 60px rgba(76, 29, 149, 0.18),
    0 0 0 1px rgba(124, 58, 237, 0.08);
  text-align: left;
  animation: slide-in-card 0.7s 0.45s ease both;
  transition: box-shadow 0.3s ease;
}

.search-card:hover {
  box-shadow:
    0 32px 72px rgba(76, 29, 149, 0.22),
    0 0 0 1px rgba(124, 58, 237, 0.14);
}

.search-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.field-label {
  font-size: 0.9rem;
  font-weight: 700;
  color: #111827;
}

.input-wrap {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.85rem 0.95rem;
  border: 1.5px solid #e5e7eb;
  border-radius: 14px;
  background: #ffffff;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease;
}

.input-wrap:focus-within {
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  transform: translateY(-1px);
}

.input-icon {
  width: 1.1rem;
  height: 1.1rem;
  color: #7c3aed;
  display: inline-flex;
  flex-shrink: 0;
  transition: transform 0.3s ease;
}

.input-wrap:focus-within .input-icon {
  transform: scale(1.2);
}

.input-icon svg { width: 100%; height: 100%; }

.field input {
  width: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: #111827;
  font-size: 0.95rem;
}

.field input::placeholder { color: #9ca3af; }

/* ─── SEARCH BUTTON ──────────────────────────────────────────────────────── */
.search-button {
  margin-top: 1rem;
  width: 100%;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  padding: 0.95rem 1rem;
  font-size: 1rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

/* ripple shine on hover */
.search-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%);
  background-size: 200% 100%;
  background-position: 200% center;
  transition: background-position 0.5s ease;
}

.search-button:hover::before {
  background-position: -200% center;
}

.search-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 32px rgba(124, 58, 237, 0.32);
}

.search-button:active {
  transform: translateY(0);
  box-shadow: 0 6px 16px rgba(124, 58, 237, 0.22);
}

.button-icon { width: 1rem; height: 1rem; display: inline-flex; }
.button-icon svg { width: 100%; height: 100%; }

.search-message {
  margin-top: 0.85rem;
  color: #4b5563;
  font-size: 0.95rem;
  animation: fadeUp 0.4s ease both;
}

/* ─── SECTIONS ───────────────────────────────────────────────────────────── */
.benefits-section,
.listings-section {
  padding: 4rem 1.5rem;
  background: #ffffff;
}

.section-header {
  width: min(1120px, 100%);
  margin: 0 auto 2rem;
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  align-items: end;
}

.section-kicker {
  color: #7c3aed;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-weight: 800;
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
  position: relative;
  display: inline-block;
}

/* animated underline on kicker */
.section-kicker::after {
  content: '';
  position: absolute;
  bottom: -3px;
  left: 0;
  width: 0;
  height: 2px;
  background: #7c3aed;
  border-radius: 2px;
  transition: width 0.4s ease;
}

.section-header:hover .section-kicker::after {
  width: 100%;
}

/* ─── BENEFIT CARDS ──────────────────────────────────────────────────────── */
.benefits-grid {
  width: min(1120px, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.2rem;
}

.benefit-card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  padding: 2rem 1.4rem;
  text-align: center;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.05);
  transition:
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.3s ease,
    border-color 0.3s ease;
  animation: fadeUp 0.5s calc(var(--delay, 0s) + 0.2s) ease both;
}

.benefit-card:hover {
  transform: translateY(-6px) scale(1.02);
  box-shadow: 0 20px 40px rgba(124, 58, 237, 0.13);
  border-color: #c4b5fd;
}

.benefit-icon {
  width: 3.2rem;
  height: 3.2rem;
  margin: 0 auto 1rem;
  border-radius: 1rem;
  background: #ede9fe;
  color: #7c3aed;
  display: grid;
  place-items: center;
  position: relative;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.3s ease;
}

/* pulse ring on hover */
.benefit-icon::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 2px solid #7c3aed;
  opacity: 0;
  transform: scale(1);
}

.benefit-card:hover .benefit-icon::after {
  animation: pulse-ring 0.6s ease forwards;
}

.benefit-card:hover .benefit-icon {
  transform: scale(1.15) rotate(-4deg);
  background: #ddd6fe;
}

.benefit-icon svg { width: 1.7rem; height: 1.7rem; }

.benefit-card h3 {
  font-size: 1.05rem;
  margin-bottom: 0.55rem;
  color: #111827;
}

.benefit-card p {
  color: #6b7280;
  font-size: 0.95rem;
  line-height: 1.55;
}

/* ─── LISTINGS ───────────────────────────────────────────────────────────── */
.listing-grid {
  width: min(1120px, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.2rem;
}

/* ─── HOST SECTION ───────────────────────────────────────────────────────── */
.host-section {
  padding: 0 1.5rem 4rem;
  background: #ffffff;
}

.host-card {
  width: min(1120px, 100%);
  margin: 0 auto;
  background: linear-gradient(135deg, #f5f3ff, #ffffff);
  border: 1px solid #e9ddff;
  border-radius: 24px;
  padding: 2.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 20px 50px rgba(76, 29, 149, 0.08);
  position: relative;
  overflow: hidden;
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}

.host-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 28px 64px rgba(76, 29, 149, 0.14);
}

/* animated background glow */
.host-card-glow {
  position: absolute;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, rgba(167, 139, 250, 0.18) 0%, transparent 70%);
  border-radius: 50%;
  top: -150px;
  right: -80px;
  animation: float 6s ease-in-out infinite;
  pointer-events: none;
}

.host-card h2 {
  font-size: 1.8rem;
  color: #111827;
  margin-bottom: 0.75rem;
  position: relative;
  z-index: 1;
}

.host-copy {
  color: #6b7280;
  font-size: 1rem;
  max-width: 640px;
  position: relative;
  z-index: 1;
}

/* ─── HOST BUTTON ────────────────────────────────────────────────────────── */
.host-button {
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  padding: 0.95rem 1.6rem;
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  z-index: 1;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
}

.host-button::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.2) 50%, transparent 60%);
  background-size: 200% 100%;
  background-position: 200% center;
  transition: background-position 0.5s ease;
}

.host-button:hover::before {
  background-position: -200% center;
}

.host-button:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow: 0 16px 32px rgba(124, 58, 237, 0.28);
}

.host-button:active {
  transform: scale(0.98);
}

/* ─── RESPONSIVE ─────────────────────────────────────────────────────────── */
@media (max-width: 960px) {
  .search-grid,
  .benefits-grid,
  .listing-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .section-header,
  .host-card {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 680px) {
  .search-grid,
  .benefits-grid,
  .listing-grid {
    grid-template-columns: 1fr;
  }

  .hero-section { min-height: auto; }

  .search-card,
  .host-card {
    padding: 1.15rem;
  }
}
</style>