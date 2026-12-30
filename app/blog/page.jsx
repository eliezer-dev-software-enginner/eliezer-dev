// /app/page.jsx - Server-side com ISR
import { collection, getDocs, orderBy, query } from 'firebase/firestore';

import { FIREBASE_COLLECTIONS } from '@/lib/blog/collections';
import { createExcerpt } from '@/lib/blog/excerpt';
import { serverDb } from '@/lib/blog/firebase-server';
import Link from 'next/link';
import { PostCard } from './components/ui/PostCard/PostCard';
import styles from './page.module.css';

// Revalidação a cada 1 hora (3600 segundos)
export const revalidate = 3600;

/**
 * Busca todos os posts do Firestore em ordem decrescente de criação.
 * Em caso de erro de rede ou configuração, devolve lista vazia para que a
 * página renderize o estado "Nenhum post encontrado" em vez de quebrar o build
 * de ISR; o erro permanece registrado no console do servidor.
 * @returns {Promise<Array<object>>} Documentos com `id` e campos do post
 */
async function getPosts() {
  try {
    const postsCollection = collection(serverDb, FIREBASE_COLLECTIONS.POSTS);
    const q = query(postsCollection, orderBy('createdAt', 'desc'));
    const postSnapshot = await getDocs(q);

    return postSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Erro ao buscar posts:', error);
    return [];
  }
}

/**
 * Página inicial do blog (ISR a cada 3600 s), com apresentação do autor e
 * grade de cards. O resumo de cada card vem de `createExcerpt`, e a data
 * aceita tanto `Timestamp` do Firestore quanto valores já convertidos.
 * @returns {Promise<React.ReactElement>} Lista de posts ou estado vazio com link de criação
 */
export default async function HomePage() {
  const posts = await getPosts();

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.profileWrapper}>
          <img
            src='/blog/user_4.png'
            alt='Eliezer Assunção de Paulo'
            width={150}
            height={150}
            className={styles.profileImage}
          />
        </div>
        <h1 className={styles.title}>Eliezer Assunção de Paulo</h1>
        <h2 className={styles.role}>Fullstack Enginner + AI</h2>
        <p className={styles.subtitle}>
          Compartilhando ideias, códigos e experiências no mundo do
          desenvolvimento.
        </p>
      </section>

      {/* Posts Grid */}
      <section>
        {posts.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>Nenhum post encontrado.</p>
            <Link href='/blog/create' className={styles.createButton}>
              Criar o Primeiro Post
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                title={post.title}
                content={createExcerpt(post.content || '')}
                date={
                  post.createdAt?.toDate
                    ? post.createdAt.toDate()
                    : post.createdAt || new Date()
                }
                author={post.authorName}
                as={Link}
                href={`/blog/post/${post.slug || post.id}`}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
