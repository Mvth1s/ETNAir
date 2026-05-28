import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import client from '../api/client'

export const useFavoritesStore = defineStore('favorites', () => {
  const favorites = ref([])
  const loading = ref(false)
  const error = ref('')

  const favoriteIds = computed(() => new Set(favorites.value.map((fav) => fav.roomId)))

  function isFavorite(roomId) {
    return favoriteIds.value.has(Number(roomId))
  }

  async function fetchFavorites() {
    const token = localStorage.getItem('token')
    if (!token) {
      favorites.value = []
      return
    }

    loading.value = true
    error.value = ''

    try {
      const res = await client.get('/favorites')
      favorites.value = res.data
    } catch (err) {
      error.value = 'Impossible de charger les favoris.'
    } finally {
      loading.value = false
    }
  }

  async function addFavorite(roomId, roomData) {
    await client.post(`/favorites/${roomId}`)
    if (!isFavorite(roomId)) {
      favorites.value = [...favorites.value, { roomId: Number(roomId), room: roomData }]
    }
  }

  async function removeFavorite(roomId) {
    await client.delete(`/favorites/${roomId}`)
    favorites.value = favorites.value.filter((fav) => fav.roomId !== Number(roomId))
  }

  async function toggleFavorite(roomId, roomData) {
    if (isFavorite(roomId)) {
      await removeFavorite(roomId)
      return
    }

    await addFavorite(roomId, roomData)
  }

  return {
    favorites,
    loading,
    error,
    isFavorite,
    fetchFavorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
  }
})
