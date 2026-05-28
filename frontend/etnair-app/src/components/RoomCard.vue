<template>
  <article class="room-card" @click="goToDetails" style="cursor:pointer">
    <div class="room-image-wrap">
      <img :src="room.picture" :alt="room.title" class="room-image" />
    </div>

    <div class="room-content">
      <div class="room-topline">
        <p class="room-price">{{ formattedPrice }}</p>
        <span class="review-count">{{ room.reviewCount }} avis</span>
      </div>

      <h3 class="room-title">{{ room.title }}</h3>

      <p class="room-location">
        {{ room.city }}, {{ room.country }}
      </p>
    </div>
  </article>
</template>

<script setup>
import { useRouter } from 'vue-router'
const props = defineProps({
  room: {
    type: Object,
    required: true,
  },
})

const router = useRouter()
const formattedPrice = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
}).format(props.room.price)

function goToDetails() {
  router.push(`/details/${props.room.id}`)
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
}

.room-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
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
