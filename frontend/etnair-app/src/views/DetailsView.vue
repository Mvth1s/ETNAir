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
        <div v-for="(photo, i) in photos" :key="photo.label" class="photo-tile" :style="`--i:${i}`">
          <img
            :src="photo.url"
            :alt="photo.label"
            loading="lazy"
            referrerpolicy="no-referrer"
            @error="(e) => { e.target.src = photo.fallbackUrl }"
          />
          <span class="photo-label">{{ photo.label }}</span>
          <div class="photo-shine"></div>
        </div>
      </div>
    </section>

    <section class="details-content">
      <div class="details-main">
        <h2>A propos</h2>
        <p class="details-description">{{ room?.description || 'Aucune description disponible pour ce logement.' }}</p>
        <div class="feature-row">
          <div class="feature-item">
            <p class="feature-label">Adresse</p>
            <p class="feature-value">{{ room?.address || 'Adresse a confirmer' }}</p>
          </div>
          <div class="feature-item">
            <p class="feature-label">Ville</p>
            <p class="feature-value">{{ cityDisplay }}</p>
          </div>
        </div>
      </div>

      <aside class="details-card">
        <div class="card-glow"></div>
        <p class="card-eyebrow">Tarif</p>
        <p class="card-price">{{ formatPrice(room?.price) }}</p>
        <p class="card-caption">par nuit, hors frais de service</p>
        <button class="primary-button" type="button" @click="goToReservation">
          <span class="btn-text">Reserver</span>
          <span class="btn-arrow">→</span>
        </button>
      </aside>
    </section>

    <section class="reviews-section">
      <div class="section-header">
        <h2>Avis voyageurs</h2>
        <p class="section-subtitle">{{ reviews.length }} avis verifie{{ reviews.length > 1 ? 's' : '' }}</p>
      </div>

      <div v-if="loading" class="status-box">
        <span class="loading-dots"><span></span><span></span><span></span></span>
        Chargement des avis...
      </div>
      <div v-else-if="errorMessage" class="status-box error">{{ errorMessage }}</div>
      <div v-else-if="reviews.length === 0" class="status-box">Aucun avis pour le moment.</div>
      <div v-else class="reviews-grid">
        <article v-for="(review, i) in reviews" :key="review.id" class="review-card" :style="`--i:${i}`">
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

const photos = computed(() => {
  // Room n'a pas de photos stockées côté API → on utilise des placeholders.
  // Important: on NE mélange pas les items, sinon le label ne correspond plus à l'image.
  const items = [
    // Tags en anglais (plus de résultats) + tags multiples pour augmenter la pertinence
    // Attention: trop de tags => loremflickr peut renvoyer une image rouge "no results" (200 OK).
    // On garde 1-2 tags max pour maximiser les chances d'obtenir une photo pertinente.
    { label: 'Cuisine', query: 'kitchen,apartment' },
    { label: 'Salle de bain', query: 'bathroom,apartment' },
    { label: 'Salon', query: 'livingroom,apartment' },
    { label: 'Chambre', query: 'bedroom,apartment' },
  ]

  const seed = Number(room.value?.id) || 1

  return items.map((item, index) => ({
    label: item.label,
    // loremflickr: image basée sur des tags + lock pour rester stable par logement
    // (ne pas encoder les virgules : loremflickr attend des tags séparés par des virgules)
    url: `https://loremflickr.com/1600/900/${item.query}?lock=${seed * 10 + index}`,
    fallbackUrl: `https://picsum.photos/seed/${seed * 10 + index}/1600/900`,
  }))
})

function formatPrice(value) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(Number(value || 0))
}

function goToReservation() {
  const roomId = Number(room.value?.id)
  if (!roomId) return
  router.push(`/reserve-room/${roomId}`)
}

