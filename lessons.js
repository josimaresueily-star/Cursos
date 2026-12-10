// Banco de Módulos e Frases do FalaFácil Pro
// Dica: Você pode importar suas 576 frases aqui.
// O campo 'audio' aceita o caminho dos arquivos MP3 das vozes do app (ex: 'audio/001.mp3').
// Se 'audio' estiver vazio ou o arquivo não existir, o sistema usa automaticamente a voz neural do navegador!

window.COURSE_MODULES = [
  {
    id: 'mod-1',
    level: 'Módulo 1 • Fundamentos & Sobrevivência',
    title: 'Conexões e Apresentações Naturais',
    description: 'Domine cumprimentos reais, preposições essenciais e respostas rápidas sem traduzir palavra por palavra.',
    steps: [
      {
        id: '001',
        audio: 'audio/001.mp3',
        en: "I've been looking forward to meeting you.",
        pt: "Eu estava ansioso(a) para conhecer você.",
        grammarNote: "💡 <b>Dica Pro:</b> Após <i>'look forward to'</i>, o verbo sempre ganha <b>-ing</b> (meeting), pois aqui o 'to' funciona como preposição, não infinitivo.",
        prompt: "Escreva em inglês: 'Eu estava ansioso para conhecer você.'"
      },
      {
        id: '002',
        audio: 'audio/002.mp3',
        en: "Could you point me in the right direction?",
        pt: "Você poderia me indicar a direção certa?",
        grammarNote: "💡 <b>Vocabulário Nativo:</b> Em vez de pedir apenas 'help me', nativos usam <i>'point me in the right direction'</i> em aeroportos, hotéis e reuniões.",
        prompt: "Escreva em inglês: 'Você poderia me indicar a direção certa?'"
      },
      {
        id: '003',
        audio: 'audio/003.mp3',
        en: "I'm staying at a hotel near the downtown area.",
        pt: "Estou hospedado em um hotel perto do centro.",
        grammarNote: "💡 <b>Preposição de Lugar:</b> Use <b>at</b> para pontos específicos ou estabelecimentos temporários (<i>at a hotel</i>) e <b>in</b> para cidades e países.",
        prompt: "Escreva em inglês: 'Estou hospedado em um hotel perto do centro.'"
      }
    ]
  },
  {
    id: 'mod-2',
    level: 'Módulo 2 • Conversação & Trabalho',
    title: 'Reuniões, Prazos e Negociações',
    description: 'Estruturas profissionais para reuniões internacionais, alinhamento de expectativas e e-mails.',
    steps: [
      {
        id: '004',
        audio: 'audio/004.mp3',
        en: "Let's touch base again on Friday afternoon.",
        pt: "Vamos voltar a nos falar na sexta-feira à tarde.",
        grammarNote: "💡 <b>Inglês Corporativo:</b> <i>'Touch base'</i> significa fazer um contato rápido para atualizar o andamento de algo. Use <b>on</b> antes de dias da semana (<i>on Friday</i>).",
        prompt: "Escreva em inglês: 'Vamos voltar a nos falar na sexta-feira à tarde.'"
      },
      {
        id: '005',
        audio: 'audio/005.mp3',
        en: "That makes complete sense from my perspective.",
        pt: "Isso faz total sentido do meu ponto de vista.",
        grammarNote: "💡 <b>Fluência:</b> Em inglês algo 'faz' sentido (<i>makes sense</i>), nunca 'has sense'.",
        prompt: "Escreva em inglês: 'Isso faz total sentido do meu ponto de vista.'"
      }
    ]
  }
];
