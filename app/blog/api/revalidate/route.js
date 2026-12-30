import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Invalida o cache do blog após criação, edição ou exclusão de um post.
 * Além das tags `posts` e `/`, invalida `/blog` (que usa ISR por tempo, sem
 * cache por tag) e a página individual de cada slug informado no corpo
 * `{ slugs?: string[] }`, para que a listagem e o post reflitam a alteração
 * sem esperar os 3600 s de ISR.
 * @param {Request} request Requisição POST com JSON opcional `{ slugs?: string[] }`
 * @returns {Promise<Response>} JSON `{ success, message }` ou erro 500
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const slugs = Array.isArray(body.slugs) ? body.slugs.filter(Boolean) : [];

    // Expira imediatamente as tags e o caminho com ISR por tempo; `{ expire: 0 }`
    // é a forma recomendada em Route Handlers (revalidateTag de 1 arg está depreciado)
    revalidateTag('posts', { expire: 0 });
    revalidateTag('/', { expire: 0 });
    revalidatePath('/blog');

    for (const slug of slugs) {
      revalidatePath(`/blog/post/${slug}`);
    }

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