async function fetchDetails() {
  const roomId = Number(route.params.id)
  if (!roomId) { errorMessage.value = 'Identifiant du logement invalide.'; return }
  loading.value = true
  errorMessage.value = ''
  try {
    const [roomResponse, reviewsResponse] = await Promise.all([
      client.get(`/rooms/${roomId}`),
      client.get('/reviews'),
      favoritesStore.fetchFavorites(),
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
  50%       { transform: translateY(-14px); }
}

@keyframes shimmer-shine {
  0%   { transform: translateX(-100%) skewX(-15deg); }
  100% { transform: translateX(300%)  skewX(-15deg); }
}

@keyframes heart-pop {
  0%   { transform: scale(1); }
  40%  { transform: scale(1.4); }
  70%  { transform: scale(0.88); }
  100% { transform: scale(1); }
}

@keyframes loading-bounce {
  0%, 80%, 100% { transform: scale(0); opacity: 0.4; }
  40%           { transform: scale(1);   opacity: 1; }
}

@keyframes review-in {
  from { opacity: 0; transform: translateY(20px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0)    scale(1); }
}

@keyframes slide-right {
  from { transform: translateX(-8px); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}

/* ─── PAGE ───────────────────────────────────────────────────────────────── */
.details-page {
  background: #f8f7fb;
  color: #111827;
  padding: 2.5rem 1.5rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

/* ─── HERO ───────────────────────────────────────────────────────────────── */
.details-hero {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  animation: fadeIn 0.5s ease both;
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
  animation: slide-right 0.5s 0.1s ease both;
}

h1 {
  font-size: 2.2rem;
  margin: 0.3rem 0 0.5rem;
  color: #4c1d95;
  animation: fadeUp 0.5s 0.2s ease both;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* ─── FAVORITE BUTTON ────────────────────────────────────────────────────── */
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
  transition: border-color 0.2s ease, background 0.2s ease;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
}

.favorite-btn svg {
  width: 20px;
  height: 20px;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.favorite-btn:hover {
  border-color: #fca5a5;
  color: #fca5a5;
}

.favorite-btn:hover svg {
  transform: scale(1.2);
}

.favorite-btn.is-favorite {
  color: #ef4444;
  border-color: #fee2e2;
  background-color: #fef2f2;
}

.favorite-btn.is-favorite svg {
  animation: heart-pop 0.4s ease;
}

.location-line {
  color: #6b7280;
  font-size: 1rem;
  animation: fadeUp 0.5s 0.3s ease both;
}

/* ─── PRICE CHIP ─────────────────────────────────────────────────────────── */
.price-chip {
  background: linear-gradient(135deg, #4c1d95, #6d28d9);
  color: #ffffff;
  padding: 0.85rem 1.4rem;
  border-radius: 999px;
  font-weight: 700;
  box-shadow: 0 8px 24px rgba(76, 29, 149, 0.3);
  animation: fadeUp 0.5s 0.25s ease both;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
}

.price-chip:hover {
  transform: scale(1.05);
  box-shadow: 0 12px 32px rgba(76, 29, 149, 0.38);
}

/* ─── META ROW ───────────────────────────────────────────────────────────── */
.meta-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #4b5563;
  font-weight: 600;
  animation: fadeUp 0.5s 0.35s ease both;
}

.rating-chip {
  background: #ffffff;
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.rating-chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
}

/* ─── PHOTO GRID ─────────────────────────────────────────────────────────── */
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
  background: #ffffff;
  animation: fadeUp 0.5s calc(0.4s + var(--i, 0) * 0.1s) ease both;
  cursor: pointer;
}

.photo-tile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #ffffff;
  display: block;
  transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.photo-tile:hover img {
  transform: scale(1.06);
}

/* shimmer sweep on hover */
.photo-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    105deg,
    transparent 40%,
    rgba(255, 255, 255, 0.18) 50%,
    transparent 60%
  );
  transform: translateX(-100%) skewX(-15deg);
  pointer-events: none;
}

.photo-tile:hover .photo-shine {
  animation: shimmer-shine 0.6s ease forwards;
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
  backdrop-filter: blur(4px);
  transition: background 0.2s ease;
}

.photo-tile:hover .photo-label {
  background: rgba(124, 58, 237, 0.85);
}

/* ─── DETAILS CONTENT ────────────────────────────────────────────────────── */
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
  animation: fadeUp 0.5s 0.5s ease both;
  transition: box-shadow 0.3s ease;
}

.details-main:hover {
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.12);
}

.details-description {
  font-size: 1.8rem;
  line-height: 1.6;
  margin: 0.1rem 0 2rem;
  color: #374151;
}

.details-main h2,
.reviews-section h2 {
  color: #4c1d95;
  position: relative;
  display: inline-block;
  margin-top: 0;
  margin-bottom: 2rem;
}

.details-main h2::after,
.reviews-section h2::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 2.5rem;
  height: 3px;
  background: linear-gradient(90deg, #7c3aed, #a78bfa);
  border-radius: 2px;
}

.feature-row {
  margin-top: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

.feature-item {
  background: #f8f7fb;
  border-radius: 12px;
  padding: 1rem;
  border: 1px solid #f0ebff;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.feature-item:hover {
  border-color: #c4b5fd;
  transform: translateY(-2px);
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

/* ─── DETAILS CARD ───────────────────────────────────────────────────────── */
.details-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.8rem;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  align-self: start;
  position: relative;
  overflow: hidden;
  animation: fadeUp 0.5s 0.55s ease both;
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}

.details-card:hover {
  box-shadow: 0 20px 46px rgba(124, 58, 237, 0.14);
  transform: translateY(-2px);
}

.card-glow {
  position: absolute;
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(167, 139, 250, 0.15), transparent 70%);
  top: -60px;
  right: -40px;
  border-radius: 50%;
  animation: float 5s ease-in-out infinite;
  pointer-events: none;
}

.card-eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: #7c3aed;
  font-size: 0.7rem;
  font-weight: 700;
  position: relative;
  z-index: 1;
}

