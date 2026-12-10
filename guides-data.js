// FalaFácil Academy — Metadados dos 3 Módulos, 10 Níveis, 65 Aulas e Apêndices (A–I)
window.TOTAL_SCENARIOS = 65;
window.TOTAL_LEVELS = 10;

window.LEVEL_RANGES = {
  "1": { "firstId": 1, "lastId": 8, "count": 8 },
  "2": { "firstId": 9, "lastId": 16, "count": 8 },
  "3": { "firstId": 17, "lastId": 26, "count": 10 },
  "4": { "firstId": 27, "lastId": 33, "count": 7 },
  "5": { "firstId": 34, "lastId": 42, "count": 9 },
  "6": { "firstId": 43, "lastId": 48, "count": 6 },
  "7": { "firstId": 49, "lastId": 53, "count": 5 },
  "8": { "firstId": 54, "lastId": 56, "count": 3 },
  "9": { "firstId": 57, "lastId": 61, "count": 5 },
  "10": { "firstId": 62, "lastId": 65, "count": 4 }
};

window.MODULES_META = [
  { id: 'iniciante', label: '🟢 Módulo 1: Iniciante', levels: [1, 2], desc: 'Fundamentos essenciais para viagens, aeroporto, hotel e sobrevivência' },
  { id: 'intermediario', label: '🟡 Módulo 2: Intermediário', levels: [3, 4, 5, 6], desc: 'Conversas completas, restaurantes, saúde, entrevistas, trânsito e vida no exterior' },
  { id: 'avancado', label: '🔴 Módulo 3: Avançado', levels: [7, 8, 9, 10], desc: 'Phrasal Verbs, contrações reais, negociação, contratos e fluência de nativos' }
];

window.LEVELS_META = {
  "1": "Nível 1 • Primeiros Contatos e Sobrevivência",
  "2": "Nível 2 • Viagem e Deslocamento",
  "3": "Nível 3 • Alimentação, Compras e Saúde",
  "4": "Nível 4 • Vida Social, Trabalho e Imprevistos",
  "5": "Nível 5 • Carreira, Entrevistas e Trânsito",
  "6": "Nível 6 • Vida no Exterior e Conversação Avançada",
  "7": "Nível 7 • Phrasal Verbs na Prática",
  "8": "Nível 8 • Contrações, Fala Natural e Tom",
  "9": "Nível 9 • Negociação, Imprevistos e Contratos",
  "10": "Nível 10 • Opinião, Histórias e Fluência Real"
};

window.FALSE_FRIENDS = [
  { word: "actually", warn: "Pegadinha: 'Actually' significa 'na verdade' (e não 'atualmente', que é 'currently')." },
  { word: "push", warn: "Pegadinha: 'Push' significa 'empurrar' (e não 'puxar', que é 'pull')." },
  { word: "parents", warn: "Pegadinha: 'Parents' significa 'pais' (pai e mãe), e não 'parentes' ('relatives')." },
  { word: "pretend", warn: "Pegadinha: 'Pretend' significa 'fingir' (e não 'pretender', que é 'intend')." },
  { word: "lunch", warn: "Pegadinha: 'Lunch' significa 'almoço' (e não 'lanche', que é 'snack')." },
  { word: "college", warn: "Pegadinha: 'College' significa 'faculdade' (e não 'colégio/escola', que é 'high school')." },
  { word: "library", warn: "Pegadinha: 'Library' significa 'biblioteca' (livraria é 'bookstore')." },
  { word: "attend", warn: "Pegadinha: 'Attend' significa 'participar / comparecer' (e não 'atender', que é 'answer / assist')." },
  { word: "resume", warn: "Pegadinha: 'Resume' (verbo) significa 'retomar' ('résumé' é currículo)." },
  { word: "exquisite", warn: "Pegadinha: 'Exquisite' significa 'requintado/belíssimo' (e não 'esquisito', que é 'weird')." }
];

