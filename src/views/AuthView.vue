<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth, isUniversityEmail } from '@/composables/useAuth'
import um6pLogo from '@/assets/img/logo-mobile.png'
import authBgVideo from '@/assets/vid/2022396-hd_1920_1080_30fps.mp4'

const props = defineProps({
  initialMode: {
    type: String,
    default: 'login'
  }
})

const route = useRoute()
const router = useRouter()
const { login, register, loginWithGoogle, loading, error } = useAuth()

const mode = ref(props.initialMode)
const localError = ref('')

watch(
  () => route.name,
  (routeName) => {
    if (routeName === 'register') mode.value = 'register'
    else if (routeName === 'login') mode.value = 'login'
  }
)

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const emailHintStatus = computed(() => {
  if (!form.email) return null
  return isUniversityEmail(form.email) ? 'valid' : 'invalid'
})

function switchMode(targetMode) {
  localError.value = ''
  error.value = ''
  mode.value = targetMode
  router.replace({ name: targetMode })
}

async function handleGoogleLogin() {
  localError.value = ''
  try {
    await loginWithGoogle()
    router.push({ name: 'events' })
  } catch {
    // Message géré par useAuth().error
  }
}

async function handleSubmit() {
  localError.value = ''

  if (!isUniversityEmail(form.email)) {
    localError.value =
      'Seules les adresses e-mail universitaires (@um6p.ma ou @uca.ac.ma) sont autorisées.'
    return
  }

  if (mode.value === 'register') {
    if (form.password.length < 6) {
      localError.value = 'Le mot de passe doit contenir au moins 6 caractères.'
      return
    }
    if (form.password !== form.confirmPassword) {
      localError.value = 'Les mots de passe ne correspondent pas.'
      return
    }
  }

  try {
    if (mode.value === 'register') {
      await register({
        fullName: form.fullName,
        email: form.email,
        password: form.password
      })
    } else {
      await login({
        email: form.email,
        password: form.password
      })
    }
    router.push({ name: 'events' })
  } catch {
    // Message géré par useAuth().error
  }
}
</script>

