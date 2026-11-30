import { getApp, getApps, initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCkIIwjT5gH_bMh5Q2xaEZCRt07i68Mwpc',
  authDomain: 'ahirtakip-8fb48.firebaseapp.com',
  projectId: 'ahirtakip-8fb48',
  storageBucket: 'ahirtakip-8fb48.firebasestorage.app',
  messagingSenderId: '80674635204',
  appId: '1:80674635204:web:778934bd514eee3d9bb891',
};

const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
