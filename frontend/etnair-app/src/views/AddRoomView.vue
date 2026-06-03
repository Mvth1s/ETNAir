<template>
  <div class="page">
    <div class="container">

      <div class="page-header">
        <p class="eyebrow">Hôte</p>
        <h1>Créer une annonce</h1>
        <div class="host-tip">
          <span class="tip-icon">✨</span>
          <span class="tip-text">Quelques minutes suffisent pour publier votre logement.</span>
        </div>
      </div>

      <div v-if="globalError" class="error-banner">{{ globalError }}</div>

      <div v-if="success" class="success-container">
        <svg class="success-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <div class="success-message">Annonce créée avec succès !</div>
        <p class="success-hint">Pense a aller dans "Mon espace" pour ajouter les disponibilites.</p>
        <button class="success-link" type="button" @click="goToMonEspace">Aller a Mon espace</button>
      </div>

      <div v-if="!success" class="content-grid">

        <!-- Formulaire principal -->
        <form class="main-card" @submit.prevent="handleSubmit">

          <h2>Informations générales</h2>

          <div class="form-group">
            <label class="label">Titre <span class="required">*</span></label>
            <input
              v-model="form.title"
              type="text"
              class="input"
              :class="{ error: errors.title }"
              placeholder="Ex: Appartement lumineux au centre-ville"
              @input="errors.title = ''"
            />
            <div v-if="errors.title" class="error-message">{{ errors.title }}</div>
          </div>

          <div class="form-group">
            <label class="label">Description</label>
            <textarea
              v-model="form.description"
              class="input textarea"
              placeholder="Décrivez votre logement, ses équipements, son ambiance..."
              rows="5"
            ></textarea>
          </div>

          <h2>Localisation</h2>

          <div class="form-group">
            <label class="label">Ville <span class="required">*</span></label>
            <input
              v-model="form.city"
              type="text"
              class="input"
              :class="{ error: errors.city }"
              placeholder="Paris"
              @input="errors.city = ''"
            />
            <div v-if="errors.city" class="error-message">{{ errors.city }}</div>
          </div>

          <div class="form-group">
            <label class="label">Adresse <span class="required">*</span></label>
            <input
              v-model="form.address"
              type="text"
              class="input"
              placeholder="12 rue de la Paix"
            />
          </div>
        </form>

        <!-- Carte latérale -->
        <aside class="side-card">
          <p class="card-eyebrow">Tarif & Capacité</p>

          <div class="form-group">
            <label class="label">Prix / nuit (€) <span class="required">*</span></label>
            <input
              v-model="form.price"
              type="number"
              min="0"
              class="input"
              :class="{ error: errors.price }"
              placeholder="120"
              @input="errors.price = ''"
            />
            <div v-if="errors.price" class="error-message">{{ errors.price }}</div>
          </div>

          <div class="form-group">
            <label class="label">Nombre de chambres</label>
            <input
              v-model="form.numberOfRooms"
              type="number"
              min="1"
              class="input"
              placeholder="3"
            />
          </div>

          <div v-if="form.price" class="price-preview">
            <span>{{ formatPrice(form.price) }}</span>
            <span class="price-caption">par nuit</span>
          </div>

          <button class="primary-button" :disabled="loading" :class="{ loading }" @click="handleSubmit">
            <span v-if="loading" class="spinner"></span>
            <span v-if="loading">Publication...</span>
            <span v-else>Publier l'annonce</span>
          </button>

          <p class="card-caption">Les champs marqués <span class="required">*</span> sont obligatoires</p>
        </aside>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import client from '../api/client'

const router = useRouter()

const form = ref({
  title: '',
  description: '',
  price: '',
  numberOfRooms: '',
  city: '',
  address: '',
  latitude: '',
  longitude: '',
})

const errors = ref({ title: '', price: '', city: '' })
const globalError = ref('')
const loading = ref(false)
const success = ref(false)

const geocoding = ref(false)
const geocodeError = ref('')
let geocodeTimer = null

// Debounce sur adresse + ville
watch([() => form.value.address, () => form.value.city], () => {
  clearTimeout(geocodeTimer)
  if (!form.value.address && !form.value.city) return

  geocodeTimer = setTimeout(() => {
    geocode()
  }, 800) // 800ms après arrêt de frappe
})