window.PRONUNCIATION_GUIDE = [
  { word: "aisle", read: "áil", note: "corredor (o 's' é mudo)" },
  { word: "receipt", read: "rissít", note: "recibo/nota (o 'p' é mudo)" },
  { word: "cough", read: "cóf", note: "tosse ('gh' tem som de F)" },
  { word: "stomachache", read: "stâmak-êik", note: "dor de estômago" },
  { word: "headache", read: "héd-êik", note: "dor de cabeça" },
  { word: "throat", read: "thrôut", note: "garganta" },
  { word: "steak", read: "stêik", note: "bife (rima com 'cake')" },
  { word: "suit", read: "sút", note: "servir bem / terno" },
  { word: "juice", read: "djús", note: "suco" },
  { word: "would", read: "wúd", note: "o 'l' é mudo" },
  { word: "could", read: "cúd", note: "o 'l' é mudo" },
  { word: "should", read: "shúd", note: "o 'l' é mudo" },
  { word: "through", read: "thrú", note: "através / por dentro" },
  { word: "thought", read: "thót", note: "pensou / pensamento" },
  { word: "colleague", read: "cólig", note: "colega de trabalho" },
  { word: "schedule", read: "ské-djul", note: "horário / agenda" },
  { word: "muscle", read: "mâssôl", note: "músculo (o 'c' é mudo)" },
  { word: "breakfast", read: "brék-fast", note: "café da manhã" },
  { word: "luggage", read: "lâ-guidj", note: "bagagem (incontável)" },
  { word: "queue", read: "kiú", note: "fila (inglês britânico)" },
  { word: "island", read: "ái-land", note: "ilha (o 's' é mudo)" },
  { word: "clothes", read: "clôudz", note: "roupas (uma sílaba só)" },
  { word: "comfortable", read: "câmf-tâbôl", note: "confortável" },
  { word: "foreign", read: "fó-ren", note: "estrangeiro (o 'g' é mudo)" },
  { word: "answer", read: "én-ser", note: "responder (o 'w' é mudo)" },
  { word: "hour", read: "áuer", note: "hora (o 'h' é mudo)" },
  { word: "honest", read: "ó-nest", note: "honesto (o 'h' é mudo)" },
  { word: "strengths", read: "strêngths", note: "pontos fortes" },
  { word: "weaknesses", read: "uík-nesses", note: "pontos fracos" },
  { word: "mortgage", read: "mór-guidj", note: "hipoteca (o 't' é mudo)" },
  { word: "gonna", read: "gâ-na", note: "going to (fala informal)" },
  { word: "wanna", read: "uó-na", note: "want to / want a (fala informal)" },
  { word: "gotta", read: "gó-ra / gó-ta", note: "(have) got to" },
  { word: "kinda", read: "káin-da", note: "kind of (meio que)" },
  { word: "sorta", read: "sór-ta", note: "sort of (tipo / meio)" },
  { word: "should've", read: "shú-dâv", note: "should have (soa quase 'shoulda')" },
  { word: "could've", read: "cú-dâv", note: "could have (soa quase 'coulda')" },
  { word: "would've", read: "wú-dâv", note: "would have (soa quase 'woulda')" },
  { word: "might've", read: "mái-tâv", note: "might have (talvez tenha)" }
];

