import { ref, watch, onUnmounted } from 'vue'
import {
  collection,
  doc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  runTransaction
} from 'firebase/firestore'
import { db } from '@/firebase/config'
import { useAuth } from '@/composables/useAuth'
import { SAMPLE_EVENTS } from '@/data/sampleEvents'

/**
 * Composable de gestion en temps réel des collections Firestore `events` et `votes`.
 * Garantit :
 * - Synchronisation temps réel via onSnapshot
 * - Un seul vote ("yes" ou "no") par étudiant et par événement via une transaction atomique
 *   et un identifiant déterministe `${eventId}_${userId}` dans la collection `votes`.
 */
export function useEvents() {
  const { currentUser } = useAuth()

  const events = ref([])
  const userVotes = ref({}) // Map: { [eventId]: 'yes' | 'no' }
  const loadingEvents = ref(true)
  const votingEventId = ref(null)
  const seeding = ref(false)
  const error = ref('')

  let unsubscribeEvents = null
  let unsubscribeVotes = null

  // Écoute en temps réel de la collection `events`
  function subscribeToEvents() {
    if (unsubscribeEvents) unsubscribeEvents()
    loadingEvents.value = true

    const eventsQuery = query(collection(db, 'events'), orderBy('date', 'asc'))
    unsubscribeEvents = onSnapshot(
      eventsQuery,
      (snapshot) => {
        events.value = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }))
        loadingEvents.value = false
      },
      (err) => {
        console.error('Erreur Firestore (events):', err)
        error.value = 'Impossible de charger la liste des événements. Veuillez réessayer.'
        loadingEvents.value = false
      }
    )
  }

  // Écoute en temps réel des votes de l'utilisateur connecté dans `votes`
  function subscribeToUserVotes(uid) {
    if (unsubscribeVotes) {
      unsubscribeVotes()
      unsubscribeVotes = null
    }
    if (!uid) {
      userVotes.value = {}
      return
    }

    const votesQuery = query(collection(db, 'votes'), where('userId', '==', uid))
    unsubscribeVotes = onSnapshot(
      votesQuery,
      (snapshot) => {
        const map = {}
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data()
          if (data.eventId && data.vote) {
            map[data.eventId] = data.vote
          }
        })
        userVotes.value = map
      },
      (err) => {
        console.error('Erreur Firestore (votes):', err)
      }
    )
  }

  subscribeToEvents()

  const stopWatchUser = watch(
    () => currentUser.value?.uid,
    (uid) => {
      subscribeToUserVotes(uid)
    },
    { immediate: true }
  )

  onUnmounted(() => {
    if (unsubscribeEvents) unsubscribeEvents()
    if (unsubscribeVotes) unsubscribeVotes()
    stopWatchUser()
  })

  /**
   * Enregistre le vote ("yes" ou "no") d'un étudiant pour un événement.
   * Utilise une transaction Firestore pour vérifier qu'aucun vote n'existe déjà
   * et incrémenter `yesVotes` ou `noVotes` de manière atomique.
   */
  async function castVote(eventId, choice) {
    error.value = ''

    if (!currentUser.value?.uid) {
      error.value = 'Vous devez être connecté pour voter.'
      throw new Error(error.value)
    }

    if (choice !== 'yes' && choice !== 'no') {
      error.value = 'Choix de vote invalide.'
      throw new Error(error.value)
    }

    if (userVotes.value[eventId]) {
      error.value = 'Vous avez déjà voté pour cet événement.'
      throw new Error(error.value)
    }

    const uid = currentUser.value.uid
    const voteDocId = `${eventId}_${uid}`
    const eventRef = doc(db, 'events', eventId)
    const voteRef = doc(db, 'votes', voteDocId)

    votingEventId.value = eventId
    try {
      await runTransaction(db, async (transaction) => {
        const existingVote = await transaction.get(voteRef)
        if (existingVote.exists()) {
          throw new Error('ALREADY_VOTED')
        }

        const eventSnap = await transaction.get(eventRef)
        if (!eventSnap.exists()) {
          throw new Error('EVENT_NOT_FOUND')
        }

        const eventData = eventSnap.data()
        const currentYes = Number(eventData.yesVotes || 0)
        const currentNo = Number(eventData.noVotes || 0)
        const nowIso = new Date().toISOString()

        // Création du document dans la collection Votes (conforme au schéma TP-6)
        transaction.set(voteRef, {
          eventId,
          userId: uid,
          vote: choice,
          createdAt: nowIso
        })

        // Mise à jour atomique du compteur dans la collection Events
        transaction.update(eventRef, {
          yesVotes: choice === 'yes' ? currentYes + 1 : currentYes,
          noVotes: choice === 'no' ? currentNo + 1 : currentNo,
          updatedAt: nowIso
        })
      })
    } catch (err) {
      if (err?.message === 'ALREADY_VOTED') {
        error.value = 'Vous ne pouvez voter qu’une seule fois par événement.'
      } else if (err?.message === 'EVENT_NOT_FOUND') {
        error.value = "Cet événement n'existe plus."
      } else {
        console.error('Erreur lors du vote:', err)
        error.value = 'Impossible d’enregistrer votre vote. Veuillez réessayer.'
      }
      throw err
    } finally {
      votingEventId.value = null
    }
  }

  /**
   * Ajoute un nouvel événement dans la collection `events` en respectant le modèle du TP-6.
   */
  async function createEvent(payload) {
    error.value = ''
    if (!currentUser.value?.uid) {
      error.value = 'Veuillez vous connecter pour proposer un événement.'
      throw new Error(error.value)
    }

    const nowIso = new Date().toISOString()
    const isFree = Boolean(payload.isFree)
    const newEvent = {
      img:
        payload.img?.trim() ||
        'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80',
      title: payload.title.trim(),
      description: payload.description.trim(),
      date: new Date(payload.date).toISOString(),
      isFree,
      Price: isFree ? 0 : Number(payload.Price || 0),
      yesVotes: 0,
      noVotes: 0,
      createdAt: nowIso,
      updatedAt: nowIso
    }

    return addDoc(collection(db, 'events'), newEvent)
  }

  /**
   * Initialise la base Firestore avec des événements de démonstration UM6P si elle est vide.
   */
  async function seedSampleEvents() {
    error.value = ''
    if (!currentUser.value?.uid) {
      error.value = 'Connectez-vous pour importer le calendrier initial.'
      throw new Error(error.value)
    }

    seeding.value = true
    try {
      const nowIso = new Date().toISOString()
      for (const item of SAMPLE_EVENTS) {
        await addDoc(collection(db, 'events'), {
          ...item,
          createdAt: nowIso,
          updatedAt: nowIso
        })
      }
    } catch (err) {
      console.error('Erreur lors du chargement des événements initiaux:', err)
      error.value = "Impossible d'importer le calendrier initial."
      throw err
    } finally {
      seeding.value = false
    }
  }

  return {
    events,
    userVotes,
    loadingEvents,
    votingEventId,
    seeding,
    error,
    castVote,
    createEvent,
    seedSampleEvents
  }
}
