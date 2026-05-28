import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { useAuthStore } from './stores/auth'
import router from './router'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())

const auth = useAuthStore()
auth.init()

app.use(router)
app.mount('#app')