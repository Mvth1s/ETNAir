<template>
  <div class="profile-page">
    <section class="profile-hero">
      <div class="profile-card">
        <div class="profile-avatar">
          <img :src="avatarUrl" :alt="fullName" />
        </div>
        <div class="profile-summary">
          <p class="eyebrow">Mon profil</p>
          <h1>{{ fullName }}</h1>
          <p class="subtitle">Votre espace personnel et vos informations.</p>
          <div class="profile-meta" v-if="!isEditing">
            <span class="meta-pill">{{ displayGender }}</span>
            <span class="meta-pill">{{ displayCountry }}</span>
          </div>
          <div class="profile-meta-edit" v-else>
            <input v-model="editableData.avatarUrl" placeholder="URL de l'avatar" class="edit-input-small" />
          </div>
        </div>
        <div class="profile-actions">
          <template v-if="!isEditing">
            <button class="edit-trigger-button" type="button" @click="startEditing">
              Modifier
            </button>
            <button class="logout-button" type="button" @click="handleLogout">
              Se deconnecter
            </button>
          </template>
          <template v-else>
            <button class="save-button" type="button" @click="saveProfile" :disabled="saving">
              {{ saving ? '...' : 'Enregistrer' }}
            </button>
            <button class="cancel-button" type="button" @click="isEditing = false">
              Annuler
            </button>
          </template>
        </div>
      </div>
    </section>

    <section class="profile-details">
      <div class="details-header">
        <h2>Informations principales</h2>
        <p class="muted">
          {{ isEditing ? 'Modifiez vos informations ci-dessous.' : 'Mise à jour automatique depuis votre compte.' }}
        </p>
      </div>

      <div v-if="loading" class="status-box">Chargement du profil...</div>
      <div v-else-if="error" class="status-box error">{{ error }}</div>
      <div v-else class="details-grid">
        <article class="detail-card">
          <p class="label">Prenom</p>
          <input v-if="isEditing" v-model="editableData.firstName" class="edit-input" />
          <p v-else class="value">{{ profileData.firstName || '-' }}</p>
        </article>
        <article class="detail-card">
          <p class="label">Nom</p>
          <input v-if="isEditing" v-model="editableData.lastName" class="edit-input" />
          <p v-else class="value">{{ profileData.lastName || '-' }}</p>
        </article>
        <article class="detail-card">
          <p class="label">Date de naissance</p>
          <input v-if="isEditing" v-model="editableData.birthDate" type="date" class="edit-input" />
          <p v-else class="value">{{ displayAge }}</p>
        </article>
        <article class="detail-card">
          <p class="label">Genre</p>
          <select v-if="isEditing" v-model="editableData.gender" class="edit-input">
            <option value="male">Homme</option>
            <option value="female">Femme</option>
            <option value="other">Autre</option>
            <option value="not_specified">Non renseigné</option>
          </select>
          <p v-else class="value">{{ displayGender }}</p>
        </article>
        <article class="detail-card">
          <p class="label">Pays</p>
          <input v-if="isEditing" v-model="editableData.country" class="edit-input" />
          <p v-else class="value">{{ displayCountry }}</p>
        </article>
        <article class="detail-card">
          <p class="label">Email</p>
          <input v-if="isEditing" v-model="editableData.email" class="edit-input" />
          <p v-else class="value">{{ profileData.email || '-' }}</p>
        </article>
        <article class="detail-card">
          <p class="label">Telephone</p>
          <input v-if="isEditing" v-model="editableData.phone" class="edit-input" />
          <p v-else class="value">{{ profileData.phone || '-' }}</p>
        </article>
        <article class="detail-card">
          <p class="label">Type de compte</p>
          <select v-if="isEditing" v-model="editableData.userType" class="edit-input">
            <option value="client">Client</option>
            <option value="host">Hôte</option>
          </select>
          <p v-else class="value">{{ profileData.userType === 'host' ? 'Hôte' : 'Client' }}</p>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import client from '../api/client'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const profile = ref(null)
const loading = ref(false)
const saving = ref(false)
const isEditing = ref(false)
const error = ref('')
const editableData = ref({})

const profileData = computed(() => profile.value || authStore.user || {})

const fullName = computed(() => {
  const firstName = profileData.value.firstName || ''
  const lastName = profileData.value.lastName || ''
  const combined = `${firstName} ${lastName}`.trim()
  return combined || 'Profil utilisateur'
})

const avatarUrl = computed(() => {
  return profileData.value.avatarUrl || 'https://i.pravatar.cc/150?img=65'
})

const displayGender = computed(() => {
  const g = profileData.value.gender
  if (g === 'male') return 'Homme'
  if (g === 'female') return 'Femme'
  if (g === 'other') return 'Autre'
  return 'Non renseigne'
})
const displayCountry = computed(() => profileData.value.country || 'Non renseigne')

