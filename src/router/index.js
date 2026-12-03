import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import EventsView from '@/views/EventsView.vue'
import AuthView from '@/views/AuthView.vue'

const routes = [
  {
    path: '/',
    name: 'events',
    component: EventsView,
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'login',
    component: AuthView,
    props: { initialMode: 'login' },
    meta: { guestOnly: true }
  },
  {
    path: '/register',
    name: 'register',
    component: AuthView,
    props: { initialMode: 'register' },
    meta: { guestOnly: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to) => {
  const { currentUser, waitForAuth } = useAuth()
  await waitForAuth()

  if (to.meta.requiresAuth && !currentUser.value) {
    return { name: 'login' }
  }

  if (to.meta.guestOnly && currentUser.value) {
    return { name: 'events' }
  }

  return true
})

export default router
