# FalaFácil Pro — Plataforma Web (v1)

## Estrutura do Pacote
- `index.html`: Tela de login exclusivo + interface tela cheia responsiva.
- `styles.css`: Layout de 3 colunas no desktop e barra inferior + chat modal no celular.
- `app.js`: Autenticação Supabase, sincronização na nuvem, reprodutor de vozes híbrido e chat.
- `data/lessons.js`: Base de módulos e frases com notas gramaticais.
- `audio/`: Pasta para inserir os arquivos `.mp3` das vozes originais do app.
- `supabase/schema.sql`: Tabela e políticas de segurança (RLS) do progresso do aluno.
- `supabase/functions/tutor-chat/index.ts`: Backend seguro do Chat Tira-Dúvidas com IA.
