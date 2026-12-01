import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyAJWAJMyVjPJT655sg1qOoYU1I4gQV6cYo',
  authDomain: 'exam-tracker-24027.firebaseapp.com',
  projectId: 'exam-tracker-24027',
  storageBucket: 'exam-tracker-24027.firebasestorage.app',
  messagingSenderId: '627094892789',
  appId: '1:627094892789:web:643f295925836b6a5dd5bc',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
