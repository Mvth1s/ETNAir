<template>
  <div class="details-page">
    <section class="details-hero">
      <div class="hero-header">
        <div class="header-left">
          <p class="eyebrow">Logement</p>
          <div class="title-row">
            <h1>{{ room?.title || 'Chargement du logement...' }}</h1>
            <button 
              class="favorite-btn" 
              :class="{ 'is-favorite': isFavorite }"
              @click="handleToggleFavorite"
              title="Ajouter aux favoris"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </button>
          </div>
          <p class="location-line">{{ cityDisplay }}, {{ countryDisplay }}</p>
        </div>

        <div class="price-chip">
          <span>{{ formatPrice(room?.price) }} / nuit</span>
        </div>
      </div>

      <div class="meta-row">
        <span class="rating-chip">⭐ {{ averageRate }} ({{ reviews.length }} avis)</span>
        <span class="meta-dot">·</span>
        <span class="meta-text">{{ room?.numberOfRooms || 1 }} chambres</span>
        <span class="meta-dot">·</span>
        <span class="meta-text">{{ (room?.numberOfRooms || 1) * 2 }} voyageurs</span>
      </div>

      <div class="photo-grid">
        <div v-for="photo in photos" :key="photo.label" class="photo-tile">
          <img :src="photo.url" :alt="photo.label" loading="lazy" referrerpolicy="no-referrer" />
          <span class="photo-label">{{ photo.label }}</span>
        </div>
      </div>
    </section>

    <section class="details-content">
      <div class="details-main">
        <h2>A propos</h2>
        <p>{{ room?.description || 'Aucune description disponible pour ce logement.' }}</p>
        <div class="feature-row">
          <div>
            <p class="feature-label">Adresse</p>
            <p class="feature-value">{{ room?.address || 'Adresse a confirmer' }}</p>
          </div>
          <div>
            <p class="feature-label">Ville</p>
            <p class="feature-value">{{ cityDisplay }}</p>
          </div>
        </div>
      </div>

      <aside class="details-card">
        <p class="card-eyebrow">Tarif</p>
        <p class="card-price">{{ formatPrice(room?.price) }}</p>
        <p class="card-caption">par nuit, hors frais de service</p>
        <button class="primary-button" type="button" @click="goToReservation">Reserver</button>
      </aside>
    </section>

    <section class="reviews-section">
      <div class="section-header">
        <h2>Avis voyageurs</h2>
        <p class="section-subtitle">{{ reviews.length }} avis verifie{{ reviews.length > 1 ? 's' : '' }}</p>
      </div>

      <div v-if="loading" class="status-box">Chargement des avis...</div>
      <div v-else-if="errorMessage" class="status-box error">{{ errorMessage }}</div>
      <div v-else-if="reviews.length === 0" class="status-box">Aucun avis pour le moment.</div>
      <div v-else class="reviews-grid">
        <article v-for="review in reviews" :key="review.id" class="review-card">
          <div class="review-top">
            <span class="review-rate">⭐ {{ review.rate }}</span>
            <span class="review-author">{{ review.user?.name || 'Voyageur' }}</span>
          </div>
          <p class="review-content">{{ review.content }}</p>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import client from '../api/client'
import { useFavoritesStore } from '../stores/favorites'

const route = useRoute()
const router = useRouter()
const favoritesStore = useFavoritesStore()

const room = ref(null)
const reviews = ref([])
const loading = ref(false)
const errorMessage = ref('')

const isFavorite = computed(() => {
  if (!room.value?.id) return false
  return favoritesStore.isFavorite(room.value.id)
})

async function handleToggleFavorite() {
  if (!room.value?.id) return
  try {
    await favoritesStore.toggleFavorite(room.value.id, room.value)
  } catch (err) {
    console.error('Erreur lors du toggle des favoris', err)
  }
}

const cityDisplay = computed(() => {
  if (room.value?.city) return room.value.city
  if (!room.value?.address) return 'Ville inconnue'
  const lastPart = room.value.address.split(',').pop()?.trim() || ''
  return lastPart.replace(/^\d{4,5}\s*/, '').trim() || 'Ville inconnue'
})

const countryDisplay = computed(() => 'France')

const averageRate = computed(() => {
  if (!reviews.value.length) return '0.0'
  const total = reviews.value.reduce((acc, review) => acc + Number(review.rate || 0), 0)
  return (total / reviews.value.length).toFixed(1)
})

