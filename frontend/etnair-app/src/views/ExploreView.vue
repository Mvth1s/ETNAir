<template>
  <div class="explore-page">
    <section class="explore-hero">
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
            <input 
              v-model.trim="searchCriteria.destination" 
              type="text" 
              placeholder="Ville, quartier ou adresse"
              @focus="showSuggestions = true"
              @blur="setTimeout(() => showSuggestions = false, 200)"
            />
            <ul v-if="showSuggestions && filteredCities.length > 0" class="suggestions-list">
              <li 
                v-for="city in filteredCities" 
                :key="city" 
                @click="selectCity(city)"
              >
                {{ city }}
              </li>
            </ul>
          </div>

          <label class="field">
            <span class="field-label">Voyageurs</span>
            <input v-model.number="searchCriteria.guests" type="number" min="1" placeholder="1" />
          </label>

          <label class="field">
            <span class="field-label">Début</span>
            <input v-model="searchCriteria.arrival" type="date" />
          </label>

          <label class="field">
            <span class="field-label">Fin</span>
            <input v-model="searchCriteria.departure" type="date" />
          </label>

          <div class="field full-width">
            <span class="field-label">Gamme de prix</span>
            <PriceRangeSlider 
              v-model:modelMin="filters.minPrice" 
              v-model:modelMax="filters.maxPrice" 
              :min="0" 
              :max="500" 
              :step="5" 
            />
            <div class="price-display">
              <strong>{{ formatPrice(filters.minPrice) }}</strong>
              <span>-</span>
              <strong>{{ formatPrice(filters.maxPrice) }}</strong>
            </div>
          </div>

          <button 
            type="button" 
            class="secondary-button"
            :class="{ active: sortByRateEnabled }"
            @click="toggleSortByRate"
          >
            Trier par note
          </button>

          <button 
                type="button" 
                class="secondary-button"
                :class="{ active: sortByPriceEnabled }"
                @click="toggleSortByPrice"
              >
                Trier par prix
          </button>
        </div>

        <div class="hero-actions">
          <button type="submit" class="primary-button">Rechercher</button>
          <button type="button" class="secondary-button" @click="resetFilters">Réinitialiser</button>
        </div>
      </form>
    </section>

    <section class="results-section">
      <div v-if="loading" class="status-box">Chargement des logements...</div>
      <div v-else-if="errorMessage" class="status-box error">{{ errorMessage }}</div>
      <div v-else-if="rooms.length === 0" class="status-box">Aucun logement trouvé pour cette recherche.</div>
      <div v-else>
        <div class="rooms-grid">
          <RoomCard v-for="room in getPaginatedRooms()" :key="room.id" :room="room" />
        </div>
        
        <div v-if="getTotalPages() > 1" class="pagination">
          <button 
            class="pagination-btn" 
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage === 1"
          >
            Précédent
          </button>
          
          <div class="pagination-info">
            Page {{ currentPage }} sur {{ getTotalPages() }}
          </div>
          
          <button 
            class="pagination-btn" 
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage === getTotalPages()"
          >
            Suivant
          </button>
        </div>
      </div>
    </section>

    <section class="explore-panel">
      <div class="panel-copy">
        <h2>Parcourez les logements adaptés à votre recherche</h2>
        <p>
          Les données des annonces sont chargées depuis l’API et affichées via le composant RoomCard.
        </p>
      </div>

      <div class="panel-actions">
        <button class="primary-button" @click="goToAddRoom">Publier votre logement</button>
        <button class="secondary-button" @click="goHome">Retour à l’accueil</button>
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

const searchCriteria = ref({
  destination: '',
  arrival: '',
  departure: '',
  guests: 1,
})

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
  } catch {
    // silencieux, les suggestions ne sont pas critiques
  }
}

const filteredCities = computed(() => {
  const query = searchCriteria.value.destination.toLowerCase().trim()
  if (!query) return []
  return availableCities.value.filter(city => 
    city.toLowerCase().startsWith(query)
  )
})

function selectCity(city) {
  searchCriteria.value.destination = city
  showSuggestions.value = false
  applyFilters()
}

const filters = ref({
  minPrice: 0,
  maxPrice: 500,
  minRooms: 1,
})

function getPaginatedRooms() {
  let displayRooms = [...rooms.value]
  
  if (sortByPriceEnabled.value) {
    displayRooms.sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
  } else if (sortByRateEnabled.value) {
    displayRooms.sort((a, b) => Number(b.averageRate || 0) - Number(a.averageRate || 0))
  }
  
  const startIndex = (currentPage.value - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  return displayRooms.slice(startIndex, endIndex)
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
    window.scrollTo(0, 0)
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value || 0))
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
  searchCriteria.value = {
    destination: '',
    arrival: '',
    departure: '',
    guests: 1,
  }
  filters.value = { minPrice: 0, maxPrice: 500, minRooms: 1 }

  router.replace({ query: {} })
}

function normalizeCityFromAddress(address) {
  if (!address) return 'Ville inconnue'

  const lastPart = address.split(',').pop()?.trim() || ''
  const city = lastPart.replace(/^\d{4,5}\s*/, '').trim()

  return city || 'Ville inconnue'
}

function normalizeCountry() {
  return 'France'
}

function buildPicture(room) {
  return `https://picsum.photos/seed/${room.id}/900/700`
}

function guestsToMinRooms(guests) {
  const safeGuests = Number(guests || 1)
  return Math.max(1, Math.ceil(safeGuests / 2))
}

