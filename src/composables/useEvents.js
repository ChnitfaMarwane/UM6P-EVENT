import { ref, watch, onUnmounted } from 'vue'
import {
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  limit,
  runTransaction
} from 'firebase/firestore'
import { db } from '@/firebase/config'
import { useAuth } from '@/composables/useAuth'
import { INITIAL_EVENTS } from '@/data/sampleEvents'

export function useEvents() {
  const { currentUser } = useAuth()

  const events = ref([])
  const userVotes = ref({}) // Map: { [eventId]: 'yes' | 'no' }
  const loadingEvents = ref(true)
  const votingEventId = ref(null)
  const error = ref('')

  let unsubscribeEvents = null
  let unsubscribeVotes = null
  let seedingPromise = null
  let collectionIsEmpty = false

  async function seedIfCollectionEmpty() {
    if (seedingPromise || !currentUser.value?.uid) return seedingPromise

    seedingPromise = (async () => {
      try {
        const existingSnap = await getDocs(query(collection(db, 'events'), limit(1)))
        if (!existingSnap.empty) return

        const nowIso = new Date().toISOString()
        await Promise.all(
          INITIAL_EVENTS.map(async (item) => {
            const { id, ...data } = item
            await setDoc(doc(db, 'events', id), {
              ...data,
              createdAt: nowIso,
              updatedAt: nowIso
            })
          })
        )
      } catch (err) {
        seedingPromise = null
        console.error('Erreur initialisation événements:', err)
      }
    })()

    return seedingPromise
  }

  function subscribeToEvents() {
    if (unsubscribeEvents) unsubscribeEvents()
    loadingEvents.value = true

    const eventsQuery = query(collection(db, 'events'), orderBy('date', 'asc'))
    unsubscribeEvents = onSnapshot(
      eventsQuery,
      (snapshot) => {
        if (snapshot.empty) {
          collectionIsEmpty = true
          events.value = [...INITIAL_EVENTS]
          loadingEvents.value = false
          seedIfCollectionEmpty()
          return
        }

        collectionIsEmpty = false
        events.value = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }))
        loadingEvents.value = false
      },
      (err) => {
        console.error('Erreur Firestore (events):', err)
        events.value = [...INITIAL_EVENTS]
        loadingEvents.value = false
      }
    )
  }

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
      if (uid && collectionIsEmpty) {
        seedIfCollectionEmpty()
      }
    },
    { immediate: true }
  )

  onUnmounted(() => {
    if (unsubscribeEvents) unsubscribeEvents()
    if (unsubscribeVotes) unsubscribeVotes()
    stopWatchUser()
  })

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
        const nowIso = new Date().toISOString()

        if (!eventSnap.exists()) {
          const fallback = INITIAL_EVENTS.find((item) => item.id === eventId)
          if (!fallback) {
            throw new Error('EVENT_NOT_FOUND')
          }
          const { id, ...baseData } = fallback
          const baseYes = Number(baseData.yesVotes || 0)
          const baseNo = Number(baseData.noVotes || 0)

          transaction.set(eventRef, {
            ...baseData,
            yesVotes: choice === 'yes' ? baseYes + 1 : baseYes,
            noVotes: choice === 'no' ? baseNo + 1 : baseNo,
            createdAt: nowIso,
            updatedAt: nowIso
          })
        } else {
          const eventData = eventSnap.data()
          const currentYes = Number(eventData.yesVotes || 0)
          const currentNo = Number(eventData.noVotes || 0)

          transaction.update(eventRef, {
            yesVotes: choice === 'yes' ? currentYes + 1 : currentYes,
            noVotes: choice === 'no' ? currentNo + 1 : currentNo,
            updatedAt: nowIso
          })
        }

        transaction.set(voteRef, {
          eventId,
          userId: uid,
          vote: choice,
          createdAt: nowIso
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

  async function createEvent(payload) {
    error.value = ''
    if (!currentUser.value?.uid) {
      error.value = 'Veuillez vous connecter pour proposer un événement.'
      throw new Error(error.value)
    }

    if (collectionIsEmpty) {
      await seedIfCollectionEmpty()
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

  return {
    events,
    userVotes,
    loadingEvents,
    votingEventId,
    error,
    castVote,
    createEvent
  }
}
