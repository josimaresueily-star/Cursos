🎓 FalaFácil Academy — Plataforma Web Pro de Inglês na Prática

Plataforma web interativa de ensino de inglês estruturada em situações reais do dia a dia, viagens, trabalho e conversação avançada. Desenvolvida com HTML5, CSS3 e JavaScript Vanilla (ES6+), integrada ao Supabase para autenticação, controle de matrículas e sincronização de progresso em nuvem.

✨ Principais Recursos

Grade Curricular Completa: 3 Módulos (Iniciante, Intermediário e Avançado), 10 Níveis e 65 Cenários/Aulas práticas.

Metodologia em 7 Etapas por Aula:

Flashcards Interativos: Cartões frente e verso com pronúncia em áudio, dicas de contexto e marcação de revisão.

Descubra & Gramática: Objetivos da lição, etiqueta cultural, vocabulário-chave e estruturas práticas.

Repita (3 Ritmos): Treino guiado em ritmo lento (0.75x), natural (1.0x) e fala ativa com reconhecimento de voz.

Palavras Parecidas: Exercícios de contraste fonético e ortográfico para evitar pegadinhas clássicas.

Cena & Diálogo em Estúdio: Ilustrações exclusivas (scene-01.webp a scene-56.webp), desafio visual de balões, áudios nativos de estúdio e modo Roleplay.

Escreva & Monte: Prática escrita de lacunas e oficina de montagem de frases em blocos.

Prova Final (Nota de Corte ≥ 80%): Avaliação sem tradutor (lacunas, blocos e compreensão auditiva) que desbloqueia automaticamente a próxima fase.

Motor Híbrido de Áudio: Reproduz gravações de estúdio (audio/dialogues/*.mp3) com suporte a voz feminina e masculina, alternando automaticamente para síntese de voz (TTS US/UK) quando necessário.

Biblioteca & Apêndices (A–I): Consulta rápida de falsos cognatos, guia de pronúncia, alfabeto, números, horas, preposições (in/on/at), Wh- questions, inglês US vs. UK, verbos irregulares e medidas.

Caderno de Revisão & Tutor IA: Salvamento de expressões favoritas e assistente contextual integrado em cada aula.

Painel Administrativo: Controle de aprovação de novos cadastros, bloqueio de acesso e matrícula direta de alunos.

🗂️ Estrutura de Arquivos do Projeto

falafacil-academy/
├── index.html               # Estrutura principal (Portal de Login + Ambiente de Estudo + Modais)
├── styles.css               # Identidade visual, responsividade e componentes de interface
├── app.js                   # Controlador principal (Supabase, progresso, áudio, etapas e provas)
├── flashcards-engine.js     # Motor de flashcards frente/verso e dicionário contextual
├── pedagogy-engine.js       # Motor de explicações gramaticais, culturais e fonéticas
├── guides-data.js           # Metadados dos módulos, níveis e Apêndices (A–I)
├── README.md                # Documentação do projeto
├── data/                    # Conteúdo das 65 aulas dividido por nível
│   ├── level-1.json
│   ├── ...
│   └── level-10.json
├── assets/                  # Ilustrações das cenas das aulas
│   ├── scene-01.webp
│   ├── ...
│   └── scene-56.webp
└── audio/
    └── dialogues/           # Áudios de estúdio dos diálogos (NPC e Aluno F/M)


🚀 Como Implantar e Executar

1. Publicação no GitHub + Cloudflare Pages (Produção)

Envie todos os arquivos da raiz (index.html, styles.css, app.js, flashcards-engine.js, pedagogy-engine.js, guides-data.js e README.md) juntamente com as pastas data/, assets/ e audio/ para o repositório no GitHub.

Conecte o repositório ao Cloudflare Pages (sem necessidade de comando de build, diretório de saída /).

Sempre que fizer alterações nos arquivos, faça o commit na branch principal e aguarde o deploy automático.

2. Execução Local (Testes)

Como a plataforma carrega os arquivos JSON via fetch('./data/level-X.json'), abra o projeto através de um servidor HTTP local (não diretamente via file://):

# Usando Python 3
python -m http.server 8080

# Ou usando Node.js (npx)
npx serve .


Acesse http://localhost:8080 no navegador (recomendado Google Chrome ou Microsoft Edge para suporte completo ao reconhecimento de voz na Etapa 3).

🔐 Autenticação e Banco de Dados (Supabase)

A plataforma utiliza o Supabase para gerenciar usuários e progresso:

Tabela profiles: Controla id, email, full_name, role (admin ou student) e approved (true/false).

Tabela user_progress: Armazena xp, streak, completed_lessons e o estado detalhado (state_json) sincronizado com o localStorage.

Acesso Administrativo: Usuários com role = 'admin' têm acesso irrestrito a todas as 65 aulas e ao botão 🛡️ Painel Admin no topo da tela.
