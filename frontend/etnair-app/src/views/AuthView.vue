<template>
  <div class="auth-container">
    <!-- Tab Navigation -->
    <div class="tab-navigation">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'login' }"
        @click="activeTab = 'login'"
      >
        Connexion
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'register' }"
        @click="activeTab = 'register'"
      >
        Inscription
      </button>
    </div>

    <!-- LOGIN TAB -->
    <div v-if="activeTab === 'login'" class="card-container">
      <div class="card">
        <!-- Header -->
        <div class="header">
          <div class="icon-box">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
          </div>
          <div class="brand-text">StayNest</div>
        </div>

        <h1 class="title">Bon retour !</h1>
        <p class="subtitle">Connectez-vous pour accéder à votre compte</p>

        <!-- Session Active Banner -->
        <div v-if="sessionActive" class="session-banner">
          <span>✓ Session active détectée</span>
          <a class="logout-link" @click="handleLogout">Se déconnecter</a>
        </div>

        <!-- Global Error -->
        <div v-if="globalError && !loginSuccess" class="error-banner">
          {{ globalError }}
        </div>

        <!-- Success State -->
        <div v-if="loginSuccess" class="success-container">
          <svg class="success-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <div class="success-message">
            Connexion réussie ! Redirection en cours...
          </div>
        </div>

        <!-- Form (Hidden on Success) -->
        <div v-if="!loginSuccess" class="form-container">
          <!-- Email Input -->
          <div class="form-group">
            <label class="label">Adresse email</label>
            <div class="input-wrapper" :class="{ error: errors.email }">
              <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
              </svg>
              <input
                v-model="log.email"
                type="email"
                placeholder="votre.email@exemple.com"
                class="input"
                @input="clearError('email')"
              />
            </div>
            <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
          </div>

          <!-- Password Input -->
          <div class="form-group">
            <label class="label">Mot de passe</label>
            <div class="input-wrapper" :class="{ error: errors.password }">
              <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input
                v-model="log.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="•••••••••••••••"
                class="input"
                @input="clearError('password')"
              />
              <button
                type="button"
                class="toggle-password"
                @click="showPassword = !showPassword"
              >
                <svg v-if="showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                  <line x1="1" y1="1" x2="23" y2="23"></line>
                </svg>
              </button>
            </div>
            <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
          </div>

          <!-- Options Row -->
          <div class="options-row">
            <label class="remember-me">
              <input
                v-model="rememberMe"
                type="checkbox"
                class="checkbox"
              />
              <span>Se souvenir de moi</span>
            </label>
            <a href="#forgot" class="forgot-password">Mot de passe oublié ?</a>
          </div>

          <!-- Submit Button -->
          <button
            class="submit-btn"
            @click="handleLogin"
            :disabled="loading"
            :class="{ loading: loading }"
          >
            <span v-if="loading" class="spinner"></span>
            <span v-if="loading">Connexion...</span>
            <span v-else>Se connecter</span>
            <svg v-if="!loading" class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>

          <!-- Divider -->
          <div class="divider">
            <div class="divider-line"></div>
            <div class="divider-text">Ou continuer avec</div>
            <div class="divider-line"></div>
          </div>

          <!-- Social Buttons -->
          <div class="social-buttons">
            <button class="social-btn" @click.prevent type="button">
              <span>G</span>
            </button>
            <button class="social-btn" @click.prevent type="button">
              <span>ⓕ</span>
            </button>
            <button class="social-btn" @click.prevent type="button">
              <span>▶</span>
            </button>
          </div>

          <!-- Footer -->
          <div class="footer">
            Vous n'avez pas de compte ?
            <a class="footer-link" @click="activeTab = 'register'">
              Créer un compte
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- REGISTER TAB -->
    <div v-if="activeTab === 'register'" class="card-container">
      <div class="card register-card">
        <h1 class="title">Créer un compte</h1>
        <p class="subtitle">Rejoignez StayNest dès aujourd'hui</p>

        <div v-if="registerError" class="error-banner">
          {{ registerError }}
        </div>

        <div v-if="registerSuccess" class="success-container">
          <svg class="success-checkmark" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <div class="success-message">
            Compte créé avec succès !
          </div>
        </div>

        <div v-if="!registerSuccess" class="form-container">
          <div class="form-group">
            <label class="label">Nom complet</label>
            <input
              v-model="reg.name"
              type="text"
              placeholder="Jean Dupont"
              class="input"
              :class="{ error: regErrors.name }"
            />
            <div v-if="regErrors.name" class="error-message">{{ regErrors.name }}</div>
          </div>

          <div class="form-group">
            <label class="label">Email</label>
            <input
              v-model="reg.email"
              type="email"
              placeholder="votre.email@exemple.com"
              class="input"
              :class="{ error: regErrors.email }"
            />
            <div v-if="regErrors.email" class="error-message">{{ regErrors.email }}</div>
          </div>

          <div class="form-group">
            <label class="label">Mot de passe</label>
            <input
              v-model="reg.password"
              type="password"
              placeholder="••••••••••"
              class="input"
              :class="{ error: regErrors.password }"
            />
            <div v-if="regErrors.password" class="error-message">{{ regErrors.password }}</div>
          </div>

          <div class="form-group">
            <label class="label">Type de compte</label>
            <select v-model="reg.userType" class="input select-input">
              <option value="client">Client</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            class="submit-btn"
            @click="handleRegister"
            :disabled="loading"
            :class="{ loading: loading }"
          >
            <span v-if="loading" class="spinner"></span>
            <span v-if="loading">Création...</span>
            <span v-else>Créer un compte</span>
          </button>
        </div>

        <div class="footer">
          Vous avez déjà un compte ?
          <a class="footer-link" @click="activeTab = 'login'">
            Se connecter
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRoute, useRouter } from 'vue-router'