function isRoomAvailableForDates(roomId, availabilities, startDate, endDate) {
  if (!startDate || !endDate) {
    return true
  }

  const start = new Date(startDate)
  const end = new Date(endDate)

  return availabilities.some((availability) => {
    if (availability.roomId !== roomId || availability.isAvailable === false) {
      return false
    }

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
      client.get('/rooms', {
        params: destination ? { city: destination } : {},
      }),
      client.get('/reviews'),
      client.get('/availabilities'),
    ])

    if (roomsResponse.status !== 'fulfilled') {
      throw new Error('Rooms unavailable')
    }

    const reviewCounts = reviewsResponse.status === 'fulfilled'
      ? reviewsResponse.value.data.reduce((acc, review) => {
          acc[review.roomId] = (acc[review.roomId] || 0) + 1
          return acc
        }, {})
      : {}

    const availabilities = availabilitiesResponse.status === 'fulfilled'
      ? availabilitiesResponse.value.data
      : []

    const arrivalDate = searchCriteria.value.arrival
    const departureDate = searchCriteria.value.departure
    const minPrice = Number(filters.value.minPrice || 0)
    const maxPrice = Number(filters.value.maxPrice || 500)
    const minRooms = Math.max(Number(filters.value.minRooms || 1), guestsToMinRooms(searchCriteria.value.guests))

    const filteredRooms = roomsResponse.value.data.filter((room) => {
      const matchesPrice = Number(room.price) >= minPrice && Number(room.price) <= maxPrice
      const matchesRooms = Number(room.numberOfRooms || 0) >= minRooms
      const matchesAvailability = isRoomAvailableForDates(room.id, availabilities, arrivalDate, departureDate)

      return matchesPrice && matchesRooms && matchesAvailability
    }).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))

    rooms.value = filteredRooms.map((room) => ({
      ...room,
      picture: buildPicture(room),
      city: room.city,
      country: normalizeCountry(room.address),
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

function goToAddRoom() {
  router.push('/add-room')
}

function goHome() {
  router.push('/home')
}
</script>

<style scoped>
.explore-page {
  padding: 2rem 1.5rem 4rem;
  background: linear-gradient(180deg, #ffffff 0%, #f8f7fb 100%);
  color: #111827;
}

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
}

.hero-copy {
  flex: 1;
}

.eyebrow {
  color: #7c3aed;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-weight: 800;
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
}

.explore-hero h1 {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

.explore-copy {
  max-width: 620px;
  color: #4b5563;
  line-height: 1.6;
}

.search-form {
  flex: 1.15;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 22px;
  padding: 1.25rem;
  border: 1px solid #e5e7eb;
  box-shadow: 0 15px 40px rgba(76, 29, 149, 0.08);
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
  font-size: 0.9rem;
  font-weight: 800;
  color: #111827;
}

.full-width {
  grid-column: span 2;
}

.price-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: #4b5563;
  margin-top: -0.5rem;
}

.field input {
  width: 100%;
  padding: 0.8rem 0.9rem;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  background: #fff;
  font-size: 0.95rem;
  color: #111827;
}

.destination-field {
  position: relative;
}

.suggestions-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  margin-top: 4px;
  padding: 0.5rem 0;
  list-style: none;
  z-index: 100;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  max-height: 200px;
  overflow-y: auto;
}

.suggestions-list li {
  padding: 0.6rem 1rem;
  cursor: pointer;
  transition: background 0.2s ease;
  font-size: 0.9rem;
}

.suggestions-list li:hover {
  background: #f3f4f6;
  color: #7c3aed;
}

.hero-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
}

.range-control {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.range-control input[type='range'] {
  flex: 1;
  accent-color: #7c3aed;
}

.explore-panel {
  width: min(1120px, 100%);
  margin: 1.5rem auto 0;
  background: #ffffff;
  border-radius: 24px;
  border: 1px solid #e5e7eb;
  padding: 2rem;
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
  align-items: center;
}

.panel-copy h2 {
  font-size: 1.5rem;
  margin-bottom: 0.75rem;
}

.panel-copy p {
  color: #4b5563;
  line-height: 1.65;
  max-width: 680px;
}

.panel-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.primary-button,
.secondary-button {
  border: 0;
  border-radius: 999px;
  padding: 0.9rem 1.2rem;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.primary-button {
  background: #7c3aed;
  color: #ffffff;
}

.secondary-button {
  background: #f3f4f6;
  color: #111827;
}

.secondary-button.active {
  background: #7c3aed;
  color: #ffffff;
}

.primary-button:hover,
.secondary-button:hover {
  transform: translateY(-1px);
}

.results-section {
  width: min(1120px, 100%);
  margin: 1.5rem auto 0;
}

.status-box {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  padding: 1.25rem 1.4rem;
  color: #4b5563;
}

.status-box.error {
  color: #b91c1c;
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.2rem;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
  margin-top: 2rem;
  padding: 1.5rem 0;
}

.pagination-btn {
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #111827;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: #7c3aed;
  color: #ffffff;
  border-color: #7c3aed;
  transform: translateY(-1px);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  font-weight: 600;
  color: #4b5563;
}

@media (max-width: 1100px) {
  .filters-form {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 900px) {
  .explore-hero,
  .explore-panel {
    flex-direction: column;
    align-items: flex-start;
  }

  .search-summary {
    width: 100%;
  }

  .rooms-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .filters-form {
    grid-template-columns: 1fr;
  }

  .filter-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .rooms-grid {
    grid-template-columns: 1fr;
  }
}
</style>
