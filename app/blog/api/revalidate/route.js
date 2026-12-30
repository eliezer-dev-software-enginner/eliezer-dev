import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';

/**
 * Invalida as tags `posts` e `/` após a criação de um post.
 * Limitação atual: `getPosts()` em `/blog` não usa cache com a tag `posts` e
 * depende de ISR por tempo (3600 s), então esta chamada não garante que a
 * lista de posts apareça atualizada de imediato; o post novo é exibido pela
 * URL direta aberta em nova aba pelo formulário.
 * @returns {Promise<Response>} JSON `{ success, message }`
 */
export async function POST() {
  try {
    // Revalida o cache da API de posts
    revalidateTag('posts');

    // Revalida a página inicial
    revalidateTag('/');

    return NextResponse.json({
      success: true,
      message: 'Cache limpo com sucesso'
    });
  } catch (error) {
    console.error('Erro ao limpar cache:', error);
    return NextResponse.json(
      { success: false, error: 'Erro ao limpar cache' },
      { status: 500 }
    );
  }
}