.card-price {
  font-size: 2rem;
  font-weight: 800;
  margin: 0;
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, #4c1d95, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.card-caption {
  color: #6b7280;
  font-size: 0.9rem;
  position: relative;
  z-index: 1;
}

/* ─── PRIMARY BUTTON ─────────────────────────────────────────────────────── */
.primary-button {
  background: linear-gradient(135deg, #7c3aed, #6d28d9);
  color: #ffffff;
  border: none;
  padding: 0.9rem 1rem;
  border-radius: 12px;
  font-weight: 700;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease;
}

.primary-button::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.18) 50%, transparent 60%);
  background-size: 200% 100%;
  background-position: 200% center;
  transition: background-position 0.5s ease;
}

.primary-button:hover::before {
  background-position: -200% center;
}

.primary-button:hover {
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 14px 28px rgba(124, 58, 237, 0.32);
}

.primary-button:active {
  transform: scale(0.98);
}

.btn-arrow {
  display: inline-block;
  transition: transform 0.25s ease;
}

.primary-button:hover .btn-arrow {
  transform: translateX(4px);
}

/* ─── REVIEWS ────────────────────────────────────────────────────────────── */
.reviews-section {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  animation: fadeUp 0.5s 0.6s ease both;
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
  padding: 1.2rem;
  box-shadow: 0 10px 18px rgba(15, 23, 42, 0.06);
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.status-box.error { color: #b91c1c; }

/* loading dots */
.loading-dots {
  display: inline-flex;
  gap: 4px;
}

.loading-dots span {
  width: 7px;
  height: 7px;
  background: #7c3aed;
  border-radius: 50%;
  animation: loading-bounce 1.2s ease infinite;
}

.loading-dots span:nth-child(2) { animation-delay: 0.16s; }
.loading-dots span:nth-child(3) { animation-delay: 0.32s; }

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
  border: 1px solid transparent;
  animation: review-in 0.4s calc(var(--i, 0) * 0.08s) ease both;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease, border-color 0.25s ease;
}

.review-card:hover {
  transform: translateY(-4px) scale(1.01);
  box-shadow: 0 18px 36px rgba(124, 58, 237, 0.1);
  border-color: #ede9fe;
}

.review-top {
  display: flex;
  justify-content: space-between;
  font-weight: 700;
  margin-bottom: 0.6rem;
}

.review-rate { color: #111827; }

.review-author {
  color: #6b7280;
  font-size: 0.9rem;
}

.review-content {
  color: #374151;
  line-height: 1.5;
}

/* ─── RESPONSIVE ─────────────────────────────────────────────────────────── */
@media (max-width: 900px) {
  .details-content {
    grid-template-columns: 1fr;
  }

  .photo-grid {
    grid-template-columns: 1fr;
  }
}
</style>