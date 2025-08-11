import './style.css'
import App from './App.vue'
import { ref, createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'front',
      component: () => import('./views/front.vue'),
      meta: { selectedMenuId: 0 }
    },
    {
      path: '/si-quan',
      name: 'si-quan',
      component: () => import('./views/quan.vue'),
      meta: { selectedMenuId: 1 }
    },
    {
      path: '/si-zhi',
      name: 'si-zhi',
      component: () => import('./views/zhi.vue'),
      meta: { selectedMenuId: 2 }
    },
    {
      path: '/si-yu',
      name: 'si-yu',
      component: () => import('./views/yu.vue'),
      meta: { selectedMenuId: 3 }
    },
    {
      path: '/si-guan',
      name: 'si-guan',
      component: () => import('./views/guan.vue'),
      meta: { selectedMenuId: 4 }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('./views/login.vue'),
      meta: { selectedMenuId: 5 }
    }
  ]
})

const app = createApp(App)
const pinia = createPinia()
const selectedMenuId = ref(0)

router.beforeEach((to, from, next) => {
  if (from.name === undefined && to.path !== '/') {
    next({ path: '/' })
    return
  }
  selectedMenuId.value = to.meta.selectedMenuId || 0
  next()
})

app.provide('selectedMenuId', selectedMenuId)
app.use(router)
app.use(pinia)
app.mount('#app')
