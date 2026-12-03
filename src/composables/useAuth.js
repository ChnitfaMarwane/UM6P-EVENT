import { ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth'
import { auth } from '@/firebase/config'

// Domaines e-mail universitaires acceptés (UM6P et UCA)
export const ALLOWED_UNIVERSITY_DOMAINS = ['um6p.ma', 'uca.ac.ma', 'edu.uca.ac.ma']

const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({
  prompt: 'select_account'
})

const currentUser = ref(null)
const authReady = ref(false)

let authInitialized = false
let authReadyPromise = null

function initAuthListener() {
  if (authInitialized) return authReadyPromise
  authInitialized = true
  authReadyPromise = new Promise((resolve) => {
    onAuthStateChanged(auth, (user) => {
      currentUser.value = user
      if (!authReady.value) {
        authReady.value = true
        resolve(user)
      }
    })
  })
  return authReadyPromise
}

initAuthListener()

/**
 * Vérifie que l'adresse e-mail appartient à un domaine universitaire autorisé.
 */
export function isUniversityEmail(email) {
  if (!email || typeof email !== 'string') return false
  const normalized = email.trim().toLowerCase()
  const parts = normalized.split('@')
  if (parts.length !== 2 || !parts[0]) return false
  const domain = parts[1]
  return ALLOWED_UNIVERSITY_DOMAINS.some(
    (allowed) => domain === allowed || domain.endsWith(`.${allowed}`)
  )
}

/**
 * Traduit les codes d'erreur d'authentification en messages clairs en français.
 */
function formatAuthError(err) {
  const code = err?.code || ''
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Cette adresse e-mail universitaire est déjà associée à un compte.'
    case 'auth/invalid-email':
      return "Le format de l'adresse e-mail est invalide."
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Identifiants incorrects. Vérifiez votre adresse e-mail et votre mot de passe.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'La fenêtre de connexion Google a été fermée avant la validation.'
    case 'auth/popup-blocked':
      return 'La fenêtre de connexion a été bloquée par votre navigateur. Veuillez autoriser les pop-ups.'
    case 'auth/account-exists-with-different-credential':
      return 'Un compte existe déjà avec cette adresse e-mail via un autre mode de connexion.'
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Veuillez patienter quelques instants avant de réessayer.'
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return "Ce mode d'authentification n'est pas encore activé sur le serveur."
    default:
      return err?.message || "Une erreur d'authentification est survenue."
  }
}

export function useAuth() {
  const loading = ref(false)
  const error = ref('')

  async function register({ fullName, email, password }) {
    error.value = ''
    const cleanEmail = email.trim().toLowerCase()

    if (!isUniversityEmail(cleanEmail)) {
      error.value =
        'Veuillez utiliser une adresse e-mail universitaire valide (@um6p.ma ou @uca.ac.ma).'
      throw new Error(error.value)
    }

    loading.value = true
    try {
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password)
      if (fullName && fullName.trim()) {
        await updateProfile(credential.user, { displayName: fullName.trim() })
        currentUser.value = { ...credential.user, displayName: fullName.trim() }
      }
      return credential.user
    } catch (err) {
      error.value = formatAuthError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function login({ email, password }) {
    error.value = ''
    const cleanEmail = email.trim().toLowerCase()

    if (!isUniversityEmail(cleanEmail)) {
      error.value =
        'Veuillez vous connecter avec votre adresse e-mail universitaire (@um6p.ma ou @uca.ac.ma).'
      throw new Error(error.value)
    }

    loading.value = true
    try {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password)
      return credential.user
    } catch (err) {
      error.value = formatAuthError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function loginWithGoogle() {
    error.value = ''
    loading.value = true
    try {
      const credential = await signInWithPopup(auth, googleProvider)
      return credential.user
    } catch (err) {
      if (
        err?.code !== 'auth/popup-closed-by-user' &&
        err?.code !== 'auth/cancelled-popup-request'
      ) {
        error.value = formatAuthError(err)
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    error.value = ''
    loading.value = true
    try {
      await signOut(auth)
    } catch (err) {
      error.value = formatAuthError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    currentUser,
    authReady,
    loading,
    error,
    waitForAuth: initAuthListener,
    register,
    login,
    loginWithGoogle,
    logout,
    isUniversityEmail
  }
}
