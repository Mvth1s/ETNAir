<template>
  <div class="explore-page">
    <section class="explore-hero">
      <div class="hero-glow"></div>

      <div class="hero-copy">
        <p class="eyebrow">Explore</p>
        <h1>Résultats de recherche</h1>
        <p class="explore-copy">
          Modifiez les critères de destination, dates et voyageurs pour relancer instantanément la recherche.
        </p>
      </div>

      <form class="search-form" @submit.prevent="applyFilters">
        <div class="search-grid">
          <div class="field destination-field">
            <span class="field-label">Destination</span>
            <div class="input-wrap">
              <span class="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <input
                v-model.trim="searchCriteria.destination"
                type="text"
                placeholder="Ville, quartier ou adresse"
                @focus="showSuggestions = true"
                @blur="setTimeout(() => showSuggestions = false, 200)"
              />
            </div>
            <ul v-if="showSuggestions && filteredCities.length > 0" class="suggestions-list">
              <li v-for="city in filteredCities" :key="city" @click="selectCity(city)">
                <span class="suggestion-dot"></span>{{ city }}
              </li>
            </ul>
          </div>

          <label class="field">
            <span class="field-label">Voyageurs</span>
            <div class="input-wrap">
              <span class="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
              <input v-model.number="searchCriteria.guests" type="number" min="1" placeholder="1" />
            </div>
          </label>

          <label class="field">
            <span class="field-label">Début</span>
            <div class="input-wrap">
              <span class="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" />
                </svg>
              </span>
              <input v-model="searchCriteria.arrival" type="date" />
            </div>
          </label>

          <label class="field">
            <span class="field-label">Fin</span>
            <div class="input-wrap">
              <span class="input-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" />
                </svg>
              </span>
              <input v-model="searchCriteria.departure" type="date" />
            </div>
          </label>

          <div class="field full-width">
            <span class="field-label">Gamme de prix</span>
            <PriceRangeSlider
              v-model:modelMin="filters.minPrice"
              v-model:modelMax="filters.maxPrice"
              :min="0" :max="500" :step="5"
            />
            <div class="price-display">
              <strong>{{ formatPrice(filters.minPrice) }}</strong>
              <span class="price-sep">—</span>
              <strong>{{ formatPrice(filters.maxPrice) }}</strong>
            </div>
          </div>

          <button type="button" class="sort-btn" :class="{ active: sortByRateEnabled }" @click="toggleSortByRate">
            <span class="sort-icon">★</span> Trier par note
          </button>

          <button type="button" class="sort-btn" :class="{ active: sortByPriceEnabled }" @click="toggleSortByPrice">
            <span class="sort-icon">€</span> Trier par prix
          </button>
        </div>

        <div class="hero-actions">
          <button type="submit" class="primary-button">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            Rechercher
          </button>
          <button type="button" class="secondary-button" @click="resetFilters">Réinitialiser</button>
        </div>
      </form>
    </section>

    <section class="results-section">
      <!-- Loading skeleton -->
      <div v-if="loading" class="skeleton-grid">
        <div v-for="i in 6" :key="i" class="skeleton-card" :style="`--i:${i}`">
          <div class="skeleton-img"></div>
          <div class="skeleton-body">
            <div class="skeleton-line w-60"></div>
            <div class="skeleton-line w-40"></div>
            <div class="skeleton-line w-80"></div>
          </div>
        </div>
      </div>

      <div v-else-if="errorMessage" class="status-box error">
        <span class="status-icon">⚠️</span> {{ errorMessage }}
      </div>

      <div v-else-if="rooms.length === 0" class="status-box empty">
        <span class="status-icon">🔍</span> Aucun logement trouvé pour cette recherche.
      </div>

      <div v-else>
        <p class="results-count">
          <span class="count-badge">{{ rooms.length }}</span>
          logement{{ rooms.length > 1 ? 's' : '' }} trouvé{{ rooms.length > 1 ? 's' : '' }}
        </p>

        <!-- Transition group for staggered room cards -->
        <TransitionGroup name="room-list" tag="div" class="rooms-grid" @before-enter="onBeforeEnter" @enter="onEnter">
          <div v-for="(room, index) in getPaginatedRooms()" :key="room.id" :data-index="index" class="room-wrapper">
            <RoomCard :room="room" />
          </div>
        </TransitionGroup>

        <div v-if="getTotalPages() > 1" class="pagination">
          <button class="pagination-btn" @click="goToPage(currentPage - 1)" :disabled="currentPage === 1">
            ← Précédent
          </button>
          <div class="pagination-dots">
            <span
              v-for="p in getTotalPages()"
              :key="p"
              class="pagination-dot"
              :class="{ active: p === currentPage }"
              @click="goToPage(p)"
            ></span>
          </div>
          <button class="pagination-btn" @click="goToPage(currentPage + 1)" :disabled="currentPage === getTotalPages()">
            Suivant →
          </button>
        </div>
      </div>
    </section>

    <section class="explore-panel">
      <div class="panel-glow"></div>
      <div class="panel-copy">
        <h2>Parcourez les logements adaptés à votre recherche</h2>
        <p>Les données des annonces sont chargées depuis l'API et affichées via le composant RoomCard.</p>
      </div>
      <div class="panel-actions">
        <button class="primary-button" @click="goToAddRoom">Publier votre logement</button>
        <button class="secondary-button" @click="goHome">Retour à l'accueil</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import client from '../api/client'
