import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyDrxR_JCQ8D-_niVp7YHeCy3tMP1Tn-DQM',
  authDomain: 'factfrontauth.firebaseapp.com',
  projectId: 'factfrontauth',
  storageBucket: 'factfrontauth.firebasestorage.app',
  messagingSenderId: '682798726932',
  appId: '1:682798726932:web:c95515b0b9a3eb76508c01',
  measurementId: 'G-6P62PJ3KQN'
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export default app


