import './assets/main.css'
import './assets/global.css'
import './assets/fonts.ts'
import 'bootstrap-icons/font/bootstrap-icons.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useTemaStore } from './stores/tema'

const app = createApp(App)

app.use(createPinia())
app.use(router)

useTemaStore().inicializar()

app.mount('#app')
