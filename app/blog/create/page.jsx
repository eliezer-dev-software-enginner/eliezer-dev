// /app/create/page.js
'use client';

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { generateSlug, generateUniqueSlug } from '@/lib/blog/slug';
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { FIREBASE_COLLECTIONS } from '@/lib/blog/collections';
import Link from 'next/link';
import { db } from '@/lib/blog/firebase';
import { revalidarCacheDoBlog } from '@/lib/blog/revalidate';
import styles from './page.module.css';
import { useAuth } from '../context/AuthContext';

const loadingStyle = {
  color: 'var(--foreground)',
  textAlign: 'center',
  marginTop: '4rem',
};

/**
 * Rota de criação e edição de posts do blog.
 * Envolve o formulário em `Suspense` porque `useSearchParams` lê a query string
 * (`?id=<docId>&mode=edit`) e precisa de um fallback durante a renderização.
 * @returns {React.ReactElement} Formulário ou estado de carregamento
 */
export default function CreatePostPage() {
  return (
    <Suspense fallback={<div style={loadingStyle}>Carregando...</div>}>
      <PostForm />
    </Suspense>
  );
}

/**
 * Formulário autenticado de publicação/edição de posts no Firestore.
 * Sem parâmetros na URL, gera o slug a partir do título a cada alteração deste
 * (o campo continua editável enquanto o título não muda), garante unicidade
 * contra os slugs já existentes, invalida o cache do blog e abre o post
 * recém-publicado em uma nova aba do navegador.
 * Com `?id=<docId>&mode=edit`, carrega o documento indicado, não altera os
 * campos `createdAt`/`authorId`/`authorName` e salva as alterações com
 * `updateDoc`, navegando na própria aba para o post atualizado.
 * @returns {React.ReactElement} Formulário, ou estado de carregamento/erro/redirecionamento
 */
function PostForm() {
  const { user, loading } = useAuth();
  const searchParams = useSearchParams();
  const idEdicao = searchParams.get('id');
  const modoEdicao = searchParams.get('mode') === 'edit' && Boolean(idEdicao);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [slug, setSlug] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [carregandoPost, setCarregandoPost] = useState(modoEdicao);
  const [erroCarregamento, setErroCarregamento] = useState('');
  const router = useRouter();

  // Protect Route
  useEffect(() => {
    if (!loading && !user) {
      router.push('/blog/login');
    }
  }, [user, loading, router]);

  // Carrega o post alvo quando a rota foi aberta em modo de edição
  useEffect(() => {
    if (!modoEdicao || !user) return undefined;

    let cancelado = false;
    getDoc(doc(db, FIREBASE_COLLECTIONS.POSTS, idEdicao))
      .then((snapshot) => {
        if (cancelado) return;
        if (!snapshot.exists()) {
          setErroCarregamento('Post não encontrado.');
          return;
        }
        const dados = snapshot.data();
        setTitle(dados.title || '');
        setSlug(dados.slug || '');
        setContent(dados.content || '');
      })
      .catch((error) => {
        if (cancelado) return;
        console.error('Erro ao carregar post para edição:', error);
        setErroCarregamento('Não foi possível carregar o post para edição.');
      })
      .finally(() => {
        if (!cancelado) setCarregandoPost(false);
      });

    // Evita preencher o formulário após desmontar ou trocar de post
    return () => {
      cancelado = true;
    };
  }, [modoEdicao, idEdicao, user]);

  /**
   * Atualiza o título e, na criação, regenera o slug automaticamente.
   * No modo de edição o slug gravado é preservado até que o usuário o altere
   * manualmente, para não quebrar links já publicados ao ajustar só o título.
   * @param {React.ChangeEvent<HTMLInputElement>} e Evento de digitação do título
   * @returns {void}
   */
  const handleTitleChange = (e) => {
    const novoTitle = e.target.value;
    setTitle(novoTitle);
    if (!modoEdicao) {
      setSlug(generateSlug(novoTitle));
    }
  };

  /**
   * Valida e grava o post (criação com `addDoc` ou edição com `updateDoc`),
   * garantindo slug único entre os demais documentos e invalidando o cache.
   * Na criação, a aba de destino é aberta no início do handler, ainda dentro
   * da ativação do clique: abri-la depois dos `await` do Firestore faria o
   * navegador bloquear a janela como pop-up. Em caso de falha, a aba vazia é
   * fechada; no sucesso, ela recebe `/blog/post/<slug>` e a aba atual volta
   * para `/blog`. Na edição, a própria aba navega para o post atualizado.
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
    const postTab = modoEdicao ? null : window.open('', '_blank');
    if (postTab) {
      postTab.opener = null;
    }

    try {
      // O documento em edição é excluído da lista para manter seu próprio slug
      const allPostsSnapshot = await getDocs(collection(db, FIREBASE_COLLECTIONS.POSTS));
      const existingSlugs = allPostsSnapshot.docs
        .filter((doc) => doc.id !== idEdicao)
        .map((doc) => doc.data().slug)
        .filter(Boolean);
      const finalSlug = generateUniqueSlug(slug, existingSlugs);
      const slugsAfetados = modoEdicao && finalSlug !== slug
        ? [slug, finalSlug]
        : [finalSlug];

      if (modoEdicao) {
        await updateDoc(doc(db, FIREBASE_COLLECTIONS.POSTS, idEdicao), {
          title,
          content,
          slug: finalSlug,
        });
      } else {
        await addDoc(collection(db, FIREBASE_COLLECTIONS.POSTS), {
          title,
          content,
          slug: finalSlug,
          createdAt: serverTimestamp(),
          authorId: user.uid,
          authorName: user.displayName,
        });
      }

      await revalidarCacheDoBlog(slugsAfetados);

      const postUrl = `/blog/post/${encodeURIComponent(finalSlug)}`;
      if (modoEdicao) {
        router.replace(postUrl);
        router.refresh();
        return;
      }

      if (postTab) {
        postTab.location.href = postUrl;
      } else {
        window.open(postUrl, '_blank', 'noopener,noreferrer');
      }

      router.push('/blog');
    } catch (error) {
      postTab?.close();
      console.error(modoEdicao ? 'Erro ao atualizar o post: ' : 'Erro ao adicionar documento: ', error);
      alert(modoEdicao ? 'Ocorreu um erro ao salvar as alterações.' : 'Ocorreu um erro ao criar o post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div style={loadingStyle}>Carregando...</div>;
  }

  if (!user) return null; // Avoid flicker before redirect

  if (carregandoPost) {
    return <div style={loadingStyle}>Carregando post...</div>;
  }

  if (erroCarregamento) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <h1 className={styles.title}>{erroCarregamento}</h1>
          <Link href="/blog" className={styles.backLink}>
            <span className={styles.arrow}>←</span>
            Voltar para a lista
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <Link href='/blog' className={styles.backLink}>
        <span className={styles.arrow}>←</span>
        Voltar para a lista
      </Link>

      <div className={styles.card}>
        <h1 className={styles.title}>{modoEdicao ? 'Editar Post' : 'Criar Novo Post'}</h1>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor='title' className={styles.label}>
              Título
            </label>
            <input
              id='title'
              type='text'
              value={title}
              onChange={handleTitleChange}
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
            {modoEdicao ? (
              isSubmitting ? (
                <span>
                  <span className={styles.spinner} />
                  Salvando...
                </span>
              ) : (
                'Salvar alterações'
              )
            ) : isSubmitting ? (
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
