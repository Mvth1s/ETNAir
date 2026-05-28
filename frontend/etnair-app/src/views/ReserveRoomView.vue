<template>
  <div class="reserve-page">
    <section class="reserve-hero">
      <div>
        <p class="eyebrow">Reservation</p>
        <h1>{{ room?.title || 'Choisir des dates' }}</h1>
        <p class="subtitle">Selectionne tes dates de sejour.</p>
      </div>
      <button class="ghost-button" type="button" @click="goBack">Retour</button>
    </section>

    <section class="reserve-content">
      <div class="calendar-card">
        <div class="calendar-header">
          <button class="nav-button" type="button" @click="goPrevMonth">←</button>
          <div class="month-title">{{ monthLabel }}</div>
          <button class="nav-button" type="button" @click="goNextMonth">→</button>
        </div>

        <div class="weekday-row">
          <span v-for="day in weekDays" :key="day" class="weekday">{{ day }}</span>
        </div>

        <div class="calendar-grid">
          <button
            v-for="cell in monthCells"
            :key="cell.key"
            class="day-cell"
            :class="dayClasses(cell)"
            type="button"
            :disabled="cell.isEmpty || cell.status !== 'available'"
            @click="handleDayClick(cell)"
          >
            <span v-if="!cell.isEmpty">{{ cell.label }}</span>
          </button>
        </div>
      </div>

      <aside class="summary-card">
        <h2>Ta reservation</h2>
        <p class="summary-line">Arrivee: <strong>{{ formattedStart || '-' }}</strong></p>
        <p class="summary-line">Depart: <strong>{{ formattedEnd || '-' }}</strong></p>
        <p class="summary-helper">Clique sur une date de debut puis une date de fin.</p>
        <button class="primary-button" type="button" @click="confirmBooking">
          Confirmer la reservation
        </button>
        <p v-if="statusMessage" class="status-message">{{ statusMessage }}</p>
      </aside>
    </section>

    <div v-if="loading" class="status-box">Chargement des disponibilites...</div>
    <div v-else-if="errorMessage" class="status-box error">{{ errorMessage }}</div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import client from '../api/client'

const route = useRoute()
const router = useRouter()

const room = ref(null)
const availabilities = ref([])
const loading = ref(false)
const errorMessage = ref('')
const statusMessage = ref('')

const selectedStart = ref(null)
const selectedEnd = ref(null)
const currentMonth = ref(new Date())

const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

const monthLabel = computed(() => {
  const date = currentMonth.value
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(date)
})

const formattedStart = computed(() => formatDate(selectedStart.value))
const formattedEnd = computed(() => formatDate(selectedEnd.value))

const monthCells = computed(() => buildMonthCells(currentMonth.value))

function formatDate(date) {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date)
}

function toNoon(date) {
  const safe = new Date(date)
  safe.setHours(12, 0, 0, 0)
  return safe
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

function goPrevMonth() {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() - 1, 1)
}

function goNextMonth() {
  currentMonth.value = new Date(currentMonth.value.getFullYear(), currentMonth.value.getMonth() + 1, 1)
}

function goBack() {
  router.back()
}

function availabilityStatus(date) {
  const day = toNoon(date)
  const blocked = availabilities.value.some((availability) => {
    if (availability.isAvailable !== false) return false
    return isDateInRange(day, availability)
  })

  if (blocked) return 'blocked'

  const available = availabilities.value.some((availability) => {
    if (availability.isAvailable !== true) return false
    return isDateInRange(day, availability)
  })

  return available ? 'available' : 'unavailable'
}

function isDateInRange(date, availability) {
  const start = toNoon(availability.startDate)
  const end = toNoon(availability.endDate)
  return date >= start && date < end
}

function buildMonthCells(date) {
  const start = startOfMonth(date)
  const end = endOfMonth(date)
  const firstWeekday = (start.getDay() + 6) % 7
  const daysInMonth = end.getDate()
  const cells = []

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push({ key: `empty-${i}`, isEmpty: true })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const cellDate = new Date(date.getFullYear(), date.getMonth(), day)
    const status = availabilityStatus(cellDate)
    cells.push({
      key: cellDate.toISOString(),
      label: day,
      date: cellDate,
      status,
      isEmpty: false,
    })
  }

  return cells
}

function isSameDay(a, b) {
  return a && b && a.toDateString() === b.toDateString()
}

function isBetween(date, start, end) {
  if (!start || !end) return false
  return date > start && date < end
}

function dayClasses(cell) {
  if (cell.isEmpty) return 'is-empty'

  const classes = [`is-${cell.status}`]
  if (isSameDay(cell.date, selectedStart.value)) classes.push('is-start')
  if (isSameDay(cell.date, selectedEnd.value)) classes.push('is-end')
  if (isBetween(cell.date, selectedStart.value, selectedEnd.value)) classes.push('is-range')
  return classes
}

