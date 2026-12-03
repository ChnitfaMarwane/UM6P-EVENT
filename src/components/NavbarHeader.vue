<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import um6pLogo from '@/assets/img/logo-mobile.png'

const props = defineProps({
  transparent: {
    type: Boolean,
    default: false
  }
})

const router = useRouter()
const { currentUser, logout, loading } = useAuth()
const avatarLoadError = ref(false)

const studentName = computed(() => {
  if (!currentUser.value) return ''
  if (currentUser.value.displayName) return currentUser.value.displayName
  const email = currentUser.value.email || ''
  return email.split('@')[0]
})

const initials = computed(() => {
  const name = studentName.value
  if (!name) return 'UM'
  return name
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
})

async function handleLogout() {
  await logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <header class="navbar" :class="{ 'navbar--glass': props.transparent }">
    <div class="container navbar-inner">
      <RouterLink to="/" class="brand" aria-label="Accueil UM6P Vie Étudiante">
        <div v-if="props.transparent" class="brand-mark-dark" aria-hidden="true">
          <div class="um6p-squares">
            <span>U</span>
            <span>M</span>
            <span>6</span>
            <span>P</span>
          </div>
          <span class="um6p-sub">University Mohammed VI Polytechnic</span>
        </div>
        <img
          v-else
          :src="um6pLogo"
          alt="University Mohammed VI Polytechnic"
          class="brand-logo"
        />
        <span class="brand-divider" aria-hidden="true"></span>
        <div class="brand-text">
          <span class="brand-title">Vie Étudiante</span>
          <span class="brand-subtitle">Campus Events &amp; Pulse</span>
        </div>
      </RouterLink>

      <div v-if="currentUser" class="nav-user">
        <div class="user-pill" :title="currentUser.email">
          <img
            v-if="currentUser.photoURL && !avatarLoadError"
            :src="currentUser.photoURL"
            :alt="studentName"
            class="avatar-img"
            referrerpolicy="no-referrer"
            @error="avatarLoadError = true"
          />
          <span v-else class="avatar">{{ initials }}</span>
          <div class="user-details">
            <span class="user-name">{{ studentName }}</span>
            <span class="user-email">{{ currentUser.email }}</span>
          </div>
        </div>
        <button class="btn btn-outline btn-sm" :disabled="loading" @click="handleLogout">
          Déconnexion
        </button>
      </div>

      <nav v-else class="nav-links">
        <RouterLink
          to="/login"
          class="btn btn-sm"
          :class="props.transparent ? 'btn-glass' : 'btn-outline'"
        >
          Connexion
        </RouterLink>
        <RouterLink to="/register" class="btn btn-primary btn-sm btn-glow">
          Créer un compte
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(16px) saturate(140%);
  -webkit-backdrop-filter: blur(16px) saturate(140%);
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
}

.navbar--glass {
  background: linear-gradient(
    180deg,
    rgba(8, 13, 26, 0.7) 0%,
    rgba(11, 17, 32, 0.32) 100%
  );
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
}

.navbar-inner {
  min-height: 74px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.95rem;
  text-decoration: none;
  color: inherit;
}

.brand-logo {
  height: 44px;
  width: auto;
  object-fit: contain;
  display: block;
}

.brand-mark-dark {
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}

.um6p-squares {
  display: inline-flex;
  gap: 3px;
}

.um6p-squares span {
  width: 24px;
  height: 24px;
  background: var(--um6p-primary);
  color: #ffffff;
  font-weight: 800;
  font-size: 0.82rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  letter-spacing: -0.02em;
  box-shadow: 0 2px 8px rgba(217, 67, 37, 0.35);
}

.um6p-sub {
  font-size: 0.54rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: rgba(248, 250, 252, 0.86);
  text-transform: uppercase;
  line-height: 1;
}

.brand-divider {
  width: 1px;
  height: 32px;
  background-color: var(--slate-200);
  transition: background-color 0.35s ease;
}

.navbar--glass .brand-divider {
  background-color: rgba(255, 255, 255, 0.16);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.brand-title {
  font-weight: 700;
  font-size: 0.98rem;
  color: var(--slate-950);
  letter-spacing: -0.01em;
  transition: color 0.35s ease;
}

.navbar--glass .brand-title {
  color: #ffffff;
}

.brand-subtitle {
  font-size: 0.76rem;
  color: var(--slate-500);
  font-weight: 500;
  transition: color 0.35s ease;
}

.navbar--glass .brand-subtitle {
  color: rgba(226, 232, 240, 0.75);
}

.nav-user,
.nav-links {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.user-pill {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.28rem 0.8rem 0.28rem 0.3rem;
  background: var(--slate-50);
  border-radius: 999px;
  border: 1px solid var(--slate-200);
}

.avatar,
.avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
}

.avatar-img {
  object-fit: cover;
}

.avatar {
  background: var(--um6p-primary);
  color: #ffffff;
  font-size: 0.76rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.user-details {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.user-name {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--slate-950);
}

.user-email {
  font-size: 0.72rem;
  color: var(--slate-500);
}

.btn-sm {
  padding: 0.5rem 0.95rem;
  font-size: 0.85rem;
}

.btn-glass {
  background: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
}

.btn-glass:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.34);
}

.btn-glass.router-link-active {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.38);
}

.btn-glow {
  box-shadow: 0 4px 16px rgba(217, 67, 37, 0.36);
}

@media (max-width: 720px) {
  .user-details {
    display: none;
  }

  .user-pill {
    padding: 0.25rem;
  }

  .brand-divider,
  .brand-text {
    display: none;
  }

  .brand-logo {
    height: 38px;
  }

  .um6p-sub {
    display: none;
  }
}
</style>
