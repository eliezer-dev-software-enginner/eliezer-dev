import { NextResponse } from 'next/server';
import { revalidateTag, revalidatePath } from 'next/cache';

/**
 * Invalida caminhos e tags do cache sob demanda, ou o conjunto completo
 * (`/blog`, `/blog/api/posts`, tags `posts` e `homepage`) quando `all: true`.
 * Sem autenticação: não altera dados do Firestore, apenas o cache de leitura.
 * @param {Request} request JSON `{ paths?: string[], tags?: string[], all?: boolean }`
 * @returns {Promise<Response>} JSON com o resumo do que foi invalidado
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { paths = [], tags = [], all = false } = body;

    if (all) {
      // Limpa todo o cache
      revalidatePath('/blog');
      revalidatePath('/blog/api/posts');
      revalidateTag('posts');
      revalidateTag('homepage');
    } else {
      // Limpa paths específicos
      for (const path of paths) {
        revalidatePath(path);
      }

      // Limpa tags específicas
      for (const tag of tags) {
        revalidateTag(tag);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Cache limpo com sucesso',
      cleared: { paths, tags, all }
    });
  } catch (error) {
    console.error('Erro ao limpar cache:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao limpar cache' },
      { status: 500 }
    );
  }
}
