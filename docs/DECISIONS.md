# Decisões Arquiteturais — eliezer-dev

## 2026-12-30 — Edição e exclusão de posts

**Decisão:** reutilizar `/blog/create` para edição via `?id=<docId>&mode=edit`, com `PostActions` na página do post para abrir o formulário em nova aba (`noopener,noreferrer`) e excluir somente após `window.confirm`.

**Motivo:** o pedido exige passar `id` e modo de edição na URL e um botão de salvar alterações na nova aba, sem criar uma rota duplicada de formulário. No modo de edição o slug armazenado é preservado ao alterar apenas o título (evitando quebrar links já publicados), e a unicidade de slug ignora o documento atual. Na criação, o fluxo de abertura em nova aba antes dos `await` permanece intacto.

**Cache:** `/blog/api/revalidate` passou a aceitar `{ slugs?: string[] }` e a chamar `revalidatePath('/blog')` e `revalidatePath('/blog/post/<slug>')` além das tags existentes, para que edição e exclusão apareçam sem aguardar os 3600 s de ISR. A exclusão usa `router.replace('/blog')` para que Voltar não reabra o post removido.

**Validação:** `npx tsc --noEmit`, `npm run build` e `eslint` nos arquivos alterados; verificação manual do fluxo com sessão Google ainda pendente.

---

## 2026-12-30 — Atualização do Next.js para 16.5.3

**Decisão:** atualizar `next` e `eslint-config-next` de 16.1.6 para 16.5.3.

**Motivo:** o Google Fonts pode responder `css2` com URLs sem extensão (`/l/font?kit=...&skey=...&v=...`). No Next 16.1.6, o Turbopack interpretava o `&` embutido nessa URL como separador de múltiplas queries e falhava com `next/font/google queries have exactly one entry`, seguido de `Module not found: Can't resolve '@vercel/turbopack-next/internal/font/google/font'`. O cache de `.next/dev` mantinha o CSS com a URL ruim e reproduzia o erro a cada `next dev`. A correção upstream (vercel/next.js#100158) percent-codifica as opções e usa o `format('woff2')` do CSS quando a URL não tem extensão.

**Validação:** erro reproduzido antes da atualização; após atualizar e limpar `.next`, build e dev passaram, inclusive com resposta mockada no formato `/l/font?kit=...`.

---

## 2026-12-30 — Post publicado abre em nova aba

**Decisão:** ao publicar em `/blog/create`, abrir `/blog/post/<slug>` em uma nova aba e manter o redirecionamento da aba original para `/blog`.

**Motivo:** o usuário quer visualizar o post recém-criado sem sair do fluxo do blog. `window.open('', '_blank')` é chamado no início do handler de submit, dentro da ativação do clique, antes dos `await` do Firestore: abri-lo depois da espera faria navegadores bloquearem a janela como pop-up. A aba recebe `opener = null`, é direcionada ao post após a gravação e fechada se a publicação falhar; se o navegador impedir a abertura antecipada, há fallback com `noopener,noreferrer`.

---

## 2026-12-30 — Padrão de documentação do código

**Decisão:** adotar JSDoc em português para funções, componentes e handlers, documentando finalidade, parâmetros, retorno e efeitos colaterais/restrições (inclusive funções internas não exportadas), e manter `docs/CONTEXT.md`, `docs/DECISIONS.md` e `docs/TODO.md` como registro contínuo do projeto.

**Motivo:** alinhar este projeto ao critério já aplicado nos projetos Java Megalodonte, usando o formato próprio de JavaScript/TypeScript e preservando o padrão já presente em `PostCard.jsx` e `ArticleViewer.jsx`. A documentação é iniciada pelo módulo do blog, que foi o último a sofrer alterações funcionais.
