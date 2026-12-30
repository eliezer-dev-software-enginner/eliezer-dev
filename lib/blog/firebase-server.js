import { getFirestore } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';

// Instância separada da usada no navegador, consumida por Server Components
// (ISR das páginas do blog) e rotas de API. O SDK client do Firestore funciona
// no servidor com as mesmas variáveis NEXT_PUBLIC_, que identificam o projeto
// mas não concedem privilégios de administrador.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Inicializa o app para server-side
const app = initializeApp(firebaseConfig);

// Exporta apenas o que precisamos no server-side
export const serverDb = getFirestore(app);
