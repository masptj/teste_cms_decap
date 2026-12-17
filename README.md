# Suzaku Pinheiros — Astro + Decap CMS + Cloudflare Workers

Site editorial para restaurante japonês inspirado em `https://suzakupinheiros.com.br/`, construído com **Astro**, editável via **Decap CMS** (`/admin/`) e pronto para hospedagem na **Cloudflare Workers**.

## Estrutura Principal

- `src/pages/index.astro` — Página inicial completa (Hero, Sobre, Experiência & Horários, Instagram/Galeria, Localização & Formulário de Reservas via WhatsApp, Delivery e Footer).
- `src/data/site/*.json` — Todo o conteúdo textual e de imagens do site, editável pelo Decap CMS.
- `public/admin/index.html` & `public/admin/config.yml` — Painel do Decap CMS em português (`/admin/`).
- `src/pages/api/auth.ts` & `src/pages/api/callback.ts` — Proxy OAuth do GitHub rodando no Cloudflare Worker para autenticação do Decap CMS em produção.
- `wrangler.jsonc` — Configuração da Cloudflare Workers com Static Assets e observabilidade habilitada.

## Como rodar e editar localmente

1. Instale as dependências (caso ainda não tenha feito):
   ```bash
   npm install
   ```
2. Em um terminal, inicie o servidor local do Decap CMS (para salvar alterações direto nos arquivos locais):
   ```bash
   npm run cms
   ```
3. Em outro terminal, inicie o servidor do Astro:
   ```bash
   npm run dev
   ```
4. Acesse:
   - Site: `http://localhost:4321/`
   - Painel CMS: `http://localhost:4321/admin/`

## Como hospedar na Cloudflare Workers

1. Suba este projeto para um repositório no **GitHub**.
2. Edite `public/admin/config.yml` e altere `repo: seu-usuario/suzaku-pinheiros-cms` para o seu repositório real (ex: `sua-org/seu-repo`).
3. Faça o deploy na Cloudflare:
   ```bash
   npm run deploy
   ```
   Ou conecte o repositório diretamente no painel da **Cloudflare Workers** (comando de build: `npm run build`, diretório de saída: `dist`).

### Ativando o Login do Decap CMS em Produção (GitHub OAuth)

1. No GitHub, acesse **Settings → Developer settings → OAuth Apps → New OAuth App**:
   - **Homepage URL:** `https://seu-projeto.workers.dev` (ou seu domínio próprio)
   - **Authorization callback URL:** `https://seu-projeto.workers.dev/api/callback`
2. Configure as credenciais como segredos no Cloudflare Worker:
   ```bash
   npx wrangler secret put GITHUB_CLIENT_ID
   npx wrangler secret put GITHUB_CLIENT_SECRET
   ```
3. Acesse `https://seu-projeto.workers.dev/admin/` e faça login com sua conta do GitHub para editar textos, horários, links e fotos diretamente pelo navegador.
