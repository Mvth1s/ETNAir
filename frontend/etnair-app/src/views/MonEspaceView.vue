<template>
  <div class="espace-page">
    <section class="espace-hero">
      <div>
        <p class="eyebrow">Mon espace</p>
        <h1>Gerer mes reservations</h1>
        <p class="subtitle">Consulte et ajuste tes reservations en cours.</p>
      </div>
    </section>

    <section class="section-card">
      <div class="section-header">
        <h2>Mes reservations</h2>
      </div>

      <div v-if="bookingsLoading" class="status-box">Chargement des reservations...</div>
      <div v-else-if="bookingsError" class="status-box error">{{ bookingsError }}</div>
      <div v-else-if="userBookings.length === 0" class="status-box">Aucune reservation pour le moment.</div>
      <div v-else class="bookings-columns">
        <div class="bookings-col">
          <h3 class="col-title">À venir</h3>
          <div v-if="upcomingBookings.length === 0" class="muted">Aucune réservation à venir.</div>
          <article v-for="booking in upcomingBookings" :key="booking.id" class="booking-card">
            <div>
              <h3>
                <button class="booking-link-button" type="button" @click="goToRoomDetails(booking.room?.id)">
                  {{ booking.room?.title || 'Logement' }}
                </button>
              </h3>
              <p class="booking-dates">{{ formatDate(booking.startDate) }} → {{ formatDate(booking.endDate) }}</p>
            </div>
            <div class="booking-actions">
              <button class="primary-button" type="button" @click="openBookingEditor(booking)">
                Modifier dates
              </button>
              <button class="ghost-button" type="button" @click="deleteBooking(booking)">
                Annuler ma réservation
              </button>
            </div>
          </article>
        </div>

        <div class="bookings-col bookings-col--past">
          <h3 class="col-title">Passées</h3>
          <div v-if="pastBookings.length === 0" class="muted">Aucune réservation passée.</div>
          <article v-for="booking in pastBookings" :key="booking.id" class="booking-card booking-card--past">
            <div>
              <h3>
                <button class="booking-link-button" type="button" @click="goToRoomDetails(booking.room?.id)">
                  {{ booking.room?.title || 'Logement' }}
                </button>
              </h3>
              <p class="booking-dates">{{ formatDate(booking.startDate) }} → {{ formatDate(booking.endDate) }}</p>
            </div>
            <div class="booking-actions">
              <button
                v-if="canReviewBooking(booking)"
                class="review-button"
                type="button"
                @click="openReviewPopup(booking)"
              >
                ⭐ Laisser un avis
              </button>
              <div v-else-if="bookingHasReview(booking)" class="review-preview-box">
                <div class="review-preview-header">
                  <span class="review-preview-rate">⭐ Avis déposé ({{ getReviewForBooking(booking)?.rate }})</span> 
                  <button class="delete-review-btn" title="Supprimer l'avis" @click="deleteReview(getReviewForBooking(booking)?.id)">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
                    </svg>
                  </button>
                </div>
                <p class="review-preview-content">{{ getReviewForBooking(booking)?.content }}</p>
              </div>
            </div>
          </article>
        </div>
      </div>

      <div v-if="selectedBooking" class="booking-editor">
        <div class="editor-header">
          <div>
            <h3>Modifier la reservation</h3>
            <p class="editor-subtitle">{{ selectedBooking.room?.title || 'Logement' }}</p>
          </div>
          <button class="ghost-button" type="button" @click="closeBookingEditor">Fermer</button>
        </div>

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

        <div class="editor-actions">
          <div>
            <p class="summary-line">Arrivee: <strong>{{ formattedStart || '-' }}</strong></p>
            <p class="summary-line">Depart: <strong>{{ formattedEnd || '-' }}</strong></p>
            <p class="summary-helper">Selectionne une nouvelle plage disponible.</p>
          </div>
          <button class="primary-button" type="button" @click="updateBookingDates">
            Mettre a jour
          </button>
        </div>
        <p v-if="bookingStatus" class="status-message">{{ bookingStatus }}</p>
      </div>
    </section>

  <ReviewPopup
    v-if="reviewPopupBooking"
    :booking="reviewPopupBooking"
    @close="closeReviewPopup"
    @created="handleReviewCreated"
  />

    <section class="section-card">
      <div class="section-header">
        <h2>Gerer mes logements</h2>
        <div class="section-actions">
          <p class="subtitle">Ajoute des disponibilites et consulte les reservations.</p>
          <button class="primary-button" type="button" @click="goToAddRoom">
            Ajouter un nouveau logement
          </button>
        </div>
      </div>

      <div v-if="roomsLoading" class="status-box">Chargement des logements...</div>
      <div v-else-if="roomsError" class="status-box error">{{ roomsError }}</div>
      <template v-else>
        <div v-if="deleteRoomError" class="status-box error">{{ deleteRoomError }}</div>
        <div v-if="ownerRooms.length === 0" class="status-box">Aucun logement publie.</div>
        <div v-else class="rooms-grid">
        <article v-for="room in ownerRooms" :key="room.id" class="room-card">

          <div class="room-head">
            <h3>{{ room.title }}</h3>
            <p class="room-meta">{{ room.city }}</p>
          </div>

          <div class="room-actions">
            <button class="ghost-button" type="button" @click="deleteRoom(room)">
              Supprimer le logement
            </button>
          </div>

          <form class="availability-form" @submit.prevent="createAvailability(room.id)">
            <label>
              Debut
              <input v-model="availabilityForms[room.id].startDate" type="date" required />
            </label>
            <label>
              Fin
              <input
                v-model="availabilityForms[room.id].endDate"
                type="date"
                required
                :min="availabilityForms[room.id].startDate || ''"
              />
            </label>
            <label class="checkbox">
              <input v-model="availabilityForms[room.id].isAvailable" type="checkbox" />
              Disponible
            </label>
            <button class="primary-button" type="submit">Ajouter une disponibilité</button>
          </form>
          <p v-if="availabilityForms[room.id].status" class="status-message">
            {{ availabilityForms[room.id].status }}
          </p>

          <div class="room-bookings">
            <h4>Reservations de ce logement</h4>
            <div v-if="roomBookings(room.id).length === 0" class="muted">Aucune reservation.</div>
            <ul v-else>
              <li v-for="booking in roomBookings(room.id)" :key="booking.id" class="bkg-item">
                <span class="bkg-range">{{ formatDate(booking.startDate) }} → {{ formatDate(booking.endDate) }}</span>
                <span v-if="booking.user" class="bkg-user">
                  — {{ booking.user.firstName }} {{ booking.user.lastName }}
                </span>
              </li>
            </ul>
          </div>

          <div class="room-cal-wrapper">

            <div class="room-calendar">
              <h4>Calendrier</h4>
              <div class="room-cal-header">
                <button class="nav-button" type="button" @click="prevRoomMonth(room.id)">←</button>
                <span class="month-title">{{ roomMonthLabel(room.id) }}</span>
                <button class="nav-button" type="button" @click="nextRoomMonth(room.id)">→</button>
              </div>
              <div class="weekday-row">
                <span v-for="d in weekDays" :key="d" class="weekday">{{ d }}</span>
              </div>
              <div class="calendar-grid">
                <div
                  v-for="cell in roomMonthCells(room.id)"
                  :key="cell.key"
                  class="day-cell-ro"
                  :class="roomDayClass(cell)"
                  :title="cell.status === 'available' ? 'Modifier ou supprimer la disponibilité' : ''"
                  @click="!cell.isEmpty ? selectRoomAvailDay(room.id, cell.date) : null"
                  :style="!cell.isEmpty ? 'cursor: pointer' : ''"
                >
                  <span v-if="!cell.isEmpty">{{ cell.label }}</span>
                </div>
              </div>
              <div class="cal-legend">
                <span class="legend-item"><span class="legend-dot legend-available"></span>Disponible</span>
                <span class="legend-item"><span class="legend-dot legend-booked"></span>Réservé</span>
                <span class="legend-item"><span class="legend-dot legend-none"></span>Non renseigné</span>
              </div>
            </div>

            <div class="room-availabilities" v-if="selectedRoomAvailDay[room.id]">
              <h4>Disponibilités — {{ formatDate(selectedRoomAvailDay[room.id]) }}</h4>
              <div v-if="filteredAvailabilities(room.id).length === 0" class="muted">Aucune disponibilité ce mois-ci.</div>
              <ul v-else>
                <li v-for="availability in filteredAvailabilities(room.id)" :key="availability.id" class="availability-item">
                  <div class="availability-info">
                    {{ formatDate(availability.startDate) }} → {{ formatDate(availability.endDate) }}
                    <span class="pill" :class="availability.isAvailable ? 'pill-available' : 'pill-blocked'">
                      {{ availability.isAvailable ? 'Disponible' : 'Indisponible' }}
                    </span>
                  </div>

                  <div v-if="editingAvailability?.id === availability.id" class="availability-editor">
                    <label>
                      Début
                      <input v-model="editingAvailability.startDate" type="date" required />
                    </label>
                    <label>
                      Fin
                      <input v-model="editingAvailability.endDate" type="date" required:min="editingAvailability.startDate || ''" />
                    </label>
                    <div class="availability-editor-actions">
                      <button class="primary-button small" type="button" @click="saveAvailability(room.id)">Enregistrer</button>
                      <button class="ghost-button small" type="button" @click="cancelEditAvailability">Annuler</button>
                    </div>
                    <p v-if="editingAvailability.error" class="status-message error">{{ editingAvailability.error }}</p>
                  </div>

                  <div class="availability-actions">
                    <button v-if="availability.isAvailable" class="ghost-button small" type="button" @click="startEditAvailability(availability)">Modifier</button>
                    <button v-if="availability.isAvailable" class="ghost-button small danger" type="button" @click="removeAvailability(availability, room.id)">Supprimer</button>
                  </div>
                  <p v-if="availabilityDeleteErrors[availability.id]" class="status-message error">
                    {{ availabilityDeleteErrors[availability.id] }}
                  </p>
                </li>
              </ul>
            </div>

          </div>

        </article>
      </div>
      </template>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import client from '../api/client'
