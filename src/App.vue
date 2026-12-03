<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import NavbarHeader from '@/components/NavbarHeader.vue'

const route = useRoute()
const { authReady } = useAuth()

const isAuthPage = computed(
  () =>
    route.name === 'login' ||
    route.name === 'register' ||
    route.path === '/login' ||
    route.path === '/register'
)
</script>

<template>
  <div class="app-shell" :class="{ 'app-shell--auth': isAuthPage }">
    <NavbarHeader :transparent="isAuthPage" />

    <main v-if="authReady" class="main-content">
      <RouterView />
    </main>

    <div
      v-else
      class="splash-loader"
      :class="{ 'splash-loader--dark': isAuthPage }"
      role="status"
      aria-live="polite"
    >
      <div class="spinner"></div>
      <p>Ouverture du portail étudiant...</p>
    </div>

    <footer class="app-footer" :class="{ 'app-footer--glass': isAuthPage }">
      <div class="container footer-inner">
        <span>© {{ new Date().getFullYear() }} University Mohammed VI Polytechnic — Vie Étudiante</span>
        <span class="footer-locations">Benguerir · Rabat · Laâyoune</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  transition: background-color 0.35s ease;
}

.app-shell--auth {
  background-color: #0b1120;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.splash-loader {
  position: relative;
  z-index: 10;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: var(--slate-600);
  padding: 4rem 1rem;
}

.splash-loader--dark {
  color: rgba(241, 245, 249, 0.85);
}

.splash-loader--dark .spinner {
  border-color: rgba(255, 255, 255, 0.2);
  border-top-color: var(--um6p-primary);
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--slate-200);
  border-top-color: var(--um6p-primary);
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.app-footer {
  position: relative;
  z-index: 10;
  border-top: 1px solid rgba(226, 232, 240, 0.8);
  background: rgba(255, 255, 255, 0.84);
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  padding: 1.1rem 0;
  font-size: 0.82rem;
  color: var(--slate-500);
  transition: background 0.35s ease, border-color 0.35s ease, color 0.35s ease;
}

.app-footer--glass {
  background: linear-gradient(
    0deg,
    rgba(8, 13, 26, 0.72) 0%,
    rgba(11, 17, 32, 0.38) 100%
  );
  backdrop-filter: blur(16px) saturate(150%);
  -webkit-backdrop-filter: blur(16px) saturate(150%);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(226, 232, 240, 0.72);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.footer-locations {
  font-weight: 600;
  color: var(--slate-600);
  letter-spacing: 0.03em;
  transition: color 0.35s ease;
}

.app-footer--glass .footer-locations {
  color: rgba(248, 250, 252, 0.9);
}
</style>
