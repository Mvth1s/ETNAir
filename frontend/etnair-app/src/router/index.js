import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import HomeView from '../views/HomeView.vue'
import ExploreView from '../views/ExploreView.vue'
import DetailsView from '../views/DetailsView.vue'
import FavoritesView from '../views/FavoritesView.vue'
import AuthView from '../views/AuthView.vue'
import AddRoomView from '../views/AddRoomView.vue'
import ReserveRoomView from '../views/ReserveRoomView.vue'
import ProfilView from '../views/ProfilView.vue'
import MonEspaceView from '../views/MonEspaceView.vue'

const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', component: HomeView },
  { path: '/explore', component: ExploreView },
  { path: '/details/:id', component: DetailsView },
  { path: '/favorites', component: FavoritesView, meta: { requiresAuth: true } },
  { path: '/auth', component: AuthView },
  { path: '/add-room', component: AddRoomView, meta: { requiresAuth: true }  },
  { path: '/reserve-room/:id', component: ReserveRoomView, meta: { requiresAuth: true }  },
  { path: '/profil', component: ProfilView, meta: { requiresAuth: true }  },
  { path: '/mon-espace', component: MonEspaceView, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/auth', query: { redirect: to.fullPath } }
  }
})

export default router