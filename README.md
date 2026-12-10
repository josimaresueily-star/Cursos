# FalaFácil Academy — Plataforma Web Completa (65 Aulas + Aprovação Admin)

## Arquivos incluídos neste pacote
- `index.html` — Tela de Login/Solicitação de Cadastro + Plataforma Completa (65 aulas em 6 etapas) + Modal de Administração
- `styles.css` — Visual completo da plataforma e da tela de acesso
- `guides-data.js` — Estrutura dos 3 Módulos, 10 Níveis, 65 Aulas e Apêndices A–I
- `pedagogy-engine.js` — Motor pedagógico que gera explicações gramaticais, culturais, fórmulas e alertas de pronúncia
- `app.js` — Controlador de autenticação, aprovação de alunos, áudios MP3 originais de estúdio, tutor IA e progresso
- `supabase/schema.sql` — Script SQL completo para o projeto Supabase `mrncuwphauwpwxbxxqga`

## Passo a passo para colocar no ar
1. **Configure a chave do Supabase no `app.js`:**
   - Abra o projeto `mrncuwphauwpwxbxxqga` no Supabase > **Project Settings > API Keys > Legacy anon, service_role API keys**.
   - Copie a chave **`anon` `public`** (iniciada por `eyJ...`) e cole na linha 6 do `app.js` (`SUPABASE_ANON_KEY`).
2. **Atualize o banco de dados (se necessário):**
   - No **SQL Editor** do projeto `mrncuwphauwpwxbxxqga`, execute o arquivo `supabase/schema.sql` para garantir a coluna `state_json` e as permissões.
3. **Suba os 5 arquivos principais para o GitHub (`josimaresueily-star/Cursos`):**
   - Envie `index.html`, `styles.css`, `guides-data.js`, `pedagogy-engine.js` e `app.js` para a raiz do repositório, mantendo as pastas `data/` (`level-1.json` a `level-10.json`) e `audio/` (`audio/dialogues/*.mp3`) intactas.
4. **Aguarde 30 segundos:**
   - O Cloudflare Pages publicará automaticamente em `https://cursos-1bz.pages.dev`.