function seededShuffle(list, seed) {
  const result = [...list]
  let value = seed || 1

  for (let i = result.length - 1; i > 0; i -= 1) {
    value ^= value << 13
    value ^= value >>> 17
    value ^= value << 5
    const j = Math.abs(value) % (i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }

  return result
}

const photos = computed(() => {
  const items = [
    { label: 'Cuisine', query: 'kitchen,apartment' },
    { label: 'Salle de bain', query: 'bathroom,apartment' },
    { label: 'Salon', query: 'living-room,apartment' },
    { label: 'Chambre', query: 'bedroom,apartment' },
    { label: 'Salle a manger', query: 'dining-room,apartment' },
    { label: 'Balcon', query: 'balcony,apartment' },
  ]

  const seed = Number(room.value?.id) || 1
  const selected = seededShuffle(items, seed).slice(0, 4)

  return selected.map((item, index) => ({
    label: item.label,
    url: `https://loremflickr.com/1600/900/${item.query}?lock=${seed + index}`,
  }))
})

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value || 0))
}

function goToReservation() {
  const roomId = Number(room.value?.id)
  if (!roomId) return
  router.push(`/reserve-room/${roomId}`)
}

async function fetchDetails() {
  const roomId = Number(route.params.id)
  if (!roomId) {
    errorMessage.value = 'Identifiant du logement invalide.'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    const [roomResponse, reviewsResponse] = await Promise.all([
      client.get(`/rooms/${roomId}`),
      client.get('/reviews'),
      favoritesStore.fetchFavorites() // Récupérer les favoris pour savoir si celui-ci y est
    ])

    room.value = roomResponse.data
    reviews.value = reviewsResponse.data.filter((review) => review.roomId === roomId)
  } catch (error) {
    errorMessage.value = 'Impossible de charger ce logement.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchDetails)
watch(() => route.params.id, fetchDetails)
</script>

<style scoped>
.details-page {
  background: #f8f7fb;
  color: #111827;
  padding: 2.5rem 1.5rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.details-hero {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero-header {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

.eyebrow {
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  color: #7c3aed;
  font-weight: 600;
}

h1 {
  font-size: 2.2rem;
  margin: 0.3rem 0 0.5rem;
  color: #4c1d95;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.favorite-btn {
  background: white;
  border: 1px solid #e5e7eb;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #d1d5db;
  transition: all 0.2s ease;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.favorite-btn svg {
  width: 20px;
  height: 20px;
}

.favorite-btn:hover {
  transform: scale(1.1);
  border-color: #fca5a5;
  color: #fca5a5;
}

.favorite-btn.is-favorite {
  color: #ef4444;
  border-color: #fee2e2;
  background-color: #fef2f2;
}

.details-main h2,
.reviews-section h2 {
  color: #4c1d95;
}

.location-line {
  color: #6b7280;
  font-size: 1rem;
}

.price-chip {
  background: #4c1d95;
  color: #ffffff;
  padding: 0.85rem 1.4rem;
  border-radius: 999px;
  font-weight: 700;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #4b5563;
  font-weight: 600;
}

.rating-chip {
  background: #ffffff;
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  box-shadow: 0 10px 18px rgba(15, 23, 42, 0.08);
}

.photo-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.photo-tile {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  min-height: 200px;
  background: #e5e7eb;
}

.photo-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.photo-label {
  position: absolute;
  left: 1rem;
  bottom: 1rem;
  background: rgba(17, 24, 39, 0.72);
  color: #ffffff;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  font-size: 0.8rem;
}

.details-content {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 2rem;
}

.details-main {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.8rem;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}

.details-main h2 {
  margin-top: 0;
}

.feature-row {
  margin-top: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

.feature-label {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #9ca3af;
  margin-bottom: 0.2rem;
}

.feature-value {
  font-weight: 600;
  color: #111827;
}

.details-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.8rem;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  align-self: start;
}

.card-eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: #7c3aed;
  font-size: 0.7rem;
  font-weight: 700;
}

.card-price {
  font-size: 2rem;
  font-weight: 800;
  margin: 0;
}

.card-caption {
  color: #6b7280;
  font-size: 0.9rem;
}

.primary-button {
  background: #7c3aed;
  color: #ffffff;
  border: none;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.primary-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(124, 58, 237, 0.3);
}

.reviews-section {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.section-subtitle {
  color: #6b7280;
}

.status-box {
  background: #ffffff;
  border-radius: 16px;
  padding: 1rem 1.2rem;
  box-shadow: 0 10px 18px rgba(15, 23, 42, 0.06);
}

.status-box.error {
  color: #b91c1c;
}

.reviews-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.review-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 1.2rem;
  box-shadow: 0 10px 18px rgba(15, 23, 42, 0.06);
}

.review-top {
  display: flex;
  justify-content: space-between;
  font-weight: 700;
  margin-bottom: 0.6rem;
}

.review-rate {
  color: #111827;
}

.review-author {
  color: #6b7280;
  font-size: 0.9rem;
}

.review-content {
  color: #374151;
  line-height: 1.5;
}

@media (max-width: 900px) {
  .details-content {
    grid-template-columns: 1fr;
  }

  .photo-grid {
    grid-template-columns: 1fr;
  }
}
</style>