<template>
  <section class="auth-section">
    <div class="auth-backdrop" aria-hidden="true">
      <video
        class="auth-bg-video"
        :src="authBgVideo"
        autoplay
        loop
        muted
        playsinline
      ></video>
      <div class="auth-bg-overlay"></div>
    </div>

    <div class="container auth-container">
      <div class="auth-grid">
        <!-- Colonne présentation inspirante & dynamique -->
        <div class="auth-hero">
          <div class="hero-eyebrow">
            <span class="pulse-dot" aria-hidden="true"></span>
            <span>UM6P Campus Pulse · Saison 2026–2027</span>
          </div>

          <h1>
            Faites vibrer le campus.
            <span class="hero-highlight">C’est vous qui choisissez l’affiche.</span>
          </h1>

          <p class="hero-lead">
            Hackathons nocturnes, talks inspirants, scènes musicales ou tournois inter-campus —
            découvrez les projets en lice, propulsez vos coups de cœur et donnez vie aux prochains
            grands rendez-vous de la communauté UM6P.
          </p>

          <div class="hero-cards">
            <div class="hero-feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z" />
                </svg>
              </span>
              <div class="feature-copy">
                <strong>Des expériences qui marquent l’année</strong>
                <span>Tech, culture, sport et impact : des formats pensés par et pour les étudiants.</span>
              </div>
            </div>

            <div class="hero-feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </span>
              <div class="feature-copy">
                <strong>Vote en direct &amp; impact immédiat</strong>
                <span>Soutenez vos favoris en un clic et suivez l’engouement du campus en temps réel.</span>
              </div>
            </div>

            <div class="hero-feature-card">
              <span class="feature-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                  <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                  <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
                  <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                </svg>
              </span>
              <div class="feature-copy">
                <strong>Proposez votre propre concept</strong>
                <span>Une idée audacieuse ? Soumettez votre projet et rassemblez toute la communauté.</span>
              </div>
            </div>
          </div>

          <div class="hero-tags" aria-label="Thématiques du campus">
            <span class="hero-tag">Tech &amp; IA</span>
            <span class="hero-tag">Arts &amp; Musique</span>
            <span class="hero-tag">Tournois &amp; E-Sport</span>
            <span class="hero-tag"> Conférences &amp; Débats</span>
          </div>
        </div>

      <!-- Carte d'authentification -->
      <div class="auth-card">
        <div class="card-brand">
          <img :src="um6pLogo" alt="UM6P" class="card-logo" />
        </div>

        <div class="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'login'"
            class="tab-btn"
            :class="{ active: mode === 'login' }"
            @click="switchMode('login')"
          >
            Se connecter
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'register'"
            class="tab-btn"
            :class="{ active: mode === 'register' }"
            @click="switchMode('register')"
          >
            Créer un compte
          </button>
        </div>

        <h2 class="auth-card-title">
          {{ mode === 'login' ? 'Accès au portail étudiant' : 'Inscription étudiante' }}
        </h2>
        <p class="auth-card-subtitle">
          Connectez-vous via Google ou avec votre adresse institutionnelle.
        </p>

        <div v-if="localError || error" class="alert-error" role="alert">
          {{ localError || error }}
        </div>

        <!-- Bouton Google OAuth -->
        <button
          type="button"
          class="btn-google"
          :disabled="loading"
          @click="handleGoogleLogin"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          <span>Continuer avec Google</span>
        </button>

        <div class="auth-divider">
          <span>ou par e-mail universitaire</span>
        </div>

        <form @submit.prevent="handleSubmit" novalidate>
          <div v-if="mode === 'register'" class="form-group">
            <label class="form-label" for="fullName">Nom et prénom</label>
            <input
              id="fullName"
              v-model="form.fullName"
              type="text"
              class="form-input"
              placeholder="Ex: Yassine El Amrani"
              autocomplete="name"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="email">Adresse e-mail universitaire</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="prenom.nom@um6p.ma"
              autocomplete="email"
              required
            />
            <span
              v-if="emailHintStatus === 'valid'"
              class="email-feedback email-valid"
            >
              Domaine universitaire valide
            </span>
            <span
              v-else-if="emailHintStatus === 'invalid'"
              class="email-feedback email-invalid"
            >
              Utilisez une adresse @um6p.ma ou @uca.ac.ma
            </span>
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Mot de passe</label>
            <input
              id="password"
              v-model="form.password"
              type="password"
              class="form-input"
              placeholder="6 caractères minimum"
              :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
              required
            />
          </div>

          <div v-if="mode === 'register'" class="form-group">
            <label class="form-label" for="confirmPassword">Confirmation du mot de passe</label>
            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              type="password"
              class="form-input"
              placeholder="Confirmez votre mot de passe"
              autocomplete="new-password"
              required
            />
          </div>

          <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
            {{
              loading
                ? 'Vérification...'
                : mode === 'login'
                  ? 'Se connecter'
                  : 'Valider mon inscription'
            }}
          </button>
        </form>
      </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.auth-section {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 2.5rem 0;
}

.auth-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  background-color: #0b1120;
}

.auth-bg-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.02);
}

.auth-bg-overlay {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(
      180deg,
      rgba(8, 13, 26, 0.72) 0%,
      rgba(11, 17, 32, 0.25) 22%,
      rgba(11, 17, 32, 0.28) 78%,
      rgba(8, 13, 26, 0.78) 100%
    ),
    linear-gradient(
      108deg,
      rgba(8, 13, 26, 0.86) 0%,
      rgba(15, 23, 42, 0.66) 52%,
      rgba(15, 23, 42, 0.42) 100%
    );
}

.auth-container {
  position: relative;
  z-index: 2;
}

.auth-grid {
  display: grid;
  grid-template-columns: 1.12fr 0.92fr;
  gap: 3.5rem;
  align-items: center;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.38rem 0.9rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(10px);
  color: #f8fafc;
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  margin-bottom: 1.25rem;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff6b4a;
  box-shadow: 0 0 0 0 rgba(255, 107, 74, 0.7);
  animation: pulseGlow 2.2s infinite;
}

