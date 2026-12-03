<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  event: {
    type: Object,
    required: true
  },
  userVote: {
    type: String,
    default: null // 'yes' | 'no' | null
  },
  isVoting: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['vote'])

const imgFallback = ref(false)

const yesCount = computed(() => Number(props.event.yesVotes || 0))
const noCount = computed(() => Number(props.event.noVotes || 0))
const totalVotes = computed(() => yesCount.value + noCount.value)

const yesPercentage = computed(() => {
  if (totalVotes.value === 0) return 50
  return Math.round((yesCount.value / totalVotes.value) * 100)
})

const noPercentage = computed(() => {
  if (totalVotes.value === 0) return 50
  return 100 - yesPercentage.value
})

const formattedDate = computed(() => {
  if (!props.event.date) return 'Date à confirmer'
  const parsed = new Date(props.event.date)
  if (Number.isNaN(parsed.getTime())) return props.event.date
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(parsed)
})

const priceBadge = computed(() => {
  if (props.event.isFree || Number(props.event.Price) === 0) {
    return 'Accès libre'
  }
  return `${props.event.Price} MAD`
})

const imageUrl = computed(() => {
  if (imgFallback.value || !props.event.img) {
    return 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80'
  }
  return props.event.img
})

function handleVote(choice) {
  if (props.userVote || props.isVoting) return
  emit('vote', { eventId: props.event.id, choice })
}
</script>

<template>
  <article class="event-card">
    <div class="card-media">
      <img
        :src="imageUrl"
        :alt="event.title"
        loading="lazy"
        @error="imgFallback = true"
      />
      <span
        class="badge price-tag"
        :class="event.isFree ? 'price-free' : 'price-paid'"
      >
        {{ priceBadge }}
      </span>
      <span v-if="userVote" class="badge voted-tag" :class="`voted-${userVote}`">
        Vote enregistré : {{ userVote === 'yes' ? 'Yes' : 'No' }}
      </span>
    </div>

    <div class="card-body">
      <div class="event-date">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span>{{ formattedDate }}</span>
      </div>

      <h3 class="event-title">{{ event.title }}</h3>
      <p class="event-description">{{ event.description }}</p>

      <!-- Compteurs de participation -->
      <div class="vote-stats" aria-label="Résultats de la consultation">
        <div class="stats-row">
          <span class="stat-yes">
            <strong>{{ yesCount }}</strong> Yes ({{ totalVotes ? yesPercentage : 0 }}%)
          </span>
          <span class="stat-total">{{ totalVotes }} participant{{ totalVotes > 1 ? 's' : '' }}</span>
          <span class="stat-no">
            <strong>{{ noCount }}</strong> No ({{ totalVotes ? noPercentage : 0 }}%)
          </span>
        </div>

        <div class="progress-track">
          <div
            v-if="totalVotes > 0"
            class="progress-yes"
            :style="{ width: `${yesPercentage}%` }"
          ></div>
          <div
            v-if="totalVotes > 0"
            class="progress-no"
            :style="{ width: `${noPercentage}%` }"
          ></div>
        </div>
      </div>

      <!-- Boutons de vote Yes / No -->
      <div class="vote-actions">
        <button
          type="button"
          class="vote-btn vote-yes"
          :class="{ selected: userVote === 'yes' }"
          :disabled="Boolean(userVote) || isVoting"
          @click="handleVote('yes')"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{{ userVote === 'yes' ? 'Yes sélectionné' : 'Yes' }}</span>
        </button>

        <button
          type="button"
          class="vote-btn vote-no"
          :class="{ selected: userVote === 'no' }"
          :disabled="Boolean(userVote) || isVoting"
          @click="handleVote('no')"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
          <span>{{ userVote === 'no' ? 'No sélectionné' : 'No' }}</span>
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.event-card {
  background: #ffffff;
  border-radius: var(--radius-lg);
  border: 1px solid var(--slate-200);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.event-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.card-media {
  position: relative;
  height: 195px;
  background: var(--slate-200);
  overflow: hidden;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.price-tag {
  position: absolute;
  top: 0.85rem;
  left: 0.85rem;
  backdrop-filter: blur(8px);
}

.price-free {
  background: rgba(15, 23, 42, 0.82);
  color: #ffffff;
}

.price-paid {
  background: rgba(217, 67, 37, 0.94);
  color: #ffffff;
}

.voted-tag {
  position: absolute;
  top: 0.85rem;
  right: 0.85rem;
  box-shadow: var(--shadow-sm);
}

.voted-yes {
  background: var(--yes-bg);
  color: #047857;
  border: 1px solid var(--yes-border);
}

.voted-no {
  background: var(--no-bg);
  color: #b91c1c;
  border: 1px solid var(--no-border);
}

.card-body {
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.event-date {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--um6p-primary);
  margin-bottom: 0.45rem;
  text-transform: capitalize;
}

.event-title {
  margin: 0 0 0.5rem;
  font-size: 1.12rem;
  font-weight: 700;
  color: var(--slate-950);
  line-height: 1.32;
  letter-spacing: -0.01em;
}

.event-description {
  margin: 0 0 1.25rem;
  font-size: 0.89rem;
  line-height: 1.55;
  color: var(--slate-600);
  flex: 1;
}

.vote-stats {
  background: var(--slate-50);
  border: 1px solid var(--slate-200);
  border-radius: var(--radius-md);
  padding: 0.75rem 0.9rem;
  margin-bottom: 1rem;
}

.stats-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.79rem;
  margin-bottom: 0.45rem;
}

.stat-yes {
  color: #047857;
  font-weight: 600;
}

.stat-no {
  color: #b91c1c;
  font-weight: 600;
}

.stat-total {
  color: var(--slate-500);
  font-weight: 500;
}

.progress-track {
  height: 7px;
  border-radius: 999px;
  background: var(--slate-200);
  overflow: hidden;
  display: flex;
}

.progress-yes {
  background: var(--yes-color);
  transition: width 0.35s ease;
}

.progress-no {
  background: var(--no-color);
  transition: width 0.35s ease;
}

.vote-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
}

.vote-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.66rem 0.85rem;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: 0.88rem;
  border: 1px solid var(--slate-200);
  background: #ffffff;
  transition: all 0.16s ease;
}

.vote-yes {
  color: #047857;
  border-color: var(--yes-border);
  background: #f8fffc;
}

.vote-yes:hover:not(:disabled) {
  background: var(--yes-color);
  border-color: var(--yes-color);
  color: #ffffff;
}

.vote-yes.selected {
  background: var(--yes-color);
  border-color: var(--yes-color);
  color: #ffffff;
  opacity: 1;
}

.vote-no {
  color: #b91c1c;
  border-color: var(--no-border);
  background: #fffafb;
}

.vote-no:hover:not(:disabled) {
  background: var(--no-color);
  border-color: var(--no-color);
  color: #ffffff;
}

.vote-no.selected {
  background: var(--no-color);
  border-color: var(--no-color);
  color: #ffffff;
  opacity: 1;
}
</style>
