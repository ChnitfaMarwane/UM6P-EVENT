import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Configuration Firebase du projet dédié TP-6 (UM6P Events TP6)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDD2ATnXKusGfZQVb1SqVK5abKGTQqyHpo',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'um6p-events-tp6-ensas.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'um6p-events-tp6-ensas',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'um6p-events-tp6-ensas.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '843059001169',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:843059001169:web:4dd4b53ec102b2c6dac570'
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
