# Plataforma de cursos (FalaFácil Academy) — pacote de correções
Preparado em 2026-12-13, sem publicar nada. Substitua os arquivos no repositório `Cursos` pelos deste pacote, mantendo as pastas.

## O que muda
1. **`app.js`** — o tutor de IA passa a enviar `{ question, context }`, que é o formato que a Edge Function espera. Antes enviava `{ message, ... }`, a pergunta chegava vazia ao Gemini e o aluno só via a resposta de reserva. **Só publicar este arquivo já faz o tutor responder de verdade**, mesmo sem mexer no Supabase.
2. **`data/level-1.json` … `level-10.json`** — as mesmas correções de tradução do app FalaFácil (598 ocorrências; os arquivos da plataforma eram idênticos aos do app antes da revisão). Ex.: "Pode me ver um café" → "Pode me trazer um café".
3. **`supabase/functions/tutor-chat/index.ts`** — versão reforçada da função: aceita os dois formatos de campos, exige aluno logado e aprovado (ou admin), limite de 30 perguntas/aluno/dia, pergunta de até 1.000 caracteres e resposta limitada a HTML simples. Sem isto, quem descobrir o endereço da função pode gastar a sua cota do Gemini.

## Como publicar
1. No GitHub do repositório `Cursos`, substitua `app.js` e os 10 arquivos em `data/` (arrastar e soltar na pasta certa, ou commit pelo Git, como fez no ChordVault). O Cloudflare Pages publica sozinho.
2. No painel do Supabase do projeto da plataforma: **Edge Functions → tutor-chat**, cole o conteúdo novo de `index.ts` e faça deploy. A chave `GEMINI_API_KEY` continua nos Secrets, não muda.
3. Teste logado como aluno/admin: abra uma aula, toque em "Tutor IA" e pergunte algo da aula. A resposta deve vir do Gemini (não o texto de reserva com "Estrutura-chave").

## Testes feitos aqui
- `node --check app.js` OK; os 10 JSONs válidos; nenhum "pode/poderia me ver" restante nos dados.
- Não foi possível testar a Edge Function publicada nem o Gemini daqui — o teste final é o passo 3 acima, depois do deploy.
