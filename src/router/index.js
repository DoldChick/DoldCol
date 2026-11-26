import { createRouter, createWebHashHistory } from 'vue-router'

// 引入组件
import mainPage from '../components/option/mainPage.vue'
import styleSetting from '../components/option/styleSetting.vue'
import collectList from '../components/option/collectList.vue'
import lastDeleteList from '../components/option/lastDeleteList.vue'

const routes = [
  {
    path: '/',
    redirect: 'mainpage'
  },
  {
    meta: {},
    path: '/mainpage',
    name: 'mainpage',
    component: mainPage
  },
  {
    meta: {},
    path: '/stylesetting',
    name: 'stylesetting',
    component: styleSetting
  },
  {
    meta: {},
    path: '/collectlist',
    name: 'collectlist',
    component: collectList
  },
  {
    meta: {},
    path: '/lastdelete',
    name: 'lastdelete',
    component: lastDeleteList
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes: routes
})

export default router