function handleDayClick(cell) {
  if (cell.isEmpty || cell.status !== 'available') return

  statusMessage.value = ''

  if (!selectedStart.value || selectedEnd.value) {
    selectedStart.value = cell.date
    selectedEnd.value = null
    return
  }

  if (cell.date <= selectedStart.value) {
    selectedStart.value = cell.date
    selectedEnd.value = null
    return
  }

  if (!isRangeAvailable(selectedStart.value, cell.date)) {
    statusMessage.value = 'La periode contient des dates indisponibles.'
    return
  }

  selectedEnd.value = cell.date
}

function isRangeAvailable(start, end) {
  const cursor = new Date(start)
  while (cursor <= end) {
    if (availabilityStatus(cursor) !== 'available') return false
    cursor.setDate(cursor.getDate() + 1)
  }
  return true
}

async function confirmBooking() {
  if (!selectedStart.value || !selectedEnd.value) {
    statusMessage.value = 'Selectionne une date de debut et de fin.'
    return
  }

  statusMessage.value = ''
  try {
    await client.post('/bookings', {
      roomId: Number(route.params.id),
      startDate: toNoon(selectedStart.value).toISOString(),
      endDate: toNoon(selectedEnd.value).toISOString(),
    })

    statusMessage.value = 'Reservation confirmee.'
    await fetchRoomDetails()
  } catch (error) {
    if (error?.response?.status === 401) {
      statusMessage.value = 'Connexion requise pour reserver.'
      return
    }

    statusMessage.value = 'Impossible de creer la reservation.'
  }
}

async function fetchRoomDetails() {
  const roomId = Number(route.params.id)
  if (!roomId) {
    errorMessage.value = 'Identifiant du logement invalide.'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    const [roomResponse, availabilityResponse] = await Promise.all([
      client.get(`/rooms/${roomId}`),
      client.get('/availabilities'),
    ])

    room.value = roomResponse.data
    availabilities.value = availabilityResponse.data.filter((availability) => availability.roomId === roomId)
  } catch (error) {
    errorMessage.value = 'Impossible de charger les disponibilites.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchRoomDetails)
watch(() => route.params.id, fetchRoomDetails)
</script>

<style scoped>
.reserve-page {
  min-height: 100vh;
  padding: 2.5rem 1.5rem 4rem;
  background: linear-gradient(180deg, #ffffff 0%, #f8f7fb 100%);
  color: #111827;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.reserve-hero {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.eyebrow {
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.2em;
  color: #7c3aed;
  font-weight: 600;
}

.reserve-hero h1 {
  margin: 0.4rem 0 0.3rem;
  font-size: 2.2rem;
  color: #4c1d95;
}
.summary-card h2 {
  color: #4c1d95;
}

.subtitle {
  color: #6b7280;
  margin: 0;
}

.ghost-button {
  background: transparent;
  border: 1px solid #e5e7eb;
  color: #111827;
  padding: 0.6rem 1rem;
  border-radius: 999px;
  font-weight: 600;
  cursor: pointer;
}

.reserve-content {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 2rem;
}

.calendar-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.6rem;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.calendar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.month-title {
  font-size: 1.1rem;
  font-weight: 700;
  text-transform: capitalize;
}

.nav-button {
  background: #ede9fe;
  border: none;
  padding: 0.4rem 0.8rem;
  border-radius: 10px;
  cursor: pointer;
}

.weekday-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.85rem;
  text-transform: uppercase;
  font-weight: 600;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.5rem;
}

.day-cell {
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  border: none;
  background: #f9fafb;
  font-weight: 600;
  cursor: pointer;
  color: #111827;
  position: relative;
}

.day-cell:disabled {
  cursor: not-allowed;
}

.day-cell.is-empty {
  background: transparent;
  cursor: default;
}

.day-cell.is-available {
  background: #ede9fe;
  color: #4c1d95;
}

.day-cell.is-blocked {
  background: #9ca3af;
  color: #1f2937;
}

.day-cell.is-unavailable {
  background: #9ca3af;
  color: #1f2937;
}

.day-cell.is-range {
  background: #7c3aed;
  color: #ffffff;
}

.day-cell.is-start,
.day-cell.is-end {
  background: #7c3aed;
  color: #ffffff;
}

.summary-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 1.6rem;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.summary-card h2 {
  margin: 0;
}

.summary-line {
  margin: 0;
  color: #374151;
}

.summary-helper {
  margin: 0;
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

.primary-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

.status-message {
  font-size: 0.9rem;
  color: #6b7280;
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

@media (max-width: 900px) {
  .reserve-content {
    grid-template-columns: 1fr;
  }
}
</style>
