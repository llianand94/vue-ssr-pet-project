import './assets/main.css'

import { createSSRApp } from 'vue'
import App from './App.vue'
import { Router } from './router'

createSSRApp(App).use(Router).mount('#app')