import RoomCard from '../components/RoomCard.vue'
import PriceRangeSlider from '../components/PriceRangeSlider.vue'

const route = useRoute()
const router = useRouter()

const rooms = ref([])
const loading = ref(false)
const errorMessage = ref('')
const currentPage = ref(1)
const itemsPerPage = 9
const sortByRateEnabled = ref(false)
const sortByPriceEnabled = ref(false)
const showSuggestions = ref(false)

const searchCriteria = ref({ destination: '', arrival: '', departure: '', guests: 1 })
const allAvailableRooms = ref([])

const availableCities = computed(() => {
  const cities = allAvailableRooms.value.map(r => r.city).filter(Boolean)
  return [...new Set(cities)].sort()
})

async function fetchAllCities() {
  if (allAvailableRooms.value.length > 0) return
  try {
    const res = await client.get('/rooms')
    allAvailableRooms.value = res.data
  } catch {}
}

const filteredCities = computed(() => {
  const query = searchCriteria.value.destination.toLowerCase().trim()
  if (!query) return []
  return availableCities.value.filter(city => city.toLowerCase().startsWith(query))
})

function selectCity(city) {
  searchCriteria.value.destination = city
  showSuggestions.value = false
  applyFilters()
}

const filters = ref({ minPrice: 0, maxPrice: 500, minRooms: 1 })

// Staggered TransitionGroup hooks
function onBeforeEnter(el) {
  el.style.opacity = '0'
  el.style.transform = 'translateY(32px) scale(0.96)'
}

function onEnter(el) {
  const index = Number(el.dataset.index) || 0
  el.style.transition = `opacity 0.45s ease ${index * 0.07}s, transform 0.45s cubic-bezier(0.34,1.56,0.64,1) ${index * 0.07}s`
  requestAnimationFrame(() => {
    el.style.opacity = '1'
    el.style.transform = 'translateY(0) scale(1)'
  })
}

function getPaginatedRooms() {
  let displayRooms = [...rooms.value]
  if (sortByPriceEnabled.value) {
    displayRooms.sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
  } else if (sortByRateEnabled.value) {
    displayRooms.sort((a, b) => Number(b.averageRate || 0) - Number(a.averageRate || 0))
  }
  const startIndex = (currentPage.value - 1) * itemsPerPage
  return displayRooms.slice(startIndex, startIndex + itemsPerPage)
}

function getTotalPages() {
  return Math.ceil(rooms.value.length / itemsPerPage)
}

function toggleSortByRate() {
  sortByRateEnabled.value = !sortByRateEnabled.value
  sortByPriceEnabled.value = false
  currentPage.value = 1
}