const displayAge = computed(() => {
  const birthDate = profileData.value.birthDate
  if (!birthDate) return 'Non renseigne'
  const birth = new Date(birthDate)
  if (Number.isNaN(birth.getTime())) return 'Non renseigne'
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDelta = today.getMonth() - birth.getMonth()
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birth.getDate())) {
    age -= 1
  }
  return `${age} ans`
})

async function loadProfile() {
  const userId = authStore.user?.id
  if (!userId) {
    error.value = 'Impossible de charger le profil.'
    return
  }

  loading.value = true
  error.value = ''

  try {
    const response = await client.get(`/users/${userId}`)
    profile.value = response.data
  } catch (err) {
    error.value = 'Impossible de charger le profil.'
  } finally {
    loading.value = false
  }
}

function startEditing() {
  editableData.value = {
    firstName: profileData.value.firstName || '',
    lastName: profileData.value.lastName || '',
    email: profileData.value.email || '',
    phone: profileData.value.phone || '',
    userType: profileData.value.userType || 'client',
    gender: profileData.value.gender || 'not_specified',
    country: profileData.value.country || '',
    avatarUrl: profileData.value.avatarUrl || '',
    birthDate: profileData.value.birthDate ? profileData.value.birthDate.split('T')[0] : ''
  }
  isEditing.value = true
}

async function saveProfile() {
  const userId = authStore.user?.id
  if (!userId) return

  saving.value = true
  error.value = ''

  try {
    const response = await client.put(`/users/${userId}`, editableData.value)
    profile.value = response.data.user || response.data
    
    // Mettre à jour le store auth pour que le nom change partout (NavBar, etc.)
    if (authStore.user) {
      authStore.user = {
        ...authStore.user,
        ...profile.value
      }
    }
    
    isEditing.value = false
  } catch (err) {
    error.value = "Erreur lors de la mise à jour du profil."
    console.error(err)
  } finally {
    saving.value = false
  }
}

function handleLogout() {
  authStore.logout()
  router.push('/auth')
}

onMounted(loadProfile)
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Space+Grotesk:wght@400;500;600&display=swap');

.profile-page {
  min-height: 100vh;
  padding: 2.5rem 1.5rem 4rem;
  background: radial-gradient(circle at top, #f7f4ff 0%, #ffffff 45%, #f1f5f9 100%);
  color: #0f172a;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  font-family: 'Space Grotesk', sans-serif;
}

.profile-hero {
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
}

.profile-card {
  background: #ffffff;
  border-radius: 24px;
  padding: 2rem;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 1.5rem;
  align-items: center;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.08);
  border: 1px solid #ede9fe;
}

.profile-avatar {
  width: 110px;
  height: 110px;
  border-radius: 24px;
  overflow: hidden;
  background: #ede9fe;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-summary h1 {
  font-family: 'Playfair Display', serif;
  font-size: 2rem;
  margin: 0.4rem 0 0.2rem;
  color: #4c1d95;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-size: 0.75rem;
  color: #7c3aed;
  font-weight: 600;
  margin: 0;
}

.subtitle {
  margin: 0;
  color: #64748b;
}

.profile-meta {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  margin-top: 0.8rem;
}

.meta-pill {
  padding: 0.3rem 0.8rem;
  background: #ede9fe;
  color: #4c1d95;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.85rem;
}

.profile-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.edit-trigger-button, .save-button, .cancel-button, .logout-button {
  border: none;
  border-radius: 999px;
  padding: 0.75rem 1.4rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
  width: 100%;
}

.edit-trigger-button {
  background: #7c3aed;
  color: white;
}

.save-button {
  background: #10b981;
  color: white;
}

.cancel-button {
  background: #f1f5f9;
  color: #64748b;
}

.logout-button {
  background: #0f172a;
  color: #ffffff;
}

.edit-trigger-button:hover, .save-button:hover, .logout-button:hover {
  transform: translateY(-1px);
  filter: brightness(1.1);
}

.edit-input, .edit-input-small {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-family: inherit;
  font-size: 1rem;
}

.edit-input-small {
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

.profile-details {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.details-header h2 {
  margin: 0;
  color: #1e1b4b;
}

.details-header .muted {
  margin: 0.25rem 0 0;
  color: #64748b;
}

.details-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.detail-card {
  background: #ffffff;
  border-radius: 18px;
  padding: 1.2rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 12px 20px rgba(15, 23, 42, 0.05);
}

.label {
  margin: 0;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: #94a3b8;
}

.value {
  margin: 0.45rem 0 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #0f172a;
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

.muted {
  color: #64748b;
}

@media (max-width: 900px) {
  .profile-card {
    grid-template-columns: 1fr;
    text-align: center;
  }

  .profile-avatar {
    margin: 0 auto;
  }

  .profile-meta {
    justify-content: center;
  }

  .logout-button {
    width: 100%;
  }
}
</style>

