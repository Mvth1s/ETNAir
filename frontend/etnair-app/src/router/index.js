import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import ExploreView from '../views/ExploreView.vue'
import DetailsView from '../views/DetailsView.vue'
import FavoritesView from '../views/FavoritesView.vue'
import AuthView from '../views/AuthView.vue'
import AddRoomView from '../views/AddRoomView.vue'
import ReserveRoomView from '../views/ReserveRoomView.vue'
import ProfilView from '../views/ProfilView.vue'

const routes = [
  { path: '/', redirect: '/home' },
  { path: '/home', component: HomeView },
  { path: '/explore', component: ExploreView },
  { path: '/details/:id', component: DetailsView },
  { path: '/favorites', component: FavoritesView },
  { path: '/auth', component: AuthView },
  { path: '/add-room', component: AddRoomView },
  { path: '/reserve-room/:id', component: ReserveRoomView },
  { path: '/profil', component: ProfilView }
]

export default createRouter({
  history: createWebHistory(),
  routes,
})