function toggleSortByPrice() {
  sortByPriceEnabled.value = !sortByPriceEnabled.value
  sortByRateEnabled.value = false
  currentPage.value = 1
}

function goToPage(page) {
  const totalPages = getTotalPages()
  if (page >= 1 && page <= totalPages) {
    currentPage.value = page
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Number(value || 0))
}

function normalizeDateInput(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

function syncSearchCriteriaFromQuery() {
  searchCriteria.value = {
    destination: String(route.query.destination || ''),
    arrival: normalizeDateInput(route.query.arrival),
    departure: normalizeDateInput(route.query.departure),
    guests: Number(route.query.guests || 1),
  }
}

function syncFiltersFromQuery() {
  filters.value = {
    minPrice: Number(route.query.minPrice || 0),
    maxPrice: Number(route.query.maxPrice || 500),
    minRooms: Number(route.query.minRooms || 1),
  }
}

function sanitizeQuery(baseQuery) {
  const nextQuery = { ...baseQuery }
  if (!nextQuery.destination) delete nextQuery.destination
  if (!nextQuery.arrival) delete nextQuery.arrival
  if (!nextQuery.departure) delete nextQuery.departure
  if (!nextQuery.guests || Number(nextQuery.guests) <= 1) delete nextQuery.guests
  if (!nextQuery.minPrice) delete nextQuery.minPrice
  if (!nextQuery.maxPrice) delete nextQuery.maxPrice
  if (!nextQuery.minRooms) delete nextQuery.minRooms
  return nextQuery
}

function applyFilters() {
  currentPage.value = 1
  const nextQuery = sanitizeQuery({
    ...route.query,
    destination: searchCriteria.value.destination || undefined,
    arrival: searchCriteria.value.arrival || undefined,
    departure: searchCriteria.value.departure || undefined,
    guests: searchCriteria.value.guests || undefined,
    minPrice: filters.value.minPrice || undefined,
    maxPrice: filters.value.maxPrice || undefined,
    minRooms: filters.value.minRooms || undefined,
  })
  router.replace({ query: nextQuery })
}

function resetFilters() {
  currentPage.value = 1
  searchCriteria.value = { destination: '', arrival: '', departure: '', guests: 1 }
  filters.value = { minPrice: 0, maxPrice: 500, minRooms: 1 }
  router.replace({ query: {} })
}

function normalizeCountry() { return 'France' }

function buildPicture(room) {
  return `https://picsum.photos/seed/${room.id}/900/700`
}

function guestsToMinRooms(guests) {
  return Math.max(1, Math.ceil(Number(guests || 1) / 2))
}

function isRoomAvailableForDates(roomId, availabilities, startDate, endDate) {
  if (!startDate || !endDate) return true
  const start = new Date(startDate)
  const end = new Date(endDate)
  return availabilities.some((availability) => {
    if (availability.roomId !== roomId || availability.isAvailable === false) return false
    const availabilityStart = new Date(availability.startDate)
    const availabilityEnd = new Date(availability.endDate)
    return availabilityStart < end && availabilityEnd > start
  })
}

async function fetchRooms() {
  loading.value = true
  errorMessage.value = ''
  currentPage.value = 1

  try {
    const destination = String(searchCriteria.value.destination || '').trim()
    const [roomsResponse, reviewsResponse, availabilitiesResponse] = await Promise.allSettled([
      client.get('/rooms', { params: destination ? { city: destination } : {} }),
      client.get('/reviews'),
      client.get('/availabilities'),
    ])

    if (roomsResponse.status !== 'fulfilled') throw new Error('Rooms unavailable')

    const reviewCounts = reviewsResponse.status === 'fulfilled'
      ? reviewsResponse.value.data.reduce((acc, review) => {
          acc[review.roomId] = (acc[review.roomId] || 0) + 1
          return acc
        }, {})
      : {}

    const availabilities = availabilitiesResponse.status === 'fulfilled'
      ? availabilitiesResponse.value.data : []

    const arrivalDate = searchCriteria.value.arrival
    const departureDate = searchCriteria.value.departure
    const minPrice = Number(filters.value.minPrice || 0)
    const maxPrice = Number(filters.value.maxPrice || 500)
    const minRooms = Math.max(Number(filters.value.minRooms || 1), guestsToMinRooms(searchCriteria.value.guests))

    rooms.value = roomsResponse.value.data
      .filter((room) => {
        const matchesPrice = Number(room.price) >= minPrice && Number(room.price) <= maxPrice
        const matchesRooms = Number(room.numberOfRooms || 0) >= minRooms
        const matchesAvailability = isRoomAvailableForDates(room.id, availabilities, arrivalDate, departureDate)
        return matchesPrice && matchesRooms && matchesAvailability
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .map((room) => ({
        ...room,
        picture: buildPicture(room),
        city: room.city,
        country: normalizeCountry(),
        reviewCount: reviewCounts[room.id] || 0,
        averageRate: room.rate || 0,
      }))
  } catch (error) {
    errorMessage.value = 'Impossible de charger les logements pour le moment.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  syncSearchCriteriaFromQuery()
  syncFiltersFromQuery()
  fetchAllCities()
  fetchRooms()
})

watch(() => route.query, () => {
  syncSearchCriteriaFromQuery()
  syncFiltersFromQuery()
  fetchRooms()
}, { deep: true })

function goToAddRoom() { router.push('/add-room') }
function goHome() { router.push('/home') }
</script>

<style scoped>
/* ─── KEYFRAMES ──────────────────────────────────────────────────────────── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-16px); }
}

@keyframes shimmer-btn {
  0%   { background-position: 200% center; }
  100% { background-position: -200% center; }
}

@keyframes skeleton-pulse {
  0%, 100% { opacity: 0.5; }
  50%       { opacity: 1; }
}

@keyframes skeleton-wave {
  0%   { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}

@keyframes count-pop {
  0%   { transform: scale(0.7); opacity: 0; }
  60%  { transform: scale(1.15); }
  100% { transform: scale(1);    opacity: 1; }
}

@keyframes slide-right {
  from { opacity: 0; transform: translateX(-10px); }
  to   { opacity: 1; transform: translateX(0); }
}

/* ─── PAGE ───────────────────────────────────────────────────────────────── */
.explore-page {
  padding: 2rem 1.5rem 4rem;
  background: linear-gradient(180deg, #ffffff 0%, #f8f7fb 100%);
  color: #111827;
}

/* ─── HERO ───────────────────────────────────────────────────────────────── */
.explore-hero {
  width: min(1120px, 100%);
  margin: 0 auto;
  padding: 2.5rem;
  border-radius: 24px;
  background: linear-gradient(135deg, #ede9fe, #ffffff);
  border: 1px solid #e9ddff;
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  align-items: stretch;
  position: relative;
  overflow: hidden;
  animation: fadeIn 0.5s ease both;
}

.hero-glow {
  position: absolute;
  width: 350px;
  height: 350px;
  background: radial-gradient(circle, rgba(167, 139, 250, 0.2), transparent 70%);
  border-radius: 50%;
  top: -100px;
  left: -60px;
  animation: float 7s ease-in-out infinite;
  pointer-events: none;
}

.hero-copy {
  flex: 1;
  animation: fadeUp 0.5s 0.1s ease both;
}

.eyebrow {
  color: #7c3aed;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-weight: 800;
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
  animation: slide-right 0.5s 0.15s ease both;
}

.explore-hero h1 {
  font-size: 2rem;
  margin-bottom: 0.75rem;
  color: #4c1d95;
  animation: fadeUp 0.5s 0.2s ease both;
}

.explore-copy {
  max-width: 620px;
  color: #4b5563;
  line-height: 1.6;
  animation: fadeUp 0.5s 0.3s ease both;
}

/* ─── SEARCH FORM ────────────────────────────────────────────────────────── */
.search-form {
  flex: 1.15;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 22px;
  padding: 1.25rem;
  border: 1px solid #e5e7eb;
  box-shadow: 0 15px 40px rgba(76, 29, 149, 0.08);
  animation: fadeUp 0.5s 0.35s ease both;
  transition: box-shadow 0.3s ease;
}

.search-form:hover {
  box-shadow: 0 20px 50px rgba(76, 29, 149, 0.13);
}

.search-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field-label {
  font-size: 0.85rem;
  font-weight: 800;
  color: #111827;
  letter-spacing: 0.02em;
}

.full-width { grid-column: span 2; }

/* input wrap matching home style */
.input-wrap {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 0.9rem;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.2s ease;
}

.input-wrap:focus-within {
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.12);
  transform: translateY(-1px);
}

.input-icon {
  width: 1rem;
  height: 1rem;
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
  font-size: 0.92rem;
}

.field input::placeholder { color: #9ca3af; }

/* price display */
.price-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #4b5563;
  margin-top: -0.25rem;
}

.price-sep { color: #9ca3af; }

/* ─── SORT BUTTONS ───────────────────────────────────────────────────────── */
.sort-btn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  border: 1.5px solid #e5e7eb;
  background: #f9f9ff;
  color: #4b5563;
  border-radius: 12px;
  padding: 0.75rem 0.9rem;
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease;
}

.sort-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(124, 58, 237, 0.12);
  border-color: #c4b5fd;
}

.sort-btn.active {
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 8px 20px rgba(124, 58, 237, 0.28);
}

.sort-icon {
  font-size: 0.95rem;
  transition: transform 0.3s ease;
}

.sort-btn.active .sort-icon {
  transform: scale(1.2) rotate(-10deg);
}

/* ─── HERO ACTIONS ───────────────────────────────────────────────────────── */
.hero-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

.primary-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  padding: 0.9rem 1.3rem;
  font-weight: 800;
  font-size: 0.95rem;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
}

.primary-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.2) 50%, transparent 60%);
  background-size: 200% 100%;
  background-position: 200% center;
  transition: background-position 0.5s ease;
}

