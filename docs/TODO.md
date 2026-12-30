# TODO — eliezer-dev

## Documentação de código (skill criterioso)

- [x] `lib/blog/*` e `app/blog/*` — JSDoc de funções, componentes e handlers
- [ ] `app/layout.tsx`, `app/page.tsx`, `app/anuncios/page.tsx`, `app/components/*`, `app/sitemap.ts`, `app/robots.ts`
- [ ] `app/solucoes/plics-sw/*` (páginas, componentes, `lib/*` e `api/webhook/route.ts`)
- [ ] `app/solucoes/impulsionar-instagram/*`
- [ ] `app/solucoes/protheus-mega-brain/page.tsx`

## Correções identificadas durante a documentação

- `app/blog/api/revalidate/route.js` invalida as tags `posts` e `/`, mas `getPosts()` em `app/blog/page.jsx` usa ISR por tempo (3600 s) sem `unstable_cache` com a tag `posts`. Hoje a listagem da home do blog não é atualizada de imediato após publicar; avaliar ligar a leitura à tag ou invalidar `/blog` com `revalidatePath`.
- `npm run lint` reporta 23 erros e 8 avisos pré-existentes (entre eles `react-hooks/set-state-in-effect` em `app/blog/create/page.jsx` e `app/blog/login/page.jsx`, e `no-explicit-any` em `app/solucoes/plics-sw/lib/*`). Nenhum foi introduzido pelo lote de documentação.

## Validação pendente

- Testar a publicação real com sessão Google autenticada no navegador para confirmar a abertura em nova aba sob bloqueadores de pop-up (até agora validados build, dev e o código do fluxo).