import { useAuthStore } from '../stores/auth'
import ReviewPopup from '../components/ReviewPopup.vue'

const authStore = useAuthStore()
const router = useRouter()

const bookings = ref([])
const bookingsLoading = ref(false)
const bookingsError = ref('')
const bookingStatus = ref('')

const rooms = ref([])
const roomsLoading = ref(false)
const roomsError = ref('')
const deleteRoomError = ref('')
const availabilities = ref([])

const selectedBooking = ref(null)
const bookingStart = ref(null)
const bookingEnd = ref(null)
const currentMonth = ref(new Date())
const bookingAvailabilities = ref([])

const availabilityForms = ref({})

const roomCurrentMonths = ref({})
const selectedRoomAvailDay = ref({})
const reviews = ref([])
const reviewPopupBooking = ref(null)
const reviewStatus = ref('')

const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

const userBookings = computed(() => {
	const userId = authStore.user?.id
	return bookings.value.filter((booking) => Number(booking.userId) === Number(userId))
})

const upcomingBookings = computed(() =>
  userBookings.value.filter((b) => !bookingIsPast(b))
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
)

const pastBookings = computed(() =>
  userBookings.value.filter((b) => bookingIsPast(b))
    .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
)

const ownerRooms = computed(() => {
	const userId = authStore.user?.id
	return rooms.value.filter((room) => Number(room.userId) === Number(userId))
})

