'use client';

import { deleteDoc, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { FIREBASE_COLLECTIONS } from '@/lib/blog/collections';
import { db } from '@/lib/blog/firebase';
import { revalidarCacheDoBlog } from '@/lib/blog/revalidate';
import { useAuth } from '../context/AuthContext';
import styles from './PostActions.module.css';

/**
 * Ações de gestão (editar e excluir) exibidas na página de um post.
 * O botão de edição abre `/blog/create?id=<docId>&mode=edit` em nova aba;
 * a exclusão só acontece após `window.confirm`, seguida de revalidação do
 * cache e redirecionamento para `/blog`.
 * O `useAuth` controla apenas a visibilidade: a autorização efetiva de
 * leitura/escrita no Firestore depende das regras de segurança do projeto.
 * @param {{ postId: string, slug: string }} props Identificador do documento e slug do post
 * @returns {React.ReactElement | null} Barra de ações para usuário autenticado, ou `null`
 */
export default function PostActions({ postId, slug }) {
  const { user } = useAuth();
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  /**
   * Abre o formulário de edição em nova aba, passando o ID do documento e o
   * modo na query string. Chamada diretamente no clique para não sofrer
   * bloqueio de pop-up pelo navegador.
   * @returns {void}
   */
  const handleEdit = () => {
    window.open(
      `/blog/create?id=${encodeURIComponent(postId)}&mode=edit`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  /**
   * Confirma a exclusão com o usuário antes de remover o documento do
   * Firestore. Sem confirmação, nenhuma escrita ou navegação é feita; após
   * excluir, invalida o cache e substitui a rota atual por `/blog` para que o
   * botão Voltar não reabra o post removido.
   * @returns {Promise<void>}
   */
  const handleDelete = async () => {
    if (!window.confirm('Tem certeza que deseja excluir este post? Esta ação não pode ser desfeita.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, FIREBASE_COLLECTIONS.POSTS, postId));
      await revalidarCacheDoBlog([slug]);
      router.replace('/blog');
      router.refresh();
    } catch (error) {
      console.error('Erro ao excluir o post:', error);
      alert('Ocorreu um erro ao excluir o post.');
      setIsDeleting(false);
    }
  };

  if (!user) return null;

  return (
    <div className={styles.actions}>
      <button
        type="button"
        onClick={handleEdit}
        disabled={isDeleting}
        className={`${styles.button} ${styles.edit}`}
      >
        Editar
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className={`${styles.button} ${styles.delete}`}
      >
        {isDeleting ? 'Excluindo...' : 'Excluir'}
      </button>
    </div>
  );
}
