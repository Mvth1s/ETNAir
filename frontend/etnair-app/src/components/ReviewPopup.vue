<template>
  <div class="review-popup-overlay" @click.self="close">
    <div class="review-popup-card">
      <div class="popup-header">
        <div>
          <h3>Laisser un avis</h3>
          <p>Reservation du {{ formatDate(booking.startDate) }} au {{ formatDate(booking.endDate) }}</p>
        </div>
        <button class="ghost-button close-button" type="button" @click="close">×</button>
      </div>

      <div class="popup-body">
        <p class="field-label">Logement</p>
        <p class="field-value">{{ booking.room?.title || 'Logement' }}</p>

        <label class="field-label">
          Note
          <div class="rating-group">
            <label v-for="value in [5, 4, 3, 2, 1]" :key="value" class="rating-option">
              <input
                type="radio"
                name="rate"
                :value="value"
                v-model.number="rate"
              />
              <span>{{ value }} ⭐</span>
            </label>
          </div>
        </label>

        <label class="field-label">
          Commentaire
          <textarea
            v-model="content"
            rows="5"
            placeholder="Decris ton sejour..."
          ></textarea>
        </label>

        <div class="popup-actions">
          <button class="primary-button" type="button" @click="submitReview" :disabled="loading">
            Publier
          </button>
          <button class="ghost-button" type="button" @click="close">Annuler</button>
        </div>

        <p v-if="error" class="status-message error">{{ error }}</p>
        <p v-if="status" class="status-message">{{ status }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import client from '../api/client'

const props = defineProps({
  booking: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['close', 'created'])

const content = ref('')
const rate = ref(5)
const loading = ref(false)
const error = ref('')
const status = ref('')

const roomTitle = computed(() => props.booking.room?.title || 'Logement')

function formatDate(date) {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
}

function close() {
  emit('close')
}

async function submitReview() {
  error.value = ''
  status.value = ''

  if (!content.value.trim()) {
    error.value = 'Le commentaire est requis.'
    return
  }

  loading.value = true

  try {
    const response = await client.post('/reviews', {
      content: content.value.trim(),
      rate: rate.value,
      roomId: props.booking.roomId,
      bookingId: props.booking.id,
    })

    status.value = 'Avis publie avec succes.'
    emit('created', response.data)
    close()
  } catch (err) {
    error.value = err?.response?.data?.error || err?.message || 'Impossible de creer l avis.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.review-popup-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  z-index: 50;
}

.review-popup-card {
  width: min(640px, 100%);
  background: #ffffff;
  border-radius: 1rem;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.18);
  overflow: hidden;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  background: #f8f7fb;
}

.popup-header h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #4c1d95;
}

.popup-header p {
  margin: 0.5rem 0 0;
  color: #4b5563;
}

.close-button {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 50%;
  border: 1px solid rgba(107, 114, 128, 0.2);
  background: #ffffff;
  color: #334155;
  font-size: 1.25rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
}

.close-button:hover {
  transform: translateY(-1px);
  background: #f8fafc;
  border-color: #cbd5e1;
}

.popup-body {
  padding: 1.5rem;
  display: grid;
  gap: 1rem;
}

.field-label {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-weight: 600;
  color: #1f2937;
}

.field-value {
  margin: 0;
  color: #4b5563;
}

.rating-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.rating-option {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.65rem 0.9rem;
  border-radius: 999px;
  background: #f3f4f6;
  cursor: pointer;
}

.rating-option input {
  accent-color: #7c3aed;
}

textarea {
  min-height: 140px;
  resize: vertical;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
  padding: 0.9rem 1rem;
  font-family: inherit;
  font-size: 0.95rem;
  color: #111827;
}

.popup-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-top: 0.75rem;
}

.popup-actions button {
  min-width: 130px;
  padding: 0.9rem 1.2rem;
  border-radius: 0.85rem;
  font-weight: 700;
  transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.popup-actions .primary-button {
  background: #7c3aed;
  color: #ffffff;
  border: none;
  box-shadow: 0 14px 35px rgba(124, 58, 237, 0.18);
}

.popup-actions .primary-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 18px 40px rgba(124, 58, 237, 0.22);
}

.popup-actions .ghost-button {
  background: #ffffff;
  color: #334155;
  border: 1px solid #cbd5e1;
}

.popup-actions .ghost-button:hover {
  background: #f8fafc;
}

.popup-actions button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.status-message {
  margin: 0;
}

.status-message.error {
  color: #b91c1c;
}
</style>
