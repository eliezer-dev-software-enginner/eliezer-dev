/**
 * Autoriza rotas de manutenção/debug da API comparando o token do cabeçalho
 * `Authorization: Bearer <segredo>` com `ADMIN_API_SECRET`.
 * A variável não tem prefixo `NEXT_PUBLIC_` e por isso permanece apenas no
 * servidor, fora do bundle do navegador; sem ela configurada, toda requisição
 * é negada (fail-closed).
 * @param {Request} request Requisição HTTP recebida pelo handler da rota
 * @returns {boolean} `true` somente quando o Bearer token confere com o segredo
 */
export function possuiSegredoAdminValido(request) {
  const segredoConfigurado = process.env.ADMIN_API_SECRET

  if (!segredoConfigurado) {
    return false
  }

  const cabecalhoAuth = request.headers.get('authorization') || ''
  const segredoRecebido = cabecalhoAuth.startsWith('Bearer ')
    ? cabecalhoAuth.slice('Bearer '.length)
    : ''

  return segredoRecebido === segredoConfigurado
}
