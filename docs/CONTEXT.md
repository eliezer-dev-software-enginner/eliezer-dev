# Contexto do Projeto — eliezer-dev

## Objetivo

Aplicação Next.js única que reúne o portfólio (`/`), o blog (`/blog`), o site do Plics SW (`/solucoes/plics-sw`), o impulsionamento de Instagram (`/solucoes/impulsionar-instagram`), a ferramenta Protheus Mega Brain (`/solucoes/protheus-mega-brain`) e a página de anúncios (`/anuncios`). Histórico das migrações está em `docs/UNIFICACAO.md`, `docs/plics-sw-history/` e `docs/protheus-mega-brain/`.

## Estado atual

- Next.js 16.5.3 com Turbopack, React 19.2.3, TypeScript e CSS Modules/Tailwind.
- Blog: Firebase client (`lib/blog/firebase.js`) para autenticação Google e escrita; Firebase server (`lib/blog/firebase-server.js`) para leitura em Server Components e rotas de API. O projeto configurado no ambiente local é `app-testes-59cfd` (`NEXT_PUBLIC_FIREBASE_PROJECT_ID` em `.env.local`, não versionado).
- Posts são lidos com ISR de 3600 s e ordenados por `createdAt`; criação, edição e exclusão exigem login Google, garantem slug único e invalidam o cache via `/blog/api/revalidate`.
- Na página de leitura, usuários autenticados veem `PostActions` (Editar/Excluir). "Editar" abre `/blog/create?id=<docId>&mode=edit` em nova aba com o botão "Salvar alterações"; "Excluir" pede `window.confirm` antes de apagar o documento.

## Documentação de código

Seguindo a skill `criterioso`, funções, componentes e handlers recebem JSDoc em português com finalidade, `@param`, `@returns` e efeitos colaterais ou restrições relevantes. Comentários de linha ficam reservados para decisões, cálculos e condições cuja intenção não é óbvia; atribuições e fluxos triviais não são comentados.

Primeiro lote documentado: `lib/blog/*` e `app/blog/*`. As demais áreas estão listadas em `docs/TODO.md`.

## Validação do lote atual

- `npm run build` concluído com sucesso (16 rotas).
- Rotas do blog e do site retornaram `200` em `next dev`.