function bookingHasReview(booking) {
  return reviews.value.some((review) => Number(review.bookingId) === Number(booking.id))
}

function getReviewForBooking(booking) {
  return reviews.value.find((review) => Number(review.bookingId) === Number(booking.id))
}

async function deleteReview(reviewId) {
  if (!reviewId) return
  if (!confirm('Voulez-vous vraiment supprimer cet avis ?')) return

  try {
    await client.delete(`/reviews/${reviewId}`)
    reviews.value = reviews.value.filter((r) => r.id !== reviewId)
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'avis', error)
  }
}

function bookingIsPast(booking) {
  if (!booking?.endDate) return false
  const endDate = toLocalDate(new Date(booking.endDate))
  const today = toLocalDate(new Date())
  return endDate < today
}

function canReviewBooking(booking) {
  return (
    Number(booking.userId) === Number(authStore.user?.id) &&
    bookingIsPast(booking) &&
    !bookingHasReview(booking)
  )
}

const formattedStart = computed(() => formatDate(bookingStart.value))
const formattedEnd = computed(() => formatDate(bookingEnd.value))

const monthLabel = computed(() => {
	const date = currentMonth.value
	return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(date)
})

const monthCells = computed(() => buildMonthCells(currentMonth.value))

const editingAvailability = ref(null)
const availabilityDeleteErrors = ref({})

function formatDate(date) {
	if (!date) return ''
	return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
}

/**
 * Utility: Creates a Date object at 00:00 local time.
 * This neutralizes GMT/timezone offsets by focusing only on YYYY, MM, DD.
 */
