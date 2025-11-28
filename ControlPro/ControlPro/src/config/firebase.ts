import { initializeApp } from 'firebase/app';
import { initializeFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBPXyCjxqqSJi4EaU8TmloTrnh-jQcJtl4",
  authDomain: "a8-edgo.firebaseapp.com",
  projectId: "a8-edgo",
  storageBucket: "a8-edgo.firebasestorage.app",
  messagingSenderId: "167060485340",
  appId: "1:167060485340:web:edbf72cfe06656c8ddf019",
  measurementId: "G-YN90CLQHZR"
};


// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Exportar servicios
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
});
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