const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

// Tab state
const activeTab = ref('login')

// Login form state
const log = ref({ email: '', password: '' })
const showPassword = ref(false)
const rememberMe = ref(false)
const errors = ref({ email: '', password: '' })
const globalError = ref('')
const loginSuccess = ref(false)
const sessionActive = ref(false)

// Register form state
const reg = ref({ name: '', email: '', password: '', userType: 'client' })
const regErrors = ref({ name: '', email: '', password: '' })
const registerError = ref('')
const registerSuccess = ref(false)

// Loading state
const loading = ref(false)

// Check for existing session on mount
onMounted(() => {
  const token = localStorage.getItem('token')
  const savedEmail = localStorage.getItem('etnair_email')

  if (token) {
    sessionActive.value = true
    if (savedEmail) {
      log.value.email = savedEmail
    }
  }
})

// Validate login form
function validateLoginForm() {
  errors.value = { email: '', password: '' }

  if (!log.value.email.trim()) {
    errors.value.email = 'Ce champ est requis'
  }
  if (!log.value.password.trim()) {
    errors.value.password = 'Ce champ est requis'
  }

  return Object.keys(errors.value).every(key => !errors.value[key])
}

// Validate register form
function validateRegisterForm() {
  regErrors.value = { name: '', email: '', password: '' }

  if (!reg.value.name.trim()) {
    regErrors.value.name = 'Ce champ est requis'
  }
  if (!reg.value.email.trim()) {
    regErrors.value.email = 'Ce champ est requis'
  }
  if (!reg.value.password.trim()) {
    regErrors.value.password = 'Ce champ est requis'
  }

  return Object.keys(regErrors.value).every(key => !regErrors.value[key])
}

// Clear individual errors
function clearError(field) {
  if (globalError.value) {
    globalError.value = ''
  }
  if (errors.value[field]) {
    errors.value[field] = ''
  }
}

// Handle login
async function handleLogin() {
  globalError.value = ''

  if (!validateLoginForm()) {
    return
  }

  loading.value = true

  try {
    console.log('Logging in:', log.value.email)
    
    await auth.login(log.value.email, log.value.password)

    // Store preferences
    if (rememberMe.value) {
      localStorage.setItem('etnair_email', log.value.email)
    } else {
      localStorage.removeItem('etnair_email')
    }

    loginSuccess.value = true

    // Simulate redirect after 1.5s
    setTimeout(() => {
      const redirect = route.query.redirect || '/home'
      router.push(redirect)
    }, 1500)
  } catch (error) {
    console.error('Login error:', error.response?.data || error.message)
    
    // Handle validation errors from API
    if (error.response?.data?.details && Array.isArray(error.response.data.details)) {
      const validationErrors = error.response.data.details
        .map(err => `${err.param}: ${err.msg}`)
        .join(', ')
      globalError.value = validationErrors
    } else {
      const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Erreur lors de la connexion'
      globalError.value = message
    }
    loading.value = false
  }
}

// Handle register
async function handleRegister() {
  registerError.value = ''

  if (!validateRegisterForm()) {
    return
  }

  loading.value = true

  try {
    console.log('Registering user:', {
      name: reg.value.name,
      email: reg.value.email,
      password: '***',
      userType: reg.value.userType
    })
    
    await auth.register(
      reg.value.name,
      reg.value.email,
      reg.value.password,
      reg.value.userType
    )

    registerSuccess.value = true

    // Switch to login tab after 1.5s
    setTimeout(() => {
      activeTab.value = 'login'
      log.value.email = reg.value.email
      reg.value = { name: '', email: '', password: '', userType: 'client' }
      registerSuccess.value = false
    }, 1500)
  } catch (error) {
    console.error('Register error:', error.response?.data || error.message)
    
    // Handle validation errors from API
    if (error.response?.data?.details && Array.isArray(error.response.data.details)) {
      const validationErrors = error.response.data.details
        .map(err => `${err.param}: ${err.msg}`)
        .join(', ')
      registerError.value = validationErrors
    } else {
      const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Erreur lors de l\'inscription'
      registerError.value = message
    }
    loading.value = false
  }
}

