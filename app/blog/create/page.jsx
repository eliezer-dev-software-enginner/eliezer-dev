// /app/create/page.js
'use client';

import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { generateSlug, generateUniqueSlug } from '@/lib/blog/slug';
import { useEffect, useState } from 'react';

import { FIREBASE_COLLECTIONS } from '@/lib/blog/collections';
import Link from 'next/link';
import { db } from '@/lib/blog/firebase';
import styles from './page.module.css';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';

/**
 * Formulário autenticado de publicação de posts no Firestore.
 * Gera o slug a partir do título a cada alteração deste (o campo continua
 * editável enquanto o título não muda), garante unicidade
 * contra os slugs já existentes, invalida o cache do blog e abre o post
 * recém-publicado em uma nova aba do navegador.
 * @returns {React.ReactElement} Formulário, ou estado de carregamento/redirecionamento
 */
export default function CreatePostPage() {
  const { user, loading } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [slug, setSlug] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  // Generate slug from title
  useEffect(() => {
    //
    if (title) {
      setSlug(generateSlug(title));
    }
  }, [title]);

  // Protect Route
  useEffect(() => {
    if (!loading && !user) {
      router.push('/blog/login');
    }
  }, [user, loading, router]);

  /**
   * Publica o post após validar título, conteúdo e slug único.
   * A aba de destino é aberta no início do handler, ainda dentro da ativação
   * do clique: abri-la depois dos `await` do Firestore faria o navegador
   * bloquear a janela como pop-up. Em caso de falha, a aba vazia é fechada;
   * no sucesso, ela recebe `/blog/post/<slug>` e a aba atual volta para `/blog`.
   * @param {React.FormEvent<HTMLFormElement>} e Evento de submit do formulário
   * @returns {Promise<void>}
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content || !slug) {
      alert('Por favor, preencha o título, conteúdo e slug.');
      return;
    }

    setIsSubmitting(true);

    // Abre a aba ainda dentro do evento de clique para evitar bloqueio de pop-up
    const postTab = window.open('', '_blank');
    if (postTab) {
      postTab.opener = null;
    }

    try {
      // Check if slug already exists
      const postsQuery = query(
        collection(db, FIREBASE_COLLECTIONS.POSTS),
        where('slug', '==', slug),
      );
      const querySnapshot = await getDocs(postsQuery);

      let finalSlug = slug;
      if (!querySnapshot.empty) {
        // Get existing slugs to generate unique one
        const allPostsQuery = query(collection(db, FIREBASE_COLLECTIONS.POSTS));
        const allPostsSnapshot = await getDocs(allPostsQuery);
        const existingSlugs = allPostsSnapshot.docs
          .map((doc) => doc.data().slug)
          .filter(Boolean);
        finalSlug = generateUniqueSlug(slug, existingSlugs);
      }

      const postsCollection = collection(db, FIREBASE_COLLECTIONS.POSTS);
      await addDoc(postsCollection, {
        title,
        content,
        slug: finalSlug,
        createdAt: serverTimestamp(),
        authorId: user.uid,
        authorName: user.displayName,
      });

      // Limpa o cache para exibir o novo post imediatamente
      try {
        await fetch('/blog/api/revalidate', { method: 'POST' });
      } catch (revalidateError) {
        console.warn('Não foi possível limpar o cache:', revalidateError);
      }

      const postUrl = `/blog/post/${encodeURIComponent(finalSlug)}`;
      if (postTab) {
        postTab.location.href = postUrl;
      } else {
        window.open(postUrl, '_blank', 'noopener,noreferrer');
      }

      router.push('/blog');
    } catch (error) {
      postTab?.close();
      console.error('Erro ao adicionar documento: ', error);
      alert('Ocorreu um erro ao criar o post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          color: 'var(--foreground)',
          textAlign: 'center',
          marginTop: '4rem',
        }}
      >
        Carregando...
      </div>
    );
  }

  if (!user) return null; // Avoid flicker before redirect

  return (
    <div className={styles.wrapper}>
      <Link href='/blog' className={styles.backLink}>
        <span className={styles.arrow}>←</span>
        Voltar para a lista
      </Link>

      <div className={styles.card}>
        <h1 className={styles.title}>Criar Novo Post</h1>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor='title' className={styles.label}>
              Título
            </label>
            <input
              id='title'
              type='text'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
              required
              className={styles.input}
              placeholder='Digite um título cativante...'
            />
          </div>

          <div className={styles.field}>
            <label htmlFor='slug' className={styles.label}>
              URL Amigável (Slug)
            </label>
            <input
              id='slug'
              type='text'
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              disabled={isSubmitting}
              required
              className={styles.input}
              placeholder='como-corrigir-um-erro-x'
            />
            <small
              style={{
                color: 'var(--muted)',
                marginTop: '0.25rem',
                display: 'block',
              }}
            >
              Será usado na URL: /post/{slug}
            </small>
          </div>

          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor='content' className={styles.label}>
                Conteúdo
              </label>
              <span className={styles.badge}>Markdown Suportado</span>
            </div>
            <textarea
              id='content'
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isSubmitting}
              required
              rows={12}
              className={styles.textarea}
              placeholder='# Meu Subtítulo&#10;&#10;Escreva seu texto aqui...'
            />
          </div>

          <button
            type='submit'
            disabled={isSubmitting}
            className={styles.button}
          >
            {isSubmitting ? (
              <span>
                <span className={styles.spinner} />
                Publicando...
              </span>
            ) : (
              'Publicar Post'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
