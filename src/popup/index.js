import { createApp } from 'vue';
import AppComponent from "./App/app.vue";
import ElementPLUS from 'element-plus';
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import VueLazyload from 'vue-lazyload';
import '../assets/icons'

const app = createApp(AppComponent);

app.use(ElementPLUS)
app.use(VueLazyload, {
  preLoad: 1.3,
  error: '../assets/icons/svg/webIconDefault.svg',
  loading: '../assets/icons/svg/webIconDefault.svg',
  attempt: 1
})
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.config.devtools = true;
app.component("app-component", AppComponent);
app.mount("#popupDiv");