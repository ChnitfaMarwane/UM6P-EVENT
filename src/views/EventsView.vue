<script setup>
import { computed, ref } from 'vue'
import { useEvents } from '@/composables/useEvents'
import EventCard from '@/components/EventCard.vue'
import CreateEventModal from '@/components/CreateEventModal.vue'

const {
  events,
  userVotes,
  loadingEvents,
  votingEventId,
  seeding,
  error,
  castVote,
  createEvent,
  seedSampleEvents
} = useEvents()

const activeFilter = ref('all') // 'all' | 'pending' | 'voted'
const searchQuery = ref('')
const showCreateModal = ref(false)
const toastMessage = ref('')

let toastTimer = null
function showToast(msg) {
  toastMessage.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 3200)
}

const votedCount = computed(() => Object.keys(userVotes.value).length)

const filteredEvents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return events.value.filter((ev) => {
    const hasVoted = Boolean(userVotes.value[ev.id])
    if (activeFilter.value === 'pending' && hasVoted) return false
    if (activeFilter.value === 'voted' && !hasVoted) return false

    if (!q) return true
    return (
      ev.title?.toLowerCase().includes(q) ||
      ev.description?.toLowerCase().includes(q)
    )
  })
})

async function onVote({ eventId, choice }) {
  try {
    await castVote(eventId, choice)
    showToast(`Votre vote (${choice === 'yes' ? 'Yes' : 'No'}) a bien été pris en compte.`)
  } catch {
    // L'erreur est affichée dans la bannière d'alerte
  }
}

async function onCreateEvent(payload) {
  await createEvent(payload)
  showCreateModal.value = false
  showToast('Nouvel événement publié avec succès.')
}

async function onSeedEvents() {
  try {
    await seedSampleEvents()
    showToast('Le programme des événements du campus a été chargé.')
  } catch {
    // L'erreur est affichée dans la bannière
  }
}
</script>

<template>
  <div class="events-page container">
    <!-- En-tête institutionnel -->
    <section class="dashboard-banner">
      <div class="banner-content">
        <span class="badge category-pill">Vie Associative &amp; Campus</span>
        <h1>Consultation Étudiante — Prochains Événements</h1>
        <p>
          Consultez les propositions d'événements du semestre et votez <strong>Yes</strong> ou
          <strong>No</strong> pour orienter la programmation du campus.
        </p>
      </div>

      <div class="banner-actions">
        <div class="summary-chip">
          <span class="summary-number">{{ events.length }}</span>
          <span class="summary-label">Événements</span>
        </div>
        <div class="summary-chip">
          <span class="summary-number">{{ votedCount }}</span>
          <span class="summary-label">Participations</span>
        </div>
        <button type="button" class="btn btn-primary" @click="showCreateModal = true">
          + Proposer un événement
        </button>
      </div>
    </section>

    <!-- Barre de recherche et filtres -->
    <section class="toolbar" aria-label="Filtres des événements">
      <div class="filter-group">
        <button
          type="button"
          class="filter-chip"
          :class="{ active: activeFilter === 'all' }"
          @click="activeFilter = 'all'"
        >
          Tous ({{ events.length }})
        </button>
        <button
          type="button"
          class="filter-chip"
          :class="{ active: activeFilter === 'pending' }"
          @click="activeFilter = 'pending'"
        >
          En attente de vote ({{ Math.max(0, events.length - votedCount) }})
        </button>
        <button
          type="button"
          class="filter-chip"
          :class="{ active: activeFilter === 'voted' }"
          @click="activeFilter = 'voted'"
        >
          Mes votes ({{ votedCount }})
        </button>
      </div>

      <div class="search-box">
        <input
          v-model="searchQuery"
          type="search"
          class="form-input search-input"
          placeholder="Rechercher par titre ou mot-clé..."
          aria-label="Rechercher un événement"
        />
      </div>
    </section>

    <!-- Notifications et erreurs -->
    <div v-if="toastMessage" class="toast-banner" role="status">
      {{ toastMessage }}
    </div>

    <div v-if="error" class="alert-error" role="alert">
      {{ error }}
    </div>

    <!-- Chargement -->
    <div v-if="loadingEvents" class="state-box">
      <div class="spinner"></div>
      <p>Chargement du calendrier des événements...</p>
    </div>

    <!-- Aucun événement programmé -->
    <div v-else-if="events.length === 0" class="state-box empty-state">
      <h3>Aucun événement soumis au vote pour le moment</h3>
      <p>
        Importez le programme initial de la vie étudiante ou soumettez une nouvelle proposition
        d'événement.
      </p>
      <div class="empty-actions">
        <button
          type="button"
          class="btn btn-primary"
          :disabled="seeding"
          @click="onSeedEvents"
        >
          {{ seeding ? 'Chargement...' : 'Charger le programme initial UM6P' }}
        </button>
        <button type="button" class="btn btn-outline" @click="showCreateModal = true">
          Proposer un événement
        </button>
      </div>
    </div>

    <!-- Aucun résultat pour le filtre -->
    <div v-else-if="filteredEvents.length === 0" class="state-box empty-state">
      <h3>Aucun événement ne correspond à votre sélection</h3>
      <button type="button" class="btn btn-outline" @click="activeFilter = 'all'; searchQuery = ''">
        Afficher tous les événements
      </button>
    </div>

    <!-- Grille responsive des événements -->
    <section v-else class="events-grid">
      <EventCard
        v-for="ev in filteredEvents"
        :key="ev.id"
        :event="ev"
        :user-vote="userVotes[ev.id] || null"
        :is-voting="votingEventId === ev.id"
        @vote="onVote"
      />
    </section>

    <CreateEventModal
      v-if="showCreateModal"
      @close="showCreateModal = false"
      @submit="onCreateEvent"
    />
  </div>
