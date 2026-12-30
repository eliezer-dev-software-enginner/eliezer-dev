'use client';

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';

import { auth } from '@/lib/blog/firebase';

const AuthContext = createContext({});

/**
 * Acessa o estado de autenticação compartilhado pelo blog.
 * Deve ser chamado dentro de `AuthProvider`; fora dele devolve o objeto vazio
 * usado como valor inicial do contexto.
 * @returns {{ user: object | null, loading: boolean, googleSignIn: () => Promise<object>, logOut: () => Promise<void> }}
 */
export const useAuth = () => useContext(AuthContext);

/**
 * Mantém a sessão do Firebase sincronizada com a árvore React e cancela a
 * inscrição `onAuthStateChanged` ao desmontar, evitando atualizações em
 * componentes já removidos.
 * @param {{ children: React.ReactNode }} props Conteúdo que precisa de `useAuth`
 * @returns {React.ReactElement} Provider com `{ user, loading, googleSignIn, logOut }`
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /**
   * Abre o popup de autenticação do Google e propaga a promessa para o chamador
   * tratar cancelamentos e erros.
   * @returns {Promise<object>} Credencial do usuário autenticado
   */
  const googleSignIn = () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  };

  /**
   * Encerra a sessão atual no Firebase; `onAuthStateChanged` atualiza `user`.
   * @returns {Promise<void>}
   */
  const logOut = () => {
    return signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, googleSignIn, logOut, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
