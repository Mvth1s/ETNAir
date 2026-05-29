<template>
  <div class="home-page">
    <section class="hero-section">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <p class="eyebrow">ETNA Air</p>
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
                    <path d="M16 2v4" />
                    <path d="M8 2v4" />
                    <path d="M3 10h18" />
                  </svg>
                </span>
                <input v-model="search.arrival" type="date" placeholder="jj/mm/aaaa" />
              </div>
            </label>

            <label class="field">
              <span class="field-label">Fin</span>
              <div class="input-wrap">
                <span class="input-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4" />
                    <path d="M8 2v4" />
                    <path d="M3 10h18" />
                  </svg>
                </span>
                <input v-model="search.departure" type="date" placeholder="jj/mm/aaaa" />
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
        <p class="section-kicker">Pourquoi choisir ETNA Air ?</p>
      </div>

      <div class="benefits-grid">
        <article class="benefit-card">
          <div class="benefit-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3 4 7l8 4 8-4-8-4Z" />
              <path d="M4 12l8 4 8-4" />
              <path d="M4 17l8 4 8-4" />
            </svg>
          </div>
          <h3>Paiement sécurisé</h3>
          <p>Vos transactions sont protégées et sécurisées.</p>
        </article>

        <article class="benefit-card">
          <div class="benefit-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 3v18h18" />
              <path d="M7 15v-4" />
              <path d="M12 15V8" />
              <path d="M17 15v-2" />
            </svg>
          </div>
          <h3>Meilleurs prix</h3>
          <p>Trouvez les meilleures offres du marché.</p>
        </article>

        <article class="benefit-card">
          <div class="benefit-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <h3>Support 24/7</h3>
          <p>Notre équipe est disponible à tout moment.</p>
        </article>

        <article class="benefit-card">
          <div class="benefit-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h3>Hôtes vérifiés</h3>
          <p>Tous nos hôtes sont certifiés et vérifiés.</p>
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

const recommendedRooms = computed(() => {
  return [...rooms.value]
    .sort((a, b) => {
      // First, sort by average rate (descending)
      const rateA = Number(a.averageRate || 0)
      const rateB = Number(b.averageRate || 0)
      if (rateB !== rateA) {
        return rateB - rateA
      }
      // If rate is equal, sort by availableDays (descending)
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

onMounted(() => {
  fetchRooms()
})

const search = ref({
  destination: '',
  arrival: '',
  departure: '',
  guests: 1,
})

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
.home-page {
  background: #f8f7fb;
  color: #111827;
}

.hero-section {
  position: relative;
  min-height: 78vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem 1.5rem;
  background-image: url('https://picsum.photos/1600/900?random=42');
  background-size: cover;
  background-position: center;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(237, 233, 254, 0.72), rgba(255, 255, 255, 0.55));
}

.hero-content {
  position: relative;
  z-index: 1;
  width: min(1120px, 100%);
  text-align: center;
}

.eyebrow,
.section-kicker {
  color: #7c3aed;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-weight: 800;
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
}

.hero-content h1 {
  font-size: clamp(2.3rem, 2.8vw, 3.1rem);
  line-height: 1.05;
  color: #4c1d95;
  margin-bottom: 0.9rem;
}

.hero-subtitle {
  max-width: 720px;
  margin: 0 auto 1.8rem;
  color: #4b5563;
  font-size: 1.05rem;
}

.search-card {
  background: rgba(255, 255, 255, 0.96);
  border-radius: 20px;
  padding: 1.5rem;
  box-shadow: 0 24px 60px rgba(76, 29, 149, 0.18);
  text-align: left;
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
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  background: #ffffff;
}

.input-icon {
  width: 1.1rem;
  height: 1.1rem;
  color: #7c3aed;
  display: inline-flex;
}

.input-icon svg {
  width: 100%;
  height: 100%;
}

.field input {
  width: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: #111827;
  font-size: 0.95rem;
}

.field input::placeholder {
  color: #9ca3af;
}

.search-button {
  margin-top: 1rem;
  width: 100%;
  border: 0;
  border-radius: 12px;
  background: #7c3aed;
  color: #ffffff;
  padding: 0.95rem 1rem;
  font-size: 1rem;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.search-button:hover {
  transform: translateY(-1px);
  background: #6d28d9;
  box-shadow: 0 12px 28px rgba(124, 58, 237, 0.28);
}

.button-icon {
  width: 1rem;
  height: 1rem;
  display: inline-flex;
}

.button-icon svg {
  width: 100%;
  height: 100%;
}

.search-message {
  margin-top: 0.85rem;
  color: #4b5563;
  font-size: 0.95rem;
}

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

.section-header h2 {
  font-size: 1.9rem;
  line-height: 1.1;
  color: #111827;
}

.section-caption {
  max-width: 420px;
  color: #6b7280;
  font-size: 0.98rem;
}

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
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.benefit-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 35px rgba(15, 23, 42, 0.12);
  border-color: #d8d4fe;
}

.benefit-icon {
  width: 3rem;
  height: 3rem;
  margin: 0 auto 1rem;
  border-radius: 1rem;
  background: #ede9fe;
  color: #7c3aed;
  display: grid;
  place-items: center;
}

.benefit-icon svg {
  width: 1.7rem;
  height: 1.7rem;
}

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

.listing-grid {
  width: min(1120px, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.2rem;
}

.listing-card {
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.listing-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.12);
}

.listing-image {
  height: 200px;
  background-size: cover;
  background-position: center;
}

.listing-content {
  padding: 1rem 1rem 1.15rem;
}

.listing-topline {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #6b7280;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.listing-content h3 {
  font-size: 1.08rem;
  margin-bottom: 0.5rem;
  color: #111827;
}

.listing-content p {
  color: #6b7280;
  font-size: 0.95rem;
  line-height: 1.55;
  margin-bottom: 0.9rem;
}

.listing-footer {
  display: flex;
  align-items: baseline;
  gap: 0.3rem;
  color: #111827;
}

.listing-footer strong {
  font-size: 1.1rem;
}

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

  .hero-section {
    min-height: auto;
  }

  .search-card,
  .host-card {
    padding: 1.15rem;
  }
}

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
  padding: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 20px 50px rgba(76, 29, 149, 0.08);
}

.host-card h2 {
  font-size: 1.8rem;
  color: #111827;
  margin-bottom: 0.75rem;
}

.host-copy {
  color: #6b7280;
  font-size: 1rem;
  max-width: 640px;
}

.host-button {
  border: 0;
  border-radius: 999px;
  background: #7c3aed;
  color: #ffffff;
  padding: 0.95rem 1.4rem;
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  white-space: nowrap;
}

.host-button:hover {
  transform: translateY(-1px);
  background: #6d28d9;
  box-shadow: 0 15px 28px rgba(124, 58, 237, 0.2);
}
</style>
