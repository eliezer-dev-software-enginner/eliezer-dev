# TODO — eliezer-dev

## Documentação de código (skill criterioso)

- [x] `lib/blog/*` e `app/blog/*` — JSDoc de funções, componentes e handlers
- [ ] `app/layout.tsx`, `app/page.tsx`, `app/anuncios/page.tsx`, `app/components/*`, `app/sitemap.ts`, `app/robots.ts`
- [ ] `app/solucoes/plics-sw/*` (páginas, componentes, `lib/*` e `api/webhook/route.ts`)
- [ ] `app/solucoes/impulsionar-instagram/*`
- [ ] `app/solucoes/protheus-mega-brain/page.tsx`

## Correções identificadas durante a documentação

- `getPosts()` em `app/blog/page.jsx` ainda usa ISR por tempo (3600 s) sem `unstable_cache` com a tag `posts`; `/blog/api/revalidate` já resolve isso com `revalidatePath('/blog')`, mas a tag `posts` continua sem consumidor de cache.
- `npm run lint` reporta erros e avisos pré-existentes em outras áreas (entre eles `react-hooks/set-state-in-effect` em `app/blog/login/page.jsx` e `no-explicit-any` em `app/solucoes/plics-sw/lib/*`). O erro de `set-state-in-effect` de `app/blog/create/page.jsx` foi eliminado ao mover a geração de slug para o handler de digitação.

## Validação pendente

- Testar no navegador, com sessão Google autenticada, a publicação (abertura em nova aba sob bloqueadores de pop-up), a edição (`?id=...&mode=edit` + "Salvar alterações") e a exclusão com confirmação/cancelamento (até agora validados build, dev e o código do fluxo).