function toLocalDate(date) {
	if (!date) return null
	const d = new Date(date)
	return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function getApiErrorMessage(error, fallbackMessage) {
  return error?.response?.data?.error || error?.response?.data?.message || error?.message || fallbackMessage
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

function availabilityStatus(date) {
	const day = toLocalDate(date)

	if (isDayInSelectedBooking(day)) {
		return 'available'
	}

	// S'assurer que les autres bookings pour ce logement sont vérifiés (pour ne pas proposer une date déjà prise)
	if (selectedBooking.value) {
		const isBlockedByOtherBooking = bookings.value.some((b) => {
			if (Number(b.id) === Number(selectedBooking.value.id)) return false
			if (Number(b.roomId) !== Number(selectedBooking.value.roomId)) return false
			const start = toLocalDate(new Date(b.startDate))
			const end = toLocalDate(new Date(b.endDate))
			return day >= start && day <= end
		})
		if (isBlockedByOtherBooking) return 'blocked'
	}

	const blocked = bookingAvailabilities.value.some((availability) => {
		if (availability.isAvailable !== false) return false
		return isDateInRange(day, availability)
	})

	if (blocked) return 'blocked'

	const available = bookingAvailabilities.value.some((availability) => {
		if (availability.isAvailable !== true) return false
		return isDateInRange(day, availability)
	})

	return available ? 'available' : 'unavailable'
}

function isDayInSelectedBooking(day) {
	if (!selectedBooking.value) return false
	const start = toLocalDate(new Date(selectedBooking.value.startDate))
	const end = toLocalDate(new Date(selectedBooking.value.endDate))
	const d = toLocalDate(day)
	return d >= start && d <= end
}

function isDateInRange(date, availability) {
	const start = toLocalDate(new Date(availability.startDate))
	const end = toLocalDate(new Date(availability.endDate))
	const d = toLocalDate(date)
	return d >= start && d <= end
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
	if (isSameDay(cell.date, bookingStart.value)) classes.push('is-start')
	if (isSameDay(cell.date, bookingEnd.value)) classes.push('is-end')
	if (isBetween(cell.date, bookingStart.value, bookingEnd.value)) classes.push('is-range')
	return classes
}

function handleDayClick(cell) {
	if (cell.isEmpty || cell.status !== 'available') return

	bookingStatus.value = ''

	if (!bookingStart.value || bookingEnd.value) {
		bookingStart.value = toLocalDate(cell.date)
		bookingEnd.value = null
		return
	}

	const clickedDate = toLocalDate(cell.date)
	const start = toLocalDate(bookingStart.value)

	if (clickedDate <= start) {
		bookingStart.value = clickedDate
		bookingEnd.value = null
		return
	}

	if (!isRangeAvailable(start, clickedDate)) {
		bookingStatus.value = 'La periode contient des dates indisponibles.'
		return
	}

	bookingEnd.value = clickedDate
}

function isRangeAvailable(start, end) {
	const cursor = toLocalDate(start)
	const limit = toLocalDate(end)
	while (cursor <= limit) {
		if (availabilityStatus(cursor) !== 'available') return false
		cursor.setDate(cursor.getDate() + 1)
	}
	return true
}

function startEditAvailability(availability) {
  editingAvailability.value = {
    id: availability.id,
    roomId: availability.roomId,
    startDate: availability.startDate.slice(0, 10),
    endDate: availability.endDate.slice(0, 10),
    error: '',
  }
}

function cancelEditAvailability() {
  editingAvailability.value = null
}

async function fetchAllData() {
  bookingsLoading.value = true
  roomsLoading.value = true
  bookingsError.value = ''
  roomsError.value = ''

  try {
    const [bookingsRes, roomsRes, reviewsRes] = await Promise.all([
      client.get('/bookings'),
      client.get('/rooms'),
      client.get('/reviews'),
    ])

    bookings.value = bookingsRes.data
    rooms.value = roomsRes.data
    reviews.value = reviewsRes.data

    try {
      const availRes = await client.get('/availabilities')
      availabilities.value = availRes.data

      // ✏️ MODIFIÉ : met à jour bookingAvailabilities si un booking editor est ouvert
      if (selectedBooking.value) {
        bookingAvailabilities.value = availRes.data.filter(
          (availability) => Number(availability.roomId) === Number(selectedBooking.value.roomId)
        )
      }
    } catch {
      availabilities.value = []
      if (selectedBooking.value) {
        bookingAvailabilities.value = []
      }
    }

    ownerRooms.value.forEach((room) => {
      if (!availabilityForms.value[room.id]) {
        availabilityForms.value[room.id] = {
          startDate: '',
          endDate: '',
          isAvailable: true,
          status: '',
        }
      }
    })
  } catch (error) {
    bookingsError.value = 'Impossible de charger les reservations.'
    roomsError.value = 'Impossible de charger les logements.'
  } finally {
    bookingsLoading.value = false
    roomsLoading.value = false
  }
}

function roomBookings(roomId) {
	return bookings.value.filter((booking) => Number(booking.roomId) === Number(roomId))
}

function roomAvailabilities(roomId) {
	return availabilities.value.filter((availability) => Number(availability.roomId) === Number(roomId))
}

function getRoomMonth(roomId) {
  if (!roomCurrentMonths.value[roomId]) {
    roomCurrentMonths.value[roomId] = new Date()
  }
  return roomCurrentMonths.value[roomId]
}

function prevRoomMonth(roomId) {
  const d = getRoomMonth(roomId)
  roomCurrentMonths.value[roomId] = new Date(d.getFullYear(), d.getMonth() - 1, 1)
}

function nextRoomMonth(roomId) {
  const d = getRoomMonth(roomId)
  roomCurrentMonths.value[roomId] = new Date(d.getFullYear(), d.getMonth() + 1, 1)
}

function roomMonthLabel(roomId) {
  return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(getRoomMonth(roomId))
}

function roomMonthCells(roomId) {
  return buildMonthCells(getRoomMonth(roomId), roomId)
}

function roomDayStatus(date, roomId) {
  const day = toLocalDate(date)
  const roomAvails = availabilities.value.filter((a) => Number(a.roomId) === Number(roomId))
  const roomBkgs = bookings.value.filter((b) => Number(b.roomId) === Number(roomId))

  const isBooked = roomBkgs.some((b) => {
    const s = toLocalDate(new Date(b.startDate))
    const e = toLocalDate(new Date(b.endDate))
    return day >= s && day <= e
  })
  if (isBooked) return 'booked'

  const blocked = roomAvails.some((a) => {
    if (a.isAvailable !== false) return false
    return day >= toLocalDate(new Date(a.startDate)) &&
           day <= toLocalDate(new Date(a.endDate))
  })
  if (blocked) return 'blocked'

  const available = roomAvails.some((a) => {
    if (a.isAvailable !== true) return false
    return day >= toLocalDate(new Date(a.startDate)) &&
           day <= toLocalDate(new Date(a.endDate))
  })
  return available ? 'available' : 'none'
}

// On surcharge buildMonthCells pour accepter un roomId optionnel
function buildMonthCells(date, roomId = null) {
  const start = startOfMonth(date)
  const end = endOfMonth(date)
  const firstWeekday = (start.getDay() + 6) % 7
  const daysInMonth = end.getDate()
  const cells = []

  for (let i = 0; i < firstWeekday; i++) {
    cells.push({ key: `empty-${i}`, isEmpty: true })
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cellDate = new Date(date.getFullYear(), date.getMonth(), day)
    const status = roomId !== null
      ? roomDayStatus(cellDate, roomId)
      : availabilityStatus(cellDate)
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

function roomDayClass(cell) {
  if (cell.isEmpty) return 'is-empty'
  return `is-ro-${cell.status}`
}

function selectRoomAvailDay(roomId, date) {
  const current = selectedRoomAvailDay.value[roomId]
  if (current && current.toDateString() === date.toDateString()) {
    selectedRoomAvailDay.value[roomId] = null
  } else {
    selectedRoomAvailDay.value[roomId] = date
  }
}

function filteredAvailabilities(roomId) {
  const clickedDate = selectedRoomAvailDay.value[roomId]
  if (!clickedDate) return []

  const year = clickedDate.getFullYear()
  const month = clickedDate.getMonth()
  const monthStart = new Date(year, month, 1)
  const monthEnd = new Date(year, month + 1, 0)

  return availabilities.value
    .filter((a) => {
      if (Number(a.roomId) !== Number(roomId)) return false
      const start = new Date(a.startDate)
      const end = new Date(a.endDate)
      return start <= monthEnd && end >= monthStart
    })
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
}

async function openBookingEditor(booking) {
	selectedBooking.value = booking
	bookingStart.value = new Date(booking.startDate)
	bookingEnd.value = new Date(booking.endDate)
	currentMonth.value = new Date(booking.startDate)
	bookingStatus.value = ''

	try {
		const res = await client.get('/availabilities')
		bookingAvailabilities.value = res.data.filter((availability) => availability.roomId === booking.roomId)
	} catch {
		bookingAvailabilities.value = []
	}
}

function closeBookingEditor() {
	selectedBooking.value = null
	bookingStart.value = null
	bookingEnd.value = null
	bookingAvailabilities.value = []
}

function goToRoomDetails(roomId) {
  if (!roomId) return
  router.push(`/details/${roomId}`)
}

function openReviewPopup(booking) {
  reviewPopupBooking.value = booking
}

function closeReviewPopup() {
  reviewPopupBooking.value = null
}

function handleReviewCreated(review) {
  if (review) {
    reviews.value.push(review)
  }
}

async function updateBookingDates() {
	if (!selectedBooking.value || !bookingStart.value || !bookingEnd.value) {
		bookingStatus.value = 'Selectionne une nouvelle plage.'
		return
	}

  if (bookingEnd.value < bookingStart.value) {
    bookingStatus.value = 'La date de depart doit etre apres la date d arrivee.'
    return
  }

	try {
		await client.put(`/bookings/${selectedBooking.value.id}`, {
			roomId: selectedBooking.value.roomId,
			startDate: new Date(bookingStart.value).toISOString(),
			endDate: new Date(bookingEnd.value).toISOString(),
		})

		bookingStatus.value = 'Reservation mise a jour.'
		await fetchAllData()
		closeBookingEditor()
	} catch (error) {
		bookingStatus.value = 'Impossible de mettre a jour la reservation.'
	}
}

async function deleteBooking(booking) {
	try {
		await client.delete(`/bookings/${booking.id}`)
		bookingStatus.value = 'Reservation supprimee.'
		await fetchAllData()
	} catch (error) {
		bookingStatus.value = 'Impossible de supprimer la reservation.'
	}
}

async function createAvailability(roomId) {
	const form = availabilityForms.value[roomId]
	if (!form.startDate || !form.endDate) {
		form.status = 'Dates requises.'
		return
	}

  if (new Date(form.endDate) < new Date(form.startDate)) {
    form.status = 'La date de fin doit etre apres la date de debut.'
    return
  }

	try {
		await client.post('/availabilities', {
			roomId,
			startDate: new Date(form.startDate).toISOString(),
			endDate: new Date(form.endDate).toISOString(),
			isAvailable: form.isAvailable,
		})

		form.status = 'Disponibilite ajoutee.'
		await fetchAllData()

		if (selectedBooking.value?.roomId === roomId) {
			bookingAvailabilities.value = availabilities.value.filter(
				(availability) => availability.roomId === roomId
			)
		}
	} catch (error) {
		form.status = 'Impossible de creer la disponibilite.'
	}
}

async function deleteRoom(room) {
	deleteRoomError.value = ''
	const now = new Date()
	const inOneMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate())

	const hasUpcomingBooking = bookings.value.some((b) => {
		if (Number(b.roomId) !== Number(room.id)) return false
		const start = new Date(b.startDate)
		const end = new Date(b.endDate)
		return start <= inOneMonth && end >= now
	})

	if (hasUpcomingBooking) {
		deleteRoomError.value = 'Impossible de supprimer ce logement : une réservation est prévue dans moins d\'un mois.'
		return
	}

	try {
		await client.delete(`/rooms/${room.id}`)
		await fetchAllData()
	} catch (error) {
		deleteRoomError.value = error?.response?.data?.error || 'Impossible de supprimer le logement.'
	}
}

async function saveAvailability(roomId) {
  const form = editingAvailability.value
  if (!form.startDate || !form.endDate) {
    form.error = 'Les deux dates sont requises.'
    return
  }

  if (new Date(form.endDate) < new Date(form.startDate)) {
    form.error = 'La date de fin doit etre apres la date de debut.'
    return
  }

  try {
    await client.put(`/availabilities/${form.id}`, {
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
    })
    editingAvailability.value = null
    await fetchAllData()
  } catch (error) {
    form.error = getApiErrorMessage(error, 'Impossible de modifier la disponibilité.')
  }
}

async function removeAvailability(availability, roomId) {
  availabilityDeleteErrors.value[availability.id] = ''
  try {
    await client.delete(`/availabilities/${availability.id}`)
    await fetchAllData()
  } catch (error) {
    availabilityDeleteErrors.value[availability.id] = getApiErrorMessage(
      error,
      'Impossible de supprimer la disponibilité.'
    )
  }
}

onMounted(fetchAllData)

function goToAddRoom() {
	router.push('/add-room')
}
</script>

<style scoped>
.espace-page {
	min-height: 100vh;
	padding: 2.5rem 1.5rem 4rem;
	background: linear-gradient(180deg, #ffffff 0%, #f8f7fb 100%);
	color: #111827;
	display: flex;
	flex-direction: column;
	gap: 2rem;
}

.espace-hero {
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

h1,
h2,
h3,
h4 {
	color: #4c1d95;
}

.subtitle {
	color: #6b7280;
	margin: 0;
}

.section-card {
	max-width: 1100px;
	margin: 0 auto;
	width: 100%;
	background: #ffffff;
	border-radius: 20px;
	padding: 1.8rem;
	box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
	display: flex;
	flex-direction: column;
	gap: 1.4rem;
}

.section-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	gap: 1rem;
}

.section-actions {
	display: flex;
	align-items: center;
	gap: 1rem;
	flex-wrap: wrap;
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

.rooms-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
	gap: 1rem;
}

.bookings-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  align-items: start;
}

.bookings-col {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.bookings-col--past {
  border-left: 2px solid #ede9fe;
  padding-left: 1.5rem;
}

.col-title {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #7c3aed;
  font-weight: 700;
  margin: 0 0 0.4rem;
}

.booking-card--past {
  opacity: 0.75;
  background: #f9fafb;
  border-color: #e5e7eb;
}

.review-button {
  background: #fef9c3;
  border: 1px solid #fde68a;
  color: #92400e;
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: background 0.2s ease;
}

.review-button:hover {
  background: #fef08a;
}

.review-preview-box {
  background: #ffffff;
  border: 1px solid #ede9fe;
  border-radius: 12px;
  padding: 0.8rem;
  margin-top: 0.5rem;
  position: relative;
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.05);
}

.review-preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.4rem;
  gap: 1rem;
}

.review-preview-rate {
  font-weight: 700;
  font-size: 0.85rem;
  color: #111827;
}

.review-preview-content {
  font-size: 0.8rem;
  color: #4b5563;
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.delete-review-btn {
  background: #fee2e2;
  border: none;
  color: #ef4444;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.delete-review-btn:hover {
  background: #fecaca;
  transform: scale(1.1);
}

.review-done {
  font-size: 0.85rem;
  color: #6b7280;
  font-style: italic;
}

@media (max-width: 700px) {
  .bookings-columns {
    grid-template-columns: 1fr;
  }
  .bookings-col--past {
    border-left: none;
    border-top: 2px solid #ede9fe;
    padding-left: 0;
    padding-top: 1rem;
  }
}

.booking-card,
.room-card {
	border: 1px solid #ede9fe;
	border-radius: 16px;
	padding: 1rem;
	display: flex;
	flex-direction: column;
	gap: 0.8rem;
	background: #faf9ff;
}

.booking-actions,
.room-actions {
	display: flex;
	gap: 0.6rem;
	flex-wrap: wrap;
}

.booking-dates {
	color: #6b7280;
	margin: 0.25rem 0 0;
}

.booking-link-button {
  all: unset;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 700;
  color: #4c1d95;
  text-align: left;
}

.booking-link-button:hover {
  text-decoration: underline;
}

.booking-editor {
	border-radius: 18px;
	border: 1px dashed #c4b5fd;
	padding: 1.4rem;
	display: flex;
	flex-direction: column;
	gap: 1.2rem;
	background: #f8f5ff;
}

.editor-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	flex-wrap: wrap;
	gap: 1rem;
}

.editor-subtitle {
	margin: 0;
	color: #6b7280;
}

.calendar-card {
	background: #ffffff;
	border-radius: 20px;
	padding: 1.4rem;
	box-shadow: 0 12px 24px rgba(76, 29, 149, 0.08);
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

.day-cell.is-blocked,
.day-cell.is-unavailable {
	background: #9ca3af;
	color: #1f2937;
}

.day-cell.is-range,
.day-cell.is-start,
.day-cell.is-end {
	background: #7c3aed;
	color: #ffffff;
}

.editor-actions {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 1rem;
	flex-wrap: wrap;
}

.summary-line {
	margin: 0;
	color: #374151;
}

.summary-helper {
	margin: 0.3rem 0 0;
	color: #6b7280;
	font-size: 0.9rem;
}

.availability-form {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
	gap: 0.8rem;
	align-items: end;
}

.availability-form label {
	display: flex;
	flex-direction: column;
	gap: 0.35rem;
	font-size: 0.85rem;
	color: #4b5563;
}

.availability-form input[type='date'] {
	padding: 0.4rem 0.6rem;
	border-radius: 10px;
	border: 1px solid #e5e7eb;
}

.availability-form .checkbox {
	flex-direction: row;
	align-items: center;
	gap: 0.4rem;
}

.room-bookings {
	margin-top: 0.8rem;
	border-top: 1px solid #ede9fe;
	padding-top: 0.8rem;
}

.room-availabilities {
	margin-top: 0.8rem;
	border-top: 1px solid #ede9fe;
	padding-top: 0.8rem;
}

.room-bookings ul {
	padding-left: 1.1rem;
	margin: 0.4rem 0 0;
	color: #4b5563;
}

.bkg-item {
  font-size: 0.9rem;
  margin-bottom: 0.2rem;
}

.bkg-user {
  font-weight: 600;
  color: #4c1d95;
}

.room-availabilities ul {
	padding-left: 1.1rem;
	margin: 0.4rem 0 0;
	color: #4b5563;
}

.pill {
	display: inline-flex;
	align-items: center;
	padding: 0.15rem 0.5rem;
	border-radius: 999px;
	font-size: 0.75rem;
	font-weight: 600;
	margin-left: 0.5rem;
}

.pill-available {
	background: #ede9fe;
	color: #4c1d95;
}

.pill-blocked {
	background: #e5e7eb;
	color: #374151;
}

.room-meta {
	color: #6b7280;
	margin: 0.2rem 0 0;
}

.primary-button {
	background: #7c3aed;
	color: #ffffff;
	border: none;
	padding: 0.85rem 1rem;
	border-radius: 12px;
	font-weight: 700;
	cursor: pointer;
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

.status-message {
	font-size: 0.9rem;
	color: #6b7280;
}

.muted {
	color: #6b7280;
}

@media (max-width: 900px) {
	.section-card {
		padding: 1.2rem;
	}
}

.availability-item {
  list-style: none;
  margin-bottom: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.availability-info {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.availability-actions {
  display: flex;
  gap: 0.5rem;
}

.availability-editor {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 0.6rem;
  align-items: end;
  background: #f3f0ff;
  border-radius: 12px;
  padding: 0.8rem;
}

.availability-editor label {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.85rem;
  color: #4b5563;
}

.availability-editor input[type='date'] {
  padding: 0.4rem 0.6rem;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

.availability-editor-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.ghost-button.small,
.primary-button.small {
  padding: 0.4rem 0.7rem;
  font-size: 0.82rem;
}

.ghost-button.danger {
  color: #b91c1c;
  border-color: #fca5a5;
}

.ghost-button.danger:hover {
  background: #fef2f2;
}

.status-message.error {
  color: #b91c1c;
}

.room-calendar {
  margin-top: 0.8rem;
  border-top: 1px solid #ede9fe;
  padding-top: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.room-cal-wrapper {
  display: flex;
  gap: 1.2rem;
  align-items: flex-start;
  margin-top: 0.8rem;
  border-top: 1px solid #ede9fe;
  padding-top: 0.8rem;
}

.room-cal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.day-cell-ro {
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 600;
}

.is-ro-available {
  background: #d1fae5;
  color: #065f46;
}

.is-ro-available:hover {
  background: #6ee7b7;
  color: #064e3b;
}

.is-ro-booked {
  background: repeating-linear-gradient(
    45deg,
    #c4b5fd,
    #c4b5fd 3px,
    #ede9fe 3px,
    #ede9fe 9px
  );
  color: #4c1d95;
}

.is-ro-blocked,
.is-ro-none {
  background: #f3f4f6;
  color: #9ca3af;
}

.is-empty {
  background: transparent;
}

.cal-legend {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: 0.4rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: #6b7280;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  display: inline-block;
}

.legend-available { background: #d1fae5; }
.legend-booked {
  background: repeating-linear-gradient(
    45deg,
    #c4b5fd,
    #c4b5fd 3px,
    #ede9fe 3px,
    #ede9fe 9px
  );
}
.legend-none { background: #f3f4f6; }

</style>