@keyframes pulseGlow {
  0% {
    box-shadow: 0 0 0 0 rgba(255, 107, 74, 0.7);
  }
  70% {
    box-shadow: 0 0 0 8px rgba(255, 107, 74, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(255, 107, 74, 0);
  }
}

.auth-hero h1 {
  font-size: clamp(2rem, 3.4vw, 2.85rem);
  line-height: 1.12;
  font-weight: 800;
  letter-spacing: -0.03em;
  margin: 0 0 1.1rem;
  color: #ffffff;
  text-shadow: 0 4px 24px rgba(0, 0, 0, 0.35);
}

.hero-highlight {
  display: block;
  margin-top: 0.2rem;
  background: linear-gradient(95deg, #ff8a6c 0%, #ffd2c4 55%, #ffffff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-lead {
  font-size: 1.02rem;
  line-height: 1.68;
  color: rgba(226, 232, 240, 0.92);
  margin: 0 0 1.65rem;
  max-width: 560px;
}

.hero-cards {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.4rem;
}

.hero-feature-card {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  padding: 0.85rem 1.05rem;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.46);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.hero-feature-card:hover {
  transform: translateX(4px);
  background: rgba(15, 23, 42, 0.62);
  border-color: rgba(255, 138, 108, 0.35);
}

.feature-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--um6p-primary) 0%, #f06444 100%);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(217, 67, 37, 0.38);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.feature-copy {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.feature-copy strong {
  font-size: 0.93rem;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.01em;
}

.feature-copy span {
  font-size: 0.83rem;
  line-height: 1.45;
  color: rgba(203, 213, 225, 0.88);
}

.hero-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.hero-tag {
  padding: 0.32rem 0.78rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(241, 245, 249, 0.88);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
}

.auth-card {
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.65);
  box-shadow:
    0 28px 60px -15px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.2) inset;
  padding: 2rem 2.2rem;
}

.card-brand {
  display: flex;
  justify-content: center;
  margin-bottom: 1.25rem;
}

.card-logo {
  height: 52px;
  width: auto;
  object-fit: contain;
}

.auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--slate-100);
  padding: 0.28rem;
  border-radius: var(--radius-md);
  margin-bottom: 1.4rem;
}

.tab-btn {
  border: none;
  background: transparent;
  padding: 0.52rem 0.75rem;
  font-weight: 600;
  font-size: 0.88rem;
  color: var(--slate-600);
  border-radius: 9px;
  transition: all 0.15s ease;
}

.tab-btn.active {
  background: #ffffff;
  color: var(--slate-950);
  font-weight: 700;
  box-shadow: var(--shadow-sm);
}

.auth-card-title {
  margin: 0 0 0.3rem;
  font-size: 1.28rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.auth-card-subtitle {
  margin: 0 0 1.25rem;
  font-size: 0.875rem;
  color: var(--slate-500);
}

.btn-google {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  padding: 0.72rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--slate-300);
  background: #ffffff;
  color: var(--slate-800);
  font-weight: 600;
  font-size: 0.92rem;
  transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.btn-google:hover:not(:disabled) {
  background-color: var(--slate-50);
  border-color: var(--slate-400, #94a3b8);
  box-shadow: var(--shadow-sm);
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 1.25rem 0;
}

.auth-divider::before,
.auth-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--slate-200);
}

.auth-divider span {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--slate-500);
}

.email-feedback {
  font-size: 0.76rem;
  font-weight: 600;
}

.email-valid {
  color: #047857;
}

.email-invalid {
  color: #b45309;
}

.btn-block {
  width: 100%;
  margin-top: 0.35rem;
  padding: 0.78rem 1rem;
}

@media (max-width: 900px) {
  .auth-section {
    padding: 2rem 0;
  }

  .auth-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .auth-card {
    padding: 1.5rem;
  }
}
</style>
