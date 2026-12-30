// `POSTS` guarda o caminho completo da subcoleção legada do blog unificado;
// mudá-lo apontaria para um conjunto vazio sem migrar os documentos existentes.
export const FIREBASE_COLLECTIONS = {
  POSTS: 'apps/meu-blog/posts',
  USERS: 'users',
} as const;
