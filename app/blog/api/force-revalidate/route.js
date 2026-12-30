import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

/**
 * Atalho sem parâmetros para limpeza completa do cache do blog
 * (`/blog`, `/blog/api/posts`, tags `posts` e `homepage`), com cabeçalhos que
 * desabilitam cache HTTP na resposta.
 * @returns {Promise<Response>} JSON `{ success, message, revalidated }`
 */
export async function POST() {
  try {
    // Força revalidação completa
    revalidatePath('/blog');
    revalidatePath('/blog/api/posts');
    revalidateTag('posts');
    revalidateTag('homepage');

    return NextResponse.json({
      success: true,
      message: 'Cache force-cleaned successfully',
      revalidated: ['/', '/blog/api/posts', 'posts', 'homepage']
    }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    console.error('Force cache clear error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
