<template>
  <div class="favorites-page">
    <section class="favorites-hero">
      <div>
        <p class="eyebrow">Favoris</p>
        <h1>Mes logements favoris</h1>
        <p class="subtitle">Retrouve rapidement les logements que tu as sauvegardes.</p>
      </div>
    </section>

    <div v-if="!isAuthenticated" class="status-box">
      Connecte-toi pour acceder a tes favoris.
    </div>
    <div v-else-if="favoritesStore.loading" class="status-box">Chargement des favoris...</div>
    <div v-else-if="favoritesStore.error" class="status-box error">{{ favoritesStore.error }}</div>
    <div v-else-if="favoriteRooms.length === 0" class="status-box">Aucun favori pour le moment.</div>
    <div v-else class="favorites-grid">
      <RoomCard v-for="room in favoriteRooms" :key="room.id" :room="room" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import RoomCard from '../components/RoomCard.vue'
import { useFavoritesStore } from '../stores/favorites'
import { useAuthStore } from '../stores/auth'
import client from '../api/client'

const favoritesStore = useFavoritesStore()
const authStore = useAuthStore()

const reviews = ref([])
const isAuthenticated = computed(() => Boolean(authStore.token))

const favoriteRooms = computed(() => {
  return favoritesStore.favorites
    .map((favorite) => favorite.room)
    .filter(Boolean)
    .map((room) => {
      const roomReviews = reviews.value.filter((r) => r.roomId === room.id)
      const count = roomReviews.length
      const avg = count > 0 
        ? (roomReviews.reduce((acc, r) => acc + (Number(r.rate) || 0), 0) / count).toFixed(1)
        : '0.0'
        
      return {
        ...room,
        picture: `https://picsum.photos/seed/${room.id}/900/700`,
        country: room.city ? 'France' : 'France',
        reviewCount: count,
        averageRate: avg,
      }
    })
})

onMounted(async () => {
  favoritesStore.fetchFavorites()
  try {
    const res = await client.get('/reviews')
    reviews.value = res.data
  } catch (err) {
    console.error('Erreur lors du chargement des avis', err)
  }
})
</script>

<style scoped>
.favorites-page {
  min-height: 100vh;
  padding: 2.5rem 1.5rem 4rem;
  background: linear-gradient(180deg, #ffffff 0%, #f8f7fb 100%);
  color: #111827;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.favorites-hero {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
}

.eyebrow {
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  color: #7c3aed;
  font-weight: 600;
}

h1 {
  margin: 0.4rem 0 0.3rem;
  font-size: 2.2rem;
  color: #4c1d95;
}

.subtitle {
  color: #6b7280;
  margin: 0;
}

.favorites-grid {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 320px));
  gap: 1.5rem;
}

.status-box {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  background: #ffffff;
  border-radius: 16px;
  padding: 1rem 1.2rem;
  box-shadow: 0 10px 18px rgba(15, 23, 42, 0.06);
}

.status-box.error {
  color: #b91c1c;
}
</style>