.primary-button:hover::before { background-position: -200% center; }

.primary-button:hover {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 12px 28px rgba(124, 58, 237, 0.3);
}

.primary-button:active { transform: scale(0.98); }

.secondary-button {
  border: 1.5px solid #e5e7eb;
  border-radius: 999px;
  background: #ffffff;
  color: #4b5563;
  padding: 0.9rem 1.3rem;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease, background 0.2s ease;
}

.secondary-button:hover {
  border-color: #7c3aed;
  color: #7c3aed;
  transform: translateY(-1px);
  background: #faf5ff;
}

/* ─── RESULTS ────────────────────────────────────────────────────────────── */
.results-section {
  width: min(1120px, 100%);
  margin: 1.5rem auto 0;
}

/* count badge */
.results-count {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #4b5563;
  font-weight: 600;
  margin-bottom: 1.2rem;
  font-size: 0.95rem;
  animation: fadeUp 0.4s ease both;
}

.count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  padding: 0 0.5rem;
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.85rem;
  animation: count-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

/* status boxes */
.status-box {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  padding: 1.5rem 1.6rem;
  color: #4b5563;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  animation: fadeUp 0.4s ease both;
}

.status-box.error { color: #b91c1c; border-color: #fee2e2; background: #fff5f5; }
.status-box.empty { border-color: #e9ddff; background: #faf5ff; color: #6b7280; }

.status-icon { font-size: 1.2rem; }

/* ─── SKELETON ───────────────────────────────────────────────────────────── */
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.2rem;
}

.skeleton-card {
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid #f0ebff;
  animation: fadeUp 0.4s calc(var(--i, 1) * 0.06s) ease both;
}

.skeleton-img {
  height: 200px;
  background: linear-gradient(90deg, #f0ebff 25%, #e9ddff 50%, #f0ebff 75%);
  background-size: 400px 100%;
  animation: skeleton-wave 1.4s ease infinite;
}

.skeleton-body {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.skeleton-line {
  height: 12px;
  border-radius: 6px;
  background: linear-gradient(90deg, #f0ebff 25%, #e9ddff 50%, #f0ebff 75%);
  background-size: 400px 100%;
  animation: skeleton-wave 1.4s ease infinite;
}

.skeleton-line.w-60 { width: 60%; }
.skeleton-line.w-40 { width: 40%; }
.skeleton-line.w-80 { width: 80%; }

/* ─── ROOMS GRID + TRANSITION ────────────────────────────────────────────── */
.rooms-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.2rem;
}

/* Vue TransitionGroup list transition fallback */
.room-list-enter-active {
  transition: opacity 0.45s ease, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.room-list-enter-from {
  opacity: 0;
  transform: translateY(30px) scale(0.96);
}

.room-list-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
  position: absolute;
}

.room-list-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* ─── PAGINATION ─────────────────────────────────────────────────────────── */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
  margin-top: 2.5rem;
  padding: 1.5rem 0;
  animation: fadeUp 0.4s ease both;
}

.pagination-btn {
  border: 1.5px solid #e5e7eb;
  background: #ffffff;
  color: #4b5563;
  border-radius: 999px;
  padding: 0.7rem 1.4rem;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.pagination-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  border-color: transparent;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(124, 58, 237, 0.24);
}

.pagination-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.pagination-dots {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.pagination-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #d1d5db;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.25s ease;
}

.pagination-dot.active {
  background: #7c3aed;
  transform: scale(1.3);
  width: 20px;
  border-radius: 999px;
}

/* ─── SUGGESTIONS ────────────────────────────────────────────────────────── */
.destination-field { position: relative; }

.suggestions-list {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: white;
  border: 1.5px solid #e9ddff;
  border-radius: 14px;
  padding: 0.4rem 0;
  list-style: none;
  z-index: 100;
  box-shadow: 0 16px 32px rgba(76, 29, 149, 0.12);
  max-height: 200px;
  overflow-y: auto;
  animation: fadeUp 0.2s ease both;
}

.suggestions-list li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 1rem;
  cursor: pointer;
  font-size: 0.9rem;
  color: #374151;
  transition: background 0.15s ease, color 0.15s ease;
}

.suggestions-list li:hover {
  background: #f5f3ff;
  color: #7c3aed;
}

.suggestion-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #7c3aed;
  flex-shrink: 0;
  opacity: 0.5;
}

