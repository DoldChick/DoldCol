import { createApp } from "vue";
import AppComponent from "./App/App.vue";

import ElementPLUS from 'element-plus';
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import router from '../router';
import VueLazyload from 'vue-lazyload';
import '../assets/icons'

const app = createApp(AppComponent);

// import FileSaver from 'file-saver';

app.config.devtools = true;

app.use(ElementPLUS)
app.use(router)
app.use(VueLazyload)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

app.component("app-component", AppComponent);
app.mount("#app");