async function geocode() {
  const query = [form.value.address, form.value.city].filter(Boolean).join(', ')
  if (!query) return

  geocoding.value = true
  geocodeError.value = ''

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`
    )
    const data = await res.json()

    if (data.length > 0) {
      form.value.latitude = parseFloat(data[0].lat).toFixed(6)
      form.value.longitude = parseFloat(data[0].lon).toFixed(6)
    } else {
      geocodeError.value = 'Adresse introuvable'
    }
  } catch {
    geocodeError.value = 'Erreur de géocodage'
  } finally {
    geocoding.value = false
  }
}

function formatPrice(value) {
  if (!value) return ''
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(Number(value))
}

function validate() {
  errors.value = { title: '', price: '', city: '' }
  let valid = true

  if (!form.value.title.trim()) {
    errors.value.title = 'Le titre est requis'
    valid = false
  }
  if (!form.value.price && form.value.price !== 0) {
    errors.value.price = 'Le prix est requis'
    valid = false
  }
  if (parseFloat(form.value.price) < 0) {
    errors.value.price = 'Le prix doit être positif'
    valid = false
  }
  if (!form.value.city.trim()) {
    errors.value.city = 'La ville est requise'
    valid = false
  }

  return valid
}

async function handleSubmit() {
  globalError.value = ''
  if (!validate()) return

  if (!form.value.latitude || !form.value.longitude) {
    await geocode()
  }

  loading.value = true

  try {
    await client.post('/rooms', {
      title: form.value.title,
      description: form.value.description || undefined,
      price: form.value.price,
      numberOfRooms: form.value.numberOfRooms || undefined,
      city: form.value.city,
      address: form.value.address || undefined,
      latitude: form.value.latitude || undefined,
      longitude: form.value.longitude || undefined,
    })

    success.value = true
  } catch (err) {
    globalError.value = err.response?.data?.error || err.message || 'Erreur lors de la création'
    loading.value = false
  }
}

function goToMonEspace() {
  router.push('/mon-espace')
}
</script>

<style scoped>
.page {
  background: #f8f7fb;
  color: #111827;
  padding: 2.5rem 1.5rem 4rem;
  min-height: 100vh;
}

.container {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-header {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.eyebrow {
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  color: #7c3aed;
  font-weight: 600;
  margin: 0;
}

h1 {
  font-size: 2.2rem;
  margin: 0.3rem 0 0.2rem;
  color: #4c1d95;
}

.subtitle {
  color: #6b7280;
  font-size: 1rem;
  margin: 0;
}

.error-banner {
  background: #fee2e2;
  color: #dc2626;
  padding: 12px 16px;
  border-radius: 14px;
  font-size: 14px;
  border: 1px solid #fecaca;
}

.host-tip {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  width: fit-content;
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
  border: 1px solid rgba(124, 58, 237, 0.15);
  color: #5b21b6;
  font-size: 0.85rem;
  font-weight: 600;
  margin-top: 0.5rem;
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.08);
  animation: slide-right 0.6s 0.3s ease both;
}

.tip-icon {
  font-size: 1rem;
  filter: drop-shadow(0 0 8px rgba(124, 58, 237, 0.3));
}

.tip-text {
  letter-spacing: -0.01em;
}

.success-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 80px 20px;
  text-align: center;
}

.success-checkmark {
  width: 56px;
  height: 56px;
  color: #22c55e;
  stroke-width: 2.5;
}

.success-message {
  font-size: 20px;
  font-weight: 700;
  color: #166534;
}

.success-hint {
  margin: 0;
  color: #4b5563;
  font-size: 0.95rem;
}

.success-link {
  border: 1px solid #c4b5fd;
  background: #ede9fe;
  color: #4c1d95;
  padding: 0.6rem 1rem;
  border-radius: 999px;
  font-weight: 700;
  cursor: pointer;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 2rem;
  align-items: start;
}

.main-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.8rem;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.main-card h2 {
  color: #4c1d95;
  font-size: 1.1rem;
  margin: 0.4rem 0 0;
}

.side-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.8rem;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.card-eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: #7c3aed;
  font-size: 0.7rem;
  font-weight: 700;
  margin: 0;
}

.price-preview {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 2rem;
  font-weight: 800;
  color: #111827;
}

.price-caption {
  font-size: 0.9rem;
  font-weight: 400;
  color: #6b7280;
}

.card-caption {
  font-size: 0.8rem;
  color: #9ca3af;
  text-align: center;
  margin: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.feature-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.label {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
}

.required {
  color: #7c3aed;
}

.input {
  padding: 12px 14px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  font-family: inherit;
  color: #1f2937;
  background: #ffffff;
  transition: border-color 0.2s, box-shadow 0.2s;
  width: 100%;
  box-sizing: border-box;
}

.input:focus {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
}

.input.error {
  border-color: #ef4444;
}

.textarea {
  resize: vertical;
  min-height: 120px;
}

.error-message {
  font-size: 12px;
  color: #ef4444;
}

.primary-button {
  background: #7c3aed;
  color: #ffffff;
  border: none;
  padding: 0.85rem 1rem;
  border-radius: 12px;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  width: 100%;
}

.primary-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(124, 58, 237, 0.3);
}

.primary-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}

.geocode-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.geocode-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 2px dashed #c4b5fd;
  border-radius: 12px;
  background: #faf5ff;
  color: #7c3aed;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
  width: 100%;
  justify-content: center;
}

.geocode-btn:hover:not(:disabled) {
  background: #ede9fe;
  border-color: #7c3aed;
}

.geocode-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner--purple {
  border-color: #7c3aed;
  border-top-color: transparent;
}

.coords-preview {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  padding: 8px 14px;
  font-size: 13px;
  color: #166534;
  font-weight: 600;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 900px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .feature-row {
    grid-template-columns: 1fr;
  }
}
</style>