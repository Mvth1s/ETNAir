<template>
  <article class="room-card" @click="goToDetails($event)" v-on:dragstart="prepareDrag" v-on:dragend="openDetailsOnDragEnd" draggable="true" style="cursor:pointer">
    <div class="room-image-wrap">
      <img draggable="false" :src="coverPhoto.url" :alt="coverPhoto.label" class="room-image" loading="lazy" referrerpolicy="no-referrer" />
      <button
        class="favorite-button"
        type="button"
        @click.stop="toggleFavorite"
        :aria-pressed="isFavorite"
        :title="isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path
            :fill="isFavorite ? 'currentColor' : 'none'"
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"
          />
        </svg>
      </button>
    </div>

    <div class="room-content">
      <div class="room-topline">
        <p class="room-price">{{ formattedPrice }}</p>
        <span class="review-count">{{room.averageRate}} ⭐ ({{ room.reviewCount }} avis)</span>
      </div>

      <h3 class="room-title">{{ room.title }}</h3>

      <p class="room-location">
        {{ room.city }}, {{ room.country }}
      </p>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../stores/favorites'
const props = defineProps({
  room: {
    type: Object,
    required: true,
  },
})

const router = useRouter()
const favoritesStore = useFavoritesStore()
const formattedPrice = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
}).format(props.room.price)

const isFavorite = computed(() => favoritesStore.isFavorite(props.room.id))

const coverPhoto = computed(() => {
  const seed = Number(props.room.id) || 1

  return {
    label: props.room.title,
    url: `https://loremflickr.com/800/600/apartment,building,facade?lock=${seed}`,
  }
})

function goToDetails(event) {
  const url = `/details/${props.room.id}`

  if (event?.ctrlKey || event?.metaKey) {
    window.open(url, '_blank')
    return
  }

  router.push(url)
}

function prepareDrag(event) {
  const url = `${window.location.origin}/details/${props.room.id}`
  if (!event.dataTransfer) return

  event.dataTransfer.effectAllowed = 'copyLink'
  event.dataTransfer.setData('text/plain', url)
  event.dataTransfer.setData('text/uri-list', url)
}

function openDetailsOnDragEnd(event) {
  const dropEffect = event.dataTransfer?.dropEffect
  if (dropEffect && dropEffect !== 'none') return

  router.push(`/details/${props.room.id}`)
}

async function toggleFavorite() {
  try {
    await favoritesStore.toggleFavorite(props.room.id, props.room)
  } catch (error) {
    console.error('Error toggling favorite:', error)
  }
}
</script>

<style scoped>
.room-card {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.room-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.12);
}

.room-image-wrap {
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #f3f4f6;
  position: relative;
}

.room-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.favorite-button {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: none;
  background: rgba(255, 255, 255, 0.9);
  color: #7c3aed;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(76, 29, 149, 0.18);
}

.favorite-button svg {
  width: 20px;
  height: 20px;
}

.room-content {
  padding: 1rem 1rem 1.1rem;
}

.room-topline {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: center;
  margin-bottom: 0.55rem;
}

.room-price {
  font-size: 1.1rem;
  font-weight: 800;
  color: #111827;
}

.review-count {
  font-size: 0.88rem;
  color: #6b7280;
}

.room-title {
  font-size: 1.05rem;
  color: #111827;
  margin-bottom: 0.45rem;
}

.room-location {
  font-size: 0.95rem;
  color: #4b5563;
}
</style>
