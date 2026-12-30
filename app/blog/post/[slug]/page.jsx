// /app/post/[slug]/page.jsx
import { query, collection, where, getDocs } from 'firebase/firestore';
import { FIREBASE_COLLECTIONS } from '@/lib/blog/collections';
import Link from 'next/link';
import { serverDb } from '@/lib/blog/firebase-server';
import { ArticleViewer } from '../../components/ui/ArticleViewer/ArticleViewer';
import PostActions from '../../components/PostActions';
import styles from './page.module.css';

// Revalidação a cada 1 hora (3600 segundos)
export const revalidate = 3600;

/**
 * Gera metadados SEO/OpenGraph/Twitter a partir do documento do post.
 * Em caso de erro no Firestore ou post inexistente, devolve metadados de
 * "Post não encontrado" em vez de falhar a renderização da rota.
 * @param {{ params: Promise<{ slug: string }> }} params Parâmetros dinâmicos da rota
 * @returns {Promise<object>} Objeto `Metadata` do Next.js
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    const postsQuery = query(collection(serverDb, FIREBASE_COLLECTIONS.POSTS), where('slug', '==', slug));
    const querySnapshot = await getDocs(postsQuery);

    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      const post = { id: doc.id, ...doc.data() };

      const description = post.content
        ? post.content.replace(/[#*`\[\]]/g, '').substring(0, 160) + '...'
        : 'Leia este artigo no Blog do Eliezer';

      return {
        title: post.title,
        description: description,
        keywords: ['blog', 'programação', 'web', 'desenvolvimento', post.title],
        openGraph: {
          title: post.title,
          description: description,
          type: 'article',
          publishedTime: post.createdAt?.toDate?.() || new Date(),
          authors: [post.authorName || 'Blog do Eliezer'],
          images: [
            {
              url: '/blog/og-image.jpg',
              width: 1200,
              height: 630,
              alt: post.title,
            },
          ],
        },
        twitter: {
          card: 'summary_large_image',
          title: post.title,
          description: description,
          images: ['/blog/og-image.jpg'],
        },
      };
    }
  } catch (error) {
    console.error('Erro ao gerar metadados:', error);
  }

  return {
    title: 'Post não encontrado',
    description: 'O conteúdo que você procura não existe ou foi removido.',
  };
}

/**
 * Consulta o primeiro documento cujo campo `slug` corresponde ao valor da URL.
 * @param {string} slug Slug amigável vindo de `/blog/post/[slug]`
 * @returns {Promise<object | null>} Post com `id`, ou `null` quando não existe/erro
 */
async function getPost(slug) {
  try {
    const postsQuery = query(collection(serverDb, FIREBASE_COLLECTIONS.POSTS), where('slug', '==', slug));
    const querySnapshot = await getDocs(postsQuery);

    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error('Erro ao buscar post:', error);
    return null;
  }
}

/**
 * Página de leitura de um post (ISR a cada 3600 s). Exibe estado "Post não
 * encontrado" com link de volta quando o slug não existe no Firestore; a data
 * converte `Timestamp` do Firestore para `pt-BR`, caindo em "Data desconhecida".
 * @param {{ params: Promise<{ slug: string }> }} params Parâmetros dinâmicos da rota
 * @returns {Promise<React.ReactElement>} Artigo ou estado de não encontrado
 */
export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return (
      <div className={styles.error}>
        <h1 className={styles.errorTitle}>Post não encontrado</h1>
        <p>O conteúdo que você procura não existe ou foi removido.</p>
        <Link href="/blog" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
          ← Voltar para Home
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <Link
        href="/blog"
        className={styles.backLink}
      >
        <span className={styles.arrow}>←</span>
        Voltar para Home
      </Link>

      <article>
        <header className={styles.header}>
          <div className={styles.meta}>
            <time className={styles.date}>
              {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString('pt-BR', { dateStyle: 'long' }) : 'Data desconhecida'}
            </time>
            {post.authorName && (
              <span className={styles.author}>
                por <strong>{post.authorName}</strong>
              </span>
            )}
          </div>
          <h1 className={styles.title}>
            {post.title}
          </h1>
          <PostActions postId={post.id} slug={post.slug || slug} />
        </header>

        <ArticleViewer content={post.content} />
      </article>
    </div>
  );
}
