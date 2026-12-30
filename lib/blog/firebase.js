import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Instância única compartilhada pelo cliente (AuthContext, páginas de criação
// e login). As chaves são públicas por design no Firebase; a proteção de escrita
// de posts vem do login Google, não de segredo no bundle.
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

// Extensões de bloqueio de anúncios podem cortar conexões com domínios do
// Firebase e gerar rejeições sem tratamento; apenas sinalizamos no console
// para não poluir o relatório de erro com falhas externas ao aplicativo.
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason && event.reason.message && event.reason.message.includes('ERR_BLOCKED_BY_CLIENT')) {
      console.warn('Conexão Firebase bloqueada por ad-blocker ou política de segurança');
    }
  });
}