// Handle logout
function handleLogout() {
  auth.logout()
  localStorage.removeItem('etnair_email')
  sessionActive.value = false
  log.value = { email: '', password: '' }
  errors.value = { email: '', password: '' }
  globalError.value = ''
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #ffffff;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.tab-navigation {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  background: #f3f4f6;
  padding: 4px;
  border-radius: 10px;
}

.tab-btn {
  padding: 10px 20px;
  border: none;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.2s;
}

.tab-btn.active {
  background: #ffffff;
  color: #7c3aed;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-container {
  width: 100%;
  max-width: 420px;
  margin-top: 60px;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card {
  padding: 40px;
}

.register-card {
  padding: 40px;
}

/* Header */
.header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.icon-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background-color: #7c3aed;
  border-radius: 10px;
  flex-shrink: 0;
}

.icon-box .icon {
  width: 24px;
  height: 24px;
  color: #ffffff;
  stroke-width: 1.5;
}

.brand-text {
  font-size: 20px;
  font-weight: 700;
  color: #7c3aed;
}

.title {
  font-size: 24px;
  font-weight: 700;
  color: #1f2937;
  margin: 24px 0 8px 0;
}

.subtitle {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 32px;
}

/* Session Banner */
.session-banner {
  background-color: #dcfce7;
  color: #166534;
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 13px;
  margin-bottom: 24px;
  border: 1px solid #bbcf97;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logout-link {
  font-size: 12px;
  color: #7c3aed;
  cursor: pointer;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.2s;
}

.logout-link:hover {
  color: #6d28d9;
}

/* Error Banner */
.error-banner {
  background-color: #fee2e2;
  color: #dc2626;
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 13px;
  margin-bottom: 24px;
  border: 1px solid #fecaca;
}

/* Success State */
.success-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 40px 20px;
  text-align: center;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.success-checkmark {
  width: 48px;
  height: 48px;
  color: #22c55e;
  stroke-width: 2;
}

.success-message {
  font-size: 16px;
  font-weight: 600;
  color: #166534;
}

/* Form */
.form-container {
  margin: 0;
}

.form-group {
  margin-bottom: 24px;
}

.label {
  display: block;
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  transition: all 0.2s;
}

.input-wrapper.error {
  border-color: #ef4444;
}

.input-icon {
  position: absolute;
  left: 14px;
  width: 18px;
  height: 18px;
  color: #9ca3af;
  pointer-events: none;
  stroke-width: 2;
}

.input {
  width: 100%;
  padding: 14px 14px 14px 42px;
  border-radius: 10px;
  border: 2px solid #e5e7eb;
  font-size: 14px;
  font-family: inherit;
  background: #ffffff;
  transition: border-color 0.2s;
  color: #1f2937;
}

.input:focus {
  outline: none;
  border-color: #7c3aed;
  box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.1);
}

.input.error {
  border-color: #ef4444;
}

.select-input {
  padding: 14px;
  padding-right: 42px;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%239CA3AF' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 14px center;
  padding-right: 38px;
}

.toggle-password {
  position: absolute;
  right: 14px;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  transition: color 0.2s;
}

.toggle-password:hover {
  color: #6b7280;
}

.toggle-password svg {
  width: 18px;
  height: 18px;
  stroke-width: 2;
}

.error-message {
  font-size: 12px;
  color: #ef4444;
  margin-top: 4px;
}

/* Options Row */
.options-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 12px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
  color: #6b7280;
  user-select: none;
}

.checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: #7c3aed;
}

.forgot-password {
  font-size: 13px;
  color: #7c3aed;
  text-decoration: none;
  cursor: pointer;
  font-weight: 600;
  transition: color 0.2s;
}

.forgot-password:hover {
  color: #6d28d9;
}

/* Submit Button */
.submit-btn {
  width: 100%;
  height: 52px;
  background-color: #7c3aed;
  color: #ffffff;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.2s, transform 0.1s;
  position: relative;
}

.submit-btn:hover:not(:disabled) {
  background-color: #6d28d9;
  transform: translateY(-1px);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(0);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.btn-icon {
  width: 18px;
  height: 18px;
  stroke-width: 2;
}

/* Divider */
.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 32px 0;
}

.divider-line {
  flex: 1;
  height: 1px;
  background-color: #e5e7eb;
}

.divider-text {
  font-size: 13px;
  color: #9ca3af;
  white-space: nowrap;
}

/* Social Buttons */
.social-buttons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 32px;
}

.social-btn {
  height: 52px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background-color: #ffffff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  transition: background-color 0.2s;
  color: #1f2937;
}

.social-btn:hover {
  background-color: #f9fafb;
}

/* Footer */
.footer {
  text-align: center;
  font-size: 14px;
  color: #6b7280;
}

.footer-link {
  color: #7c3aed;
  text-decoration: none;
  font-weight: 700;
  cursor: pointer;
  transition: color 0.2s;
}

.footer-link:hover {
  color: #6d28d9;
}
</style>