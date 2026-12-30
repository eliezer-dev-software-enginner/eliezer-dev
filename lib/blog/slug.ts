/**
 * Converte texto para um slug amigável para SEO.
 * Normaliza em NFD para separar acentos da letra base antes de remover os
 * marcadores diacríticos; sem isso, caracteres como "ç" e "ã" sobreviveriam à
 * filtração e quebrariam URLs legíveis.
 * Entradas compostas apenas por símbolos produzem string vazia: quem chama deve
 * validar o resultado antes de gravar o documento.
 * @param text Texto para converter (normalmente o título do post)
 * @returns Slug em minúsculas, sem acentos nem pontuação, com hífens simples
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/[^\w\s-]/g, '') // Remove caracteres especiais
    .replace(/\s+/g, '-') // Substitui espaços por hífens
    .replace(/-+/g, '-') // Remove múltiplos hífens
    .replace(/^-|-$/g, ''); // Remove hífens do início e fim
}

/**
 * Gera um slug único acrescentando `-1`, `-2`, ... enquanto o candidato já
 * estiver em `existingSlugs`.
 * Não consulta o Firestore: o chamador precisa fornecer os slugs já gravados
 * e adicionar cada slug devolvido à lista antes da próxima chamada, ou dois
 * posts criados no mesmo lote receberiam o mesmo sufixo.
 * @param baseSlug Slug base já normalizado por `generateSlug`
 * @param existingSlugs Slugs reservados no conjunto de destino
 * @returns Slug que não conflita com `existingSlugs`
 */
export function generateUniqueSlug(baseSlug: string, existingSlugs: string[]): string {
  let slug = baseSlug;
  let counter = 1;

  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}
