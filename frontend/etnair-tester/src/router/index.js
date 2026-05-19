import { createRouter, createWebHistory } from 'vue-router'

import AuthView from '../views/AuthView.vue'
import UsersView from '../views/UsersView.vue'
import RoomsView from '../views/RoomsView.vue'
import BookingsView from '../views/BookingsView.vue'
import CommentsView from '../views/CommentsView.vue'
import AvailabilitiesView from '../views/AvailabilitiesView.vue'

const routes = [
  { path: '/', redirect: '/auth' },
  { path: '/auth', component: AuthView },
  { path: '/users', component: UsersView },
  { path: '/rooms', component: RoomsView },
  { path: '/bookings', component: BookingsView },
  { path: '/comments', component: CommentsView },
  { path: '/availabilities', component: AvailabilitiesView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})