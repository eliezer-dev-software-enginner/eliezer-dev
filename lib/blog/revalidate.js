/**
 * Solicita a invalidação do cache de leitura do blog após criação, edição ou
 * exclusão de posts. Falhas de rede não impedem a operação principal: o erro
 * é apenas registrado no console e o chamador segue com o fluxo normal.
 * @param {string[]} [slugs=[]] Slugs dos posts afetados, para invalidar também
 * a página individual correspondente quando o slug mudou ou o post foi removido
 * @returns {Promise<void>}
 */
export async function revalidarCacheDoBlog(slugs = []) {
  try {
    await fetch('/blog/api/revalidate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slugs }),
    });
  } catch (error) {
    console.warn('Não foi possível limpar o cache:', error);
  }
}