/* ─── EXPLORE PANEL ──────────────────────────────────────────────────────── */
.explore-panel {
  width: min(1120px, 100%);
  margin: 1.5rem auto 0;
  background: linear-gradient(135deg, #f5f3ff, #ffffff);
  border-radius: 24px;
  border: 1px solid #e9ddff;
  padding: 2rem;
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
  align-items: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(76, 29, 149, 0.07);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  animation: fadeUp 0.5s 0.4s ease both;
}

.explore-panel:hover {
  transform: translateY(-3px);
  box-shadow: 0 28px 64px rgba(76, 29, 149, 0.12);
}

.panel-glow {
  position: absolute;
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(167, 139, 250, 0.15), transparent 70%);
  border-radius: 50%;
  top: -100px;
  right: -50px;
  animation: float 6s ease-in-out infinite;
  pointer-events: none;
}

.panel-copy h2 {
  font-size: 1.5rem;
  margin-bottom: 0.75rem;
  color: #111827;
  position: relative;
  z-index: 1;
}

.panel-copy p {
  color: #4b5563;
  line-height: 1.65;
  max-width: 680px;
  position: relative;
  z-index: 1;
}

.panel-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}

/* ─── RESPONSIVE ─────────────────────────────────────────────────────────── */
@media (max-width: 900px) {
  .explore-hero,
  .explore-panel {
    flex-direction: column;
    align-items: flex-start;
  }

  .rooms-grid,
  .skeleton-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .search-grid {
    grid-template-columns: 1fr;
  }

  .full-width { grid-column: span 1; }

  .rooms-grid,
  .skeleton-grid {
    grid-template-columns: 1fr;
  }

  .explore-panel {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