</template>

<style scoped>
.events-page {
  padding-top: 2rem;
  padding-bottom: 3.5rem;
}

.dashboard-banner {
  background: linear-gradient(135deg, #111827 0%, #1e293b 100%);
  color: #ffffff;
  border-radius: var(--radius-lg);
  padding: 2.15rem 2.25rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1.75rem;
  box-shadow: var(--shadow-md);
}

.banner-content {
  max-width: 630px;
}

.category-pill {
  background: rgba(217, 67, 37, 0.2);
  color: #fca5a5;
  border: 1px solid rgba(217, 67, 37, 0.38);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.7rem;
  margin-bottom: 0.8rem;
}

.banner-content h1 {
  margin: 0 0 0.5rem;
  font-size: clamp(1.45rem, 2.5vw, 1.95rem);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.banner-content p {
  margin: 0;
  color: #cbd5e1;
  font-size: 0.94rem;
  line-height: 1.55;
}

.banner-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
}

.summary-chip {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-md);
  padding: 0.55rem 1.05rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 98px;
}

.summary-number {
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1.15;
}

.summary-label {
  font-size: 0.74rem;
  color: #cbd5e1;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-chip {
  border: 1px solid var(--slate-200);
  background: #ffffff;
  color: var(--slate-700);
  padding: 0.5rem 1rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.15s ease;
}

.filter-chip:hover {
  border-color: var(--slate-300);
}

.filter-chip.active {
  background: var(--slate-950);
  border-color: var(--slate-950);
  color: #ffffff;
}

.search-box {
  flex: 1;
  min-width: 240px;
  max-width: 340px;
}

.search-input {
  padding: 0.55rem 1rem;
  border-radius: 999px;
}

.toast-banner {
  padding: 0.8rem 1rem;
  border-radius: var(--radius-sm);
  background: var(--yes-bg);
  border: 1px solid var(--yes-border);
  color: #065f46;
  font-weight: 600;
  font-size: 0.88rem;
  margin-bottom: 1.25rem;
}

.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.state-box {
  background: #ffffff;
  border: 1px solid var(--slate-200);
  border-radius: var(--radius-lg);
  padding: 3.25rem 1.5rem;
  text-align: center;
  color: var(--slate-600);
}

.empty-state h3 {
  margin: 0 0 0.5rem;
  color: var(--slate-950);
  font-size: 1.18rem;
}

.empty-state p {
  max-width: 500px;
  margin: 0 auto 1.5rem;
  font-size: 0.94rem;
}

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.spinner {
  width: 34px;
  height: 34px;
  margin: 0 auto 0.85rem;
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

@media (max-width: 640px) {
  .dashboard-banner {
    padding: 1.45rem;
  }

  .search-box {
    max-width: 100%;
  }

  .events-grid {
    grid-template-columns: 1fr;
  }
}
</style>
