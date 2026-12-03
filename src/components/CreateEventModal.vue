<script setup>
import { reactive, ref } from 'vue'

const emit = defineEmits(['close', 'submit'])

const submitting = ref(false)
const formError = ref('')

const form = reactive({
  title: '',
  description: '',
  date: '',
  img: '',
  isFree: true,
  Price: 0
})

async function handleSubmit() {
  formError.value = ''
  if (!form.title.trim() || !form.description.trim() || !form.date) {
    formError.value = 'Veuillez remplir le titre, la description et la date.'
    return
  }

  submitting.value = true
  try {
    await emit('submit', { ...form })
  } catch (err) {
    formError.value = err?.message || "Erreur lors de l'ajout de l'événement."
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-header">
        <h2 id="modal-title">Proposer un nouvel événement</h2>
        <button type="button" class="close-btn" aria-label="Fermer" @click="emit('close')">
          ✕
        </button>
      </div>

      <div v-if="formError" class="alert-error">{{ formError }}</div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label" for="ev-title">Titre de l'événement *</label>
          <input
            id="ev-title"
            v-model="form.title"
            type="text"
            class="form-input"
            placeholder="Ex: Conférence IA & Robotique UM6P"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="ev-desc">Description *</label>
          <textarea
            id="ev-desc"
            v-model="form.description"
            rows="3"
            class="form-input"
            placeholder="Décrivez brièvement le programme et le lieu..."
            required
          ></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="ev-date">Date et heure *</label>
            <input
              id="ev-date"
              v-model="form.date"
              type="datetime-local"
              class="form-input"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="ev-free">Accès</label>
            <select id="ev-free" v-model="form.isFree" class="form-input">
              <option :value="true">Gratuit</option>
              <option :value="false">Payant</option>
            </select>
          </div>
        </div>

        <div v-if="!form.isFree" class="form-group">
          <label class="form-label" for="ev-price">Prix (MAD)</label>
          <input
            id="ev-price"
            v-model.number="form.Price"
            type="number"
            min="1"
            class="form-input"
            placeholder="100"
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="ev-img">URL de l'affiche / image (optionnel)</label>
          <input
            id="ev-img"
            v-model="form.img"
            type="url"
            class="form-input"
            placeholder="https://images.unsplash.com/..."
          />
        </div>

        <div class="modal-actions">
          <button type="button" class="btn btn-outline" @click="emit('close')">Annuler</button>
          <button type="submit" class="btn btn-primary" :disabled="submitting">
            {{ submitting ? 'Publication...' : "Publier l'événement" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-panel {
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  box-shadow: var(--shadow-lg);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
}

.close-btn {
  border: none;
  background: var(--slate-100);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  font-size: 0.9rem;
  color: var(--slate-600);
}

.form-row {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 0.85rem;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

@media (max-width: 520px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