window.GUIDES_META = [
  {
    id: "guide-a",
    code: "Apêndice A",
    icon: "⚠️",
    title: "Falsos Cognatos (Pegadinhas)",
    subtitle: "10 palavras que parecem português mas significam outra coisa",
    intro: "Evite as confusões mais clássicas de quem fala português ao conversar em inglês.",
    sections: [
      {
        title: "Pegadinhas Clássicas (clique para ouvir)",
        headers: ["Palavra (EN)", "Significado Real"],
        speakCol: 0,
        rows: [
          ["actually", "Na verdade (e não 'atualmente', que é 'currently')"],
          ["push", "Empurrar (e não 'puxar', que é 'pull')"],
          ["parents", "Pais — pai e mãe (e não 'parentes', que é 'relatives')"],
          ["pretend", "Fingir (e não 'pretender', que é 'intend')"],
          ["lunch", "Almoço (e não 'lanche', que é 'snack')"],
          ["college", "Faculdade (e não 'colégio/escola', que é 'high school')"],
          ["library", "Biblioteca (livraria é 'bookstore')"],
          ["attend", "Participar / comparecer (e não 'atender', que é 'answer / assist')"],
          ["resume", "Retomar [verbo] / résumé = currículo (e não 'resumir', que é 'summarize')"],
          ["exquisite", "Requintado / belíssimo (e não 'esquisito', que é 'weird / strange')"]
        ]
      }
    ]
  },
  {
    id: "guide-b",
    code: "Apêndice B",
    icon: "🗣️",
    title: "Guia de Pronúncia (39 Palavras)",
    subtitle: "Palavras com letras mudas, sons difíceis e contrações naturais",
    intro: "Treine as palavras que mais causam tropeços na pronúncia do dia a dia e em viagens.",
    sections: [
      {
        title: "Pronúncia Figurada (clique para ouvir)",
        headers: ["Palavra", "Como Soa", "Tradução / Obs."],
        speakCol: 0,
        rows: window.PRONUNCIATION_GUIDE.map(p => [p.word, p.read, p.note])
      }
    ]
  },
  {
    id: "guide-c",
    code: "Apêndice C",
    icon: "🔤",
    title: "Alfabeto e Como Soletrar",
    subtitle: "Pronúncia das 26 letras + regras para soletrar nomes e e-mails",
    intro: "Dominar a pronúncia das letras é essencial para soletrar seu nome, sobrenome, código de reserva e e-mail em aeroportos, hotéis e ligações ('How do you spell that?').",
    sections: [
      {
        title: "As 26 Letras do Alfabeto",
        headers: ["Letra", "Pronúncia", "Exemplo"],
        speakCol: 0,
        rows: [
          ["A", "êi", "Apple (maçã)"], ["B", "bí", "Book (livro)"], ["C", "cí", "Coffee (café)"],
          ["D", "dí", "Door (porta)"], ["E", "í", "Email (e-mail)"], ["F", "éf", "Flight (voo)"],
          ["G", "djí", "Gate (portão)"], ["H", "êitch", "Hotel (hotel)"], ["I", "ái", "Ice (gelo)"],
          ["J", "djêi", "Juice (suco)"], ["K", "kêi", "Key (chave)"], ["L", "él", "Luggage (bagagem)"],
          ["M", "ém", "Map (mapa)"], ["N", "én", "Name (nome)"], ["O", "ôu", "Open (aberto)"],
          ["P", "pí", "Passport (passaporte)"], ["Q", "kiú", "Question (pergunta)"], ["R", "ár", "Room (quarto)"],
          ["S", "éss", "Subway (metrô)"], ["T", "tí", "Ticket (ingresso)"], ["U", "iú", "Umbrella (guarda-chuva)"],
          ["V", "ví", "Vacation (férias)"], ["W", "dâbliu", "Water (água)"], ["X", "éks", "Exit (saída)"],
          ["Y", "uái", "Yellow (amarelo)"], ["Z", "zí (EUA) / zéd (UK)", "Zero (zero)"]
        ]
      }
    ],
    tips: {
      title: "Dicas de Ouro para Soletrar sem Travar",
      bullets: [
        "Vogais críticas: A = êi | E = í | I = ái (em português trocamos E por I!).",
        "Ao soletrar e-mails: @ = at | . = dot | _ = underscore | - = dash / hyphen.",
        "Letras repetidas: diga 'double' (ex.: Silva com dois L -> 'double L')."
      ]
    }
  },
  {
    id: "guide-d",
    code: "Apêndice D",
    icon: "🔢",
    title: "Números e Pegadinha -TEEN vs -TY",
    subtitle: "Preços, horários, portões e sílaba tônica",
    intro: "A diferença entre 13 (thirTEEN) e 30 (THIRty) está na sílaba forte e no som final.",
    sections: [
      {
        title: "Números Essenciais",
        headers: ["Número", "Inglês", "Pronúncia / Dica"],
        speakCol: 1,
        rows: [
          ["1–12", "one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve", "Base única"],
          ["13 vs 30", "thirteen vs thirty", "thir-TEEN (final longo) vs THIR-ty (início forte)"],
          ["14 vs 40", "fourteen vs forty", "Atenção: 'forty' NÃO tem a letra U!"],
          ["15 vs 50", "fifteen vs fifty", "fif-TEEN vs FIF-ty"],
          ["100", "one hundred", "uân hân-dred"],
          ["1,000", "one thousand", "uân tháu-zand"]
        ]
      }
    ]
  },
  {
    id: "guide-e",
    code: "Apêndice E",
    icon: "📅",
    title: "Horas, Dias, Meses e Preposições",
    subtitle: "Regra de ouro IN / ON / AT e formato de datas EUA vs BR",
    intro: "Domine as preposições de tempo sem decorar listas infinitas.",
    sections: [
      {
        title: "Regra de Ouro: IN • ON • AT",
        headers: ["Preposição", "Quando Usar", "Exemplos Reais"],
        speakCol: 2,
        rows: [
          ["AT", "Horas exatas e momentos pontuais", "at 8 PM • at noon • at midnight"],
          ["ON", "Dias da semana e datas específicas", "on Monday • on Friday • on May 5th"],
          ["IN", "Meses, anos, estações e períodos do dia", "in July • in 2026 • in the morning"]
        ]
      },
      {
        title: "Como Dizer as Horas",
        headers: ["Relógio", "Como Falar", "Equivalente"],
        speakCol: 1,
        rows: [
          ["8:00", "Eight o'clock", "Oito horas em ponto"],
          ["8:15", "Eight fifteen / A quarter past eight", "Oito e quinze"],
          ["8:30", "Eight thirty / Half past eight", "Oito e meia"],
          ["8:45", "Eight forty-five / A quarter to nine", "Quinze para as nove"]
        ]
      }
    ]
  },
  {
    id: "guide-f",
    code: "Apêndice F",
    icon: "❓",
    title: "Wh- Questions e Conectores",
    subtitle: "As 11 perguntas essenciais e 8 conectores de fluidez",
    intro: "As palavras-chave para fazer qualquer pergunta na hora certa e ligar suas ideias.",
    sections: [
      {
        title: "As 11 Perguntas Essenciais",
        headers: ["Palavra", "Significado", "Exemplo Prático"],
        speakCol: 2,
        rows: [
          ["What", "O quê / Qual", "What's your name? / What time is it?"],
          ["Where", "Onde", "Where is the nearest subway?"],
          ["When", "Quando", "When does the flight take off?"],
          ["Who", "Quem", "Who am I speaking to?"],
          ["Why", "Por quê", "Why are you visiting the US?"],
          ["Which", "Qual (entre opções)", "Which subway line should I take?"],
          ["How", "Como", "How do I get to Times Square?"],
          ["How much", "Quanto (preço / incontável)", "How much is this T-shirt?"],
          ["How many", "Quantos(as) (contável)", "How many tickets do you need?"],
          ["How long", "Quanto tempo", "How long are you staying here?"],
          ["How often", "Com que frequência", "How often should I take this pill?"]
        ]
      }
    ]
  },
  {
    id: "guide-g",
    code: "Apêndice G",
    icon: "🇺🇸",
    title: "Inglês Americano vs. Britânico",
    subtitle: "Pares essenciais de viagem + ortografia",
    intro: "Muitas palavras do dia a dia mudam entre os EUA e o Reino Unido.",
    sections: [
      {
        title: "Vocabulário US vs. UK",
        headers: ["Português", "🇺🇸 Americano (US)", "🇬🇧 Britânico (UK)"],
        speakCol: 1,
        rows: [
          ["Metrô", "Subway", "Tube / Underground"],
          ["Conta (restaurante)", "Check", "Bill"],
          ["Banheiro público", "Restroom", "Toilet / Loo"],
          ["Fila", "Line", "Queue"],
          ["Porta-malas", "Trunk", "Boot"],
          ["Posto de gasolina", "Gas station", "Petrol station"],
          ["Elevador", "Elevator", "Lift"],
          ["Apartamento", "Apartment", "Flat"],
          ["Farmácia", "Pharmacy / Drugstore", "Chemist"],
          ["Batata frita", "French fries", "Chips"],
          ["Para viagem", "To go", "Takeaway"],
          ["Férias", "Vacation", "Holiday"],
          ["Calçada", "Sidewalk", "Pavement"],
          ["1º andar (térreo)", "First floor", "Ground floor"]
        ]
      }
    ]
  },
  {
    id: "guide-h",
    code: "Apêndice H",
    icon: "⚡",
    title: "Os 30 Verbos Irregulares Mais Usados",
    subtitle: "Presente, Passado e frase real de exemplo",
    intro: "Domine os verbos irregulares mais frequentes da língua inglesa em contexto.",
    sections: [
      {
        title: "Verbos Irregulares em Ação",
        headers: ["Presente", "Passado", "Tradução", "Exemplo no Passado"],
        speakCol: 3,
        rows: [
          ["be", "was / were", "ser / estar", "I was at the hotel."],
          ["have", "had", "ter", "We had a great trip."],
          ["do", "did", "fazer", "Did you find everything?"],
          ["say", "said", "dizer", "She said it's on aisle six."],
          ["go", "went", "ir", "We went to the museum."],
          ["get", "got", "pegar / conseguir", "I got a window seat."],
          ["make", "made", "fazer / criar", "I made a reservation."],
          ["know", "knew", "saber / conhecer", "I knew the answer."],
          ["think", "thought", "pensar / achar", "I thought it was free."],
          ["take", "took", "pegar / levar", "We took the red line."],
          ["see", "saw", "ver", "I saw your message."],
          ["come", "came", "vir", "Something came up at work."],
          ["find", "found", "encontrar", "I found my car keys!"],
          ["give", "gave", "dar", "He gave me a warning."],
          ["tell", "told", "contar / avisar", "You could've told me!"],
          ["feel", "felt", "sentir", "I felt dizzy this morning."],
          ["leave", "left", "sair / deixar", "I left my charger there."],
          ["keep", "kept", "manter / guardar", "We kept in touch."],
          ["run", "ran", "correr / acabar", "We ran out of coffee."],
          ["bring", "brought", "trazer", "He brought extra napkins."],
          ["write", "wrote", "escrever", "She wrote down the address."],
          ["lose", "lost", "perder", "I lost my connection."],
          ["pay", "paid", "pagar", "I paid in cash."],
          ["meet", "met", "conhecer / encontrar", "We met at the conference."],
          ["send", "sent", "enviar", "I sent the report today."],
          ["buy", "bought", "comprar", "I bought this jacket yesterday."],
          ["speak", "spoke", "falar", "I spoke to the manager."],
          ["eat", "ate", "comer", "We ate delicious pasta."],
          ["drink", "drank", "beber", "I drank an iced coffee."]
        ]
      }
    ]
  },
  {
    id: "guide-i",
    code: "Apêndice I",
    icon: "💵",
    title: "Preços, Gorjetas e Medidas",
    subtitle: "Dólar, tipping nos EUA/Canadá e conversões (°F↔°C, milhas, roupas)",
    intro: "Guia prático para pagar contas, calcular gorjetas e entender medidas internacionais.",
    sections: [
      {
        title: "Como Falar Preços e Gorjetas",
        headers: ["Situação", "Padrão / Expressão", "Dica Prática"],
        speakCol: 1,
        rows: [
          ["$12.50", "Twelve fifty", "Nativos encurtam dólares e centavos sem dizer 'dollars'."],
          ["Imposto no caixa", "Plus tax", "Nos EUA, o imposto estadual é somado apenas no caixa."],
          ["Restaurante com garçom", "15% a 20% tip", "Confira se 'gratuity' já está incluído na conta."],
          ["Táxi / Uber", "10% a 15% tip", "Em dinheiro, diga 'Keep the change' (fique com o troco)."]
        ]
      },
      {
        title: "Conversões Rápidas de Viagem",
        headers: ["Temperatura", "Distância / Peso", "Roupas (BR→US)"],
        rows: [
          ["32°F = 0°C (congelando)", "1 milha (mile) ≈ 1,6 km", "PP = XS • P = S"],
          ["68°F = 20°C (agradável)", "1 pé (foot) ≈ 30 cm", "M = M • G = L"],
          ["86°F = 30°C (calor)", "1 libra (lb) ≈ 0,45 kg", "GG = XL"],
          ["100°F = 37,8°C (febre!)", "1 galão (gal) ≈ 3,8 litros", "Calçado: BR 40 ≈ US 8.5 (M) / 10 (F)"]
        ]
      }
    ]
  }
];
