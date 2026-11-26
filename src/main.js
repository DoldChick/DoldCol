import { createApp } from 'vue'
import VueLazyload from 'vue3-lazyload'
import App from './App.vue'
import { registerSvgIcons } from './assets/icons'

const app = createApp(App)
registerSvgIcons(app)

app.use(VueLazyload, {
    loading: './assets/icons/svg/webIconDefault.svg',
    error: './assets/icons/svg/webIconDefault.svg',
    attempt: 1,
    lazyComponent: true,
})
app.mount('#app')