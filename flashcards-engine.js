// FalaFácil Academy — Motor de Flashcards da Cena (Pré-aquecimento de Vocabulário)
window.FlashcardsEngine = (function () {
  // Dicionário contextual abrangente para traduzir palavras das 65 cenas
  const PT_DICTIONARY = {
    // Pronomes, contrações e perguntas
    "i": "eu",
    "i'm": "eu sou / eu estou",
    "i'd": "eu gostaria / eu teria",
    "i'll": "eu vou / eu irei",
    "i've": "eu tenho / eu já...",
    "you": "você / vocês",
    "you're": "você é / você está",
    "you'd": "você gostaria / você teria",
    "you'll": "você vai",
    "you've": "você tem / você já...",
    "he": "ele",
    "he's": "ele é / ele está",
    "she": "ela",
    "she's": "ela é / ela está",
    "it": "isso / ele / ela (coisa/situação)",
    "it's": "é / está / isso é",
    "we": "nós",
    "we're": "nós somos / nós estamos",
    "we'll": "nós vamos",
    "we've": "nós temos / nós já...",
    "they": "eles / elas",
    "they're": "eles são / eles estão",
    "they'll": "eles vão",
    "they've": "eles têm / eles já...",
    "my": "meu / minha",
    "your": "seu / sua",
    "his": "dele",
    "her": "dela",
    "our": "nosso / nossa",
    "their": "deles / delas",
    "me": "me / mim",
    "him": "ele / o",
    "them": "eles / os / as",
    "us": "nós / nos",
    "myself": "eu mesmo(a)",
    "yourself": "você mesmo(a)",
    "this": "este / esta / isto",
    "that": "esse / essa / aquilo / que",
    "that's": "isso é / esse é",
    "these": "estes / estas",
    "those": "esses / essas / aqueles",
    "here": "aqui",
    "here's": "aqui está",
    "there": "lá / ali",
    "there's": "há / existe / tem",
    "what": "o que / qual",
    "what's": "o que é / qual é",
    "what're": "o que estão / o que vão",
    "where": "onde",
    "where's": "onde fica / onde está",
    "when": "quando",
    "why": "por que",
    "who": "quem",
    "how": "como / quanto",
    "how's": "como está / como vão",
    "which": "qual / quais",

    // Verbos auxiliares, modais e contrações
    "am": "sou / estou",
    "is": "é / está",
    "are": "são / estão / é / está",
    "was": "era / estava / foi",
    "were": "eram / estavam / foram",
    "be": "ser / estar",
    "been": "sido / estado",
    "being": "sendo / estando",
    "have": "ter",
    "has": "tem",
    "had": "tinha / teve",
    "do": "fazer / (auxiliar de pergunta)",
    "does": "faz / (auxiliar de pergunta)",
    "did": "fez / (auxiliar de passado)",
    "don't": "não (presente)",
    "doesn't": "não (ele/ela)",
    "didn't": "não (passado)",
    "can": "poder / conseguir",
    "can't": "não pode / não consigo",
    "could": "poderia / pôde",
    "couldn't": "não poderia / não conseguiu",
    "would": "(indica 'gostaria / faria')",
    "wouldn't": "não faria / não iria",
    "wouldn't've": "não teria",
    "should": "deveria",
    "shouldn't": "não deveria",
    "should've": "deveria ter",
    "could've": "poderia ter",
    "would've": "teria",
    "will": "(indica futuro)",
    "won't": "não vai / não irá",
    "may": "posso / pode (formal)",
    "might": "talvez / pode ser que",
    "might've": "pode ter / talvez tenha",
    "must": "deve / precisa",
    "gonna": "vai / vou (going to)",
    "wanna": "quer / quero (want to)",
    "gotta": "tem que / precisa (got to)",
    "kinda": "meio que / tipo (kind of)",
    "sorta": "meio que / tipo (sort of)",
    "let's": "vamos",
    "let": "deixar / permitir",

    // Preposições, artigos, advérbios e conectores
    "a": "um / uma",
    "an": "um / uma (antes de vogal)",
    "the": "o / a / os / as",
    "to": "para / a",
    "from": "de / vindo de",
    "in": "em / dentro de",
    "on": "em / sobre / no(a)",
    "at": "em / no / na / às",
    "for": "para / por / durante",
    "with": "com",
    "without": "sem",
    "about": "sobre / a respeito de / cerca de",
    "of": "de / do / da",
    "off": "fora / desligado / desconto",
    "out": "fora / para fora",
    "up": "para cima / totalmente",
    "down": "para baixo",
    "into": "para dentro de",
    "over": "sobre / acima / terminado",
    "under": "sob / embaixo de",
    "between": "entre (dois)",
    "through": "através / por meio de",
    "during": "durante",
    "before": "antes / antes de",
    "after": "depois / depois de",
    "while": "enquanto",
    "until": "até",
    "unless": "a menos que",
    "and": "e",
    "or": "ou",
    "but": "mas / porém",
    "so": "então / por isso / tão",
    "because": "porque",
    "if": "se",
    "though": "embora / porém",
    "yet": "ainda / mas",
    "also": "também",
    "too": "também / demais",
    "very": "muito",
    "really": "realmente / muito",
    "quite": "bastante / bem",
    "pretty": "bem / bastante / bonito",
    "just": "só / apenas / acabei de",
    "only": "apenas / somente",
    "even": "até mesmo / nem mesmo",
    "still": "ainda",
    "already": "já",
    "now": "agora",
    "then": "então / depois",
    "always": "sempre",
    "usually": "geralmente",
    "sometimes": "às vezes",
    "never": "nunca",
    "maybe": "talvez",
    "probably": "provavelmente",
    "actually": "na verdade",
    "basically": "basicamente",
    "honestly": "sinceramente",
    "right": "certo / agora mesmo / direita",
    "well": "bem / bom",
    "yes": "sim",
    "yeah": "sim (informal)",
    "no": "não / nenhum",
    "not": "não",
    "please": "por favor",
    "thanks": "obrigado(a)",
    "thank": "agradecer",
    "sorry": "desculpe / sinto muito",
    "excuse": "com licença / desculpar",
    "hi": "oi",
    "hello": "olá",
    "hey": "ei / oi",
    "bye": "tchau",
    "goodbye": "adeus / tchau",

    // Verbos principais das 65 cenas
    "meet": "conhecer / encontrar",
    "live": "morar / viver",
    "living": "vivendo / sustento",
    "work": "trabalhar / trabalho",
    "working": "trabalhando",
    "learn": "aprender",
    "learning": "aprendendo",
    "study": "estudar",
    "studying": "estudando",
    "help": "ajudar / ajuda",
    "need": "precisar",
    "want": "querer",
    "like": "gostar / como",
    "love": "amar / adorar",
    "prefer": "preferir",
    "look": "olhar / parecer",
    "looking": "olhando / procurando",
    "find": "encontrar / achar",
    "found": "encontrei / achou",
    "get": "pegar / conseguir / chegar",
    "got": "pegou / entendi / tem",
    "go": "ir",
    "going": "indo",
    "come": "vir",
    "coming": "vindo / saindo",
    "take": "pegar / levar / tomar",
    "taking": "pegando / levando",
    "give": "dar",
    "gave": "deu",
    "make": "fazer",
    "making": "fazendo",
    "know": "saber / conhecer",
    "think": "achar / pensar",
    "see": "ver",
    "saw": "viu",
    "say": "dizer",
    "said": "disse",
    "tell": "contar / dizer",
    "told": "contou / disse",
    "ask": "perguntar / pedir",
    "try": "tentar / experimentar",
    "use": "usar",
    "using": "usando",
    "pay": "pagar",
    "paid": "pago / pagou",
    "buy": "comprar",
    "bought": "comprou",
    "order": "pedir / pedido",
    "ordering": "pedindo",
    "check": "verificar / conta / check-in",
    "checking": "verificando / despachando",
    "wait": "esperar",
    "waiting": "esperando",
    "turn": "virar / ligar",
    "leave": "sair / deixar / partir",
    "leaving": "saindo / partindo",
    "left": "esquerda / saiu / deixou",
    "stay": "ficar / hospedar-se",
    "staying": "ficando",
    "bring": "trazer",
    "show": "mostrar",
    "open": "abrir / aberto",
    "close": "fechar / perto",
    "closed": "fechado",
    "start": "começar",
    "stop": "parar",
    "run": "correr / funcionar",
    "running": "correndo / funcionando",
    "ran": "correu / acabou",
    "walk": "caminhar / andar",
    "drive": "dirigir",
    "driving": "dirigindo",
    "call": "ligar / chamar",
    "send": "enviar / mandar",
    "sent": "enviou / enviado",
    "read": "ler",
    "write": "escrever",
    "speak": "falar",
    "speaking": "falando",
    "talk": "conversar",
    "talking": "conversando",
    "understand": "entender",
    "repeat": "repetir",
    "explain": "explicar",
    "recommend": "recomendar",
    "book": "reservar / livro",
    "booked": "reservado",
    "cancel": "cancelar",
    "canceled": "cancelado",
    "change": "trocar / troco / mudança",
    "exchange": "trocar / câmbio",
    "fix": "consertar / resolver",
    "solve": "resolver",
    "sign": "assinar / placa",
    "agree": "concordar",
    "disagree": "discordar",
    "believe": "acreditar",
    "feel": "sentir",
    "hurt": "doer / machucar",
    "hurts": "dói",
    "miss": "perder (voo/ônibus) / sentir falta",
    "missed": "perdeu",
    "lose": "perder",
    "lost": "perdi / perdido",
    "keep": "manter / guardar / ficar com",
    "put": "colocar / pôr",
    "pick": "pegar / escolher",
    "enjoy": "aproveitar / curtir",

    // Substantivos e adjetivos essenciais
    "name": "nome",
    "nice": "bom / agradável / legal",
    "good": "bom / boa",
    "great": "ótimo / excelente",
    "awesome": "incrível / sensacional",
    "amazing": "incrível / maravilhoso",
    "delicious": "delicioso",
    "pleasure": "prazer",
    "morning": "manhã",
    "afternoon": "tarde",
    "evening": "noite (chegada)",
    "night": "noite",
    "day": "dia",
    "today": "hoje",
    "tomorrow": "amanhã",
    "yesterday": "ontem",
    "week": "semana",
    "weekend": "fim de semana",
    "month": "mês",
    "year": "ano",
    "years": "anos",
    "time": "tempo / hora / vez",
    "minute": "minuto",
    "minutes": "minutos",
    "hour": "hora",
    "hours": "horas",
    "technology": "tecnologia",
    "english": "inglês",
    "sure": "claro / com certeza",
    "okay": "tudo bem / certo",
    "ok": "tudo bem / certo",
    "much": "muito (incontável)",
    "many": "muitos / muitas",
    "more": "mais",
    "some": "algum / alguns / um pouco",
    "any": "algum / qualquer / nenhum",
    "all": "todo / todos / tudo",
    "every": "todo / cada",
    "other": "outro / outra",
    "another": "um outro / mais um",
    "new": "novo / nova",
    "old": "velho / antigo",
    "first": "primeiro",
    "second": "segundo",
    "next": "próximo",
    "last": "último / passado",
    "long": "longo / muito tempo",
    "little": "pouco / pequeno",
    "big": "grande",
    "small": "pequeno",
    "large": "grande (tamanho G)",
    "medium": "médio (tamanho M)",
    "hot": "quente",
    "cold": "frio",
    "warm": "morno / quente agradável",
    "fast": "rápido",
    "slow": "devagar",
    "early": "cedo",
    "late": "atrasado / tarde",
    "delayed": "atrasado (voo/trem)",
    "free": "livre / grátis",
    "busy": "ocupado / movimentado",
    "ready": "pronto",
    "available": "disponível",
    "possible": "possível",
    "important": "importante",
    "urgent": "urgente",
    "problem": "problema",
    "issue": "questão / problema",
    "question": "pergunta / dúvida",
    "answer": "resposta / responder",
    "number": "número",
    "phone": "telefone",
    "message": "mensagem",
    "email": "e-mail",
    "address": "endereço",
    "street": "rua",
    "avenue": "avenida",
    "corner": "esquina",
    "block": "quarteirão / bloquear",
    "blocks": "quarteirões",
    "straight": "reto / direto",
    "ahead": "à frente",
    "near": "perto",
    "far": "longe",
    "station": "estação",
    "bus": "ônibus",
    "train": "trem",
    "subway": "metrô",
    "taxi": "táxi",
    "car": "carro",
    "traffic": "trânsito",
    "flight": "voo",
    "airport": "aeroporto",
    "passport": "passaporte",
    "ticket": "passagem / ingresso",
    "tickets": "passagens / ingressos",
    "gate": "portão (de embarque)",
    "luggage": "bagagem",
    "baggage": "bagagem",
    "bag": "mala / sacola / bolsa",
    "carry-on": "bagagem de mão",
    "seat": "assento / lugar",
    "window": "janela",
    "aisle": "corredor",
    "hotel": "hotel",
    "room": "quarto / sala",
    "key": "chave",
    "keys": "chaves",
    "reservation": "reserva",
    "table": "mesa",
    "party": "grupo / mesa (em restaurante) / festa",
    "menu": "cardápio",
    "menus": "cardápios",
    "napkin": "guardanapo",
    "napkins": "guardanapos",
    "water": "água",
    "coffee": "café",
    "coke": "Coca-Cola",
    "food": "comida",
    "pasta": "massa / macarrão",
    "steak": "bife",
    "house": "casa",
    "favorite": "favorito(a)",
    "drink": "bebida / beber",
    "bill": "conta (UK) / nota",
    "receipt": "recibo / comprovante",
    "price": "preço",
    "money": "dinheiro",
    "card": "cartão",
    "credit": "crédito",
    "cash": "dinheiro em espécie",
    "bank": "banco",
    "account": "conta",
    "rate": "taxa / tarifa",
    "fee": "taxa / tarifa",
    "dollars": "dólares",
    "store": "loja",
    "mall": "shopping",
    "groceries": "compras de supermercado",
    "size": "tamanho",
    "jacket": "jaqueta",
    "clothes": "roupas",
    "doctor": "médico",
    "pharmacy": "farmácia",
    "medicine": "remédio",
    "pain": "dor",
    "headache": "dor de cabeça",
    "stressed": "estressado(a)",
    "lights": "luzes",
    "tv": "televisão",
    "meeting": "reunião",
    "project": "projeto",
    "team": "equipe",
    "experience": "experiência",
    "area": "área",
    "company": "empresa",
    "job": "emprego / trabalho",
    "worker": "trabalhador(a)",
    "hard": "duro / difícil / dedicado",
    "focused": "focado(a)",
    "driven": "determinado(a)",
    "motivated": "motivado(a)",
    "flexible": "flexível",
    "cooperation": "cooperação",
    "leadership": "liderança",
    "strong": "forte",
    "strengths": "pontos fortes",
    "weakness": "ponto fraco",
    "weaknesses": "pontos fracos",
    "friends": "amigos",
    "friend": "amigo(a)",
    "family": "família",
    "trip": "viagem",
    "traveling": "viajando",
    "signs": "placas / sinais",
    "way": "caminho / jeito / direção",
    "else": "mais / outro"
  };

  const STOPWORDS = new Set([
    "a", "an", "the", "to", "of", "in", "on", "at", "is", "am", "are", "was", "were",
    "and", "or", "but", "for", "with", "my", "your", "his", "her", "our", "their",
    "it", "it's", "this", "that", "you", "i", "i'm", "we", "he", "she", "they", "me", "so", "too"
  ]);

  const PROPER_KEEP = new Set([
    "I", "I'm", "I'd", "I'll", "I've", "WhatsApp", "Instagram", "Facebook", "LinkedIn",
    "TikTok", "TV", "ID", "PIN", "SIM", "Wi-Fi", "USA", "UK", "Brazil", "Canada", "English",
    "Coke", "Sam", "Ana", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
  ]);

  let deckState = {
    lessonId: null,
    onlyKeyVocab: false,
    cards: [],
    currentIndex: 0,
    flipped: false,
    mastered: {},
    reviewAgain: {}
  };

  let keyboardBound = false;
  let lastRenderArgs = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function normalizeDisplayWord(raw) {
    if (PROPER_KEEP.has(raw)) return raw;
    const upperFix = raw.replace(/^i('m|'d|'ll|'ve)?$/i, (m) => 'I' + m.slice(1).toLowerCase());
    if (upperFix !== raw) return upperFix;
    return raw.toLowerCase();
  }

  function highlightWordInSentence(sentence, word) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^A-Za-zÀ-ÿ0-9'-])(${escaped})(?=$|[^A-Za-zÀ-ÿ0-9'-])`, 'gi');
    return escapeHtml(sentence).replace(regex, '$1<mark class="fc-mark">$2</mark>');
  }

  function lookupWordMeaning(word, lesson) {
    const lower = word.toLowerCase();
    const keywords = lesson.keywords || [];
    const pronGuide = window.PRONUNCIATION_GUIDE || [];
    const falseFriends = window.FALSE_FRIENDS || [];

    const pronMatch = pronGuide.find(p => p.word.toLowerCase() === lower);
    const ffMatch = falseFriends.find(f => f.word.toLowerCase() === lower);

    // 1. Correspondência exata nas palavras-chave da lição
    const exactKw = keywords.find(k => (k.en || '').toLowerCase() === lower);
    if (exactKw) {
      return {
        pt: exactKw.pt,
        note: exactKw.note || (pronMatch ? `Pronúncia: "${pronMatch.read}" — ${pronMatch.note}` : null),
        falseFriend: ffMatch ? ffMatch.warn : null,
        pronRead: pronMatch ? pronMatch.read : null,
        isKeyword: true
      };
    }

    // 2. Faz parte de uma expressão-chave composta da lição (ex: "window" em "window seat")
    const partKw = keywords.find(k => {
      const parts = (k.en || '').toLowerCase().split(/[\s/-]+/);
      return parts.includes(lower);
    });

    // 3. Dicionário base
    let dictPt = PT_DICTIONARY[lower] || null;

    // 4. Tentativa por radical simples (-ing, -ed, -s, -ly)
    if (!dictPt) {
      if (lower.endsWith('ing') && lower.length > 5) {
        const stem = lower.slice(0, -3);
        dictPt = PT_DICTIONARY[stem] || PT_DICTIONARY[stem + 'e'] || null;
        if (dictPt) dictPt = `${dictPt} (gerúndio / -ando)`;
      } else if (lower.endsWith('ed') && lower.length > 4) {
        const stem = lower.slice(0, -2);
        dictPt = PT_DICTIONARY[stem] || PT_DICTIONARY[stem + 'e'] || null;
        if (dictPt) dictPt = `${dictPt} (passado)`;
      } else if (lower.endsWith('ly') && lower.length > 4) {
        const stem = lower.slice(0, -2);
        dictPt = PT_DICTIONARY[stem] || null;
        if (dictPt) dictPt = `${dictPt} (-mente)`;
      } else if (lower.endsWith('s') && lower.length > 3 && !lower.endsWith("'s")) {
        const stem = lower.slice(0, -1);
        const stemEs = lower.endsWith('es') ? lower.slice(0, -2) : '';
        dictPt = PT_DICTIONARY[stem] || PT_DICTIONARY[stemEs] || null;
        if (dictPt) dictPt = `${dictPt} (plural / 3ª pessoa)`;
      }
    }

    const extraNotes = [];
    if (partKw) {
      extraNotes.push(`Usada na expressão-chave "${partKw.en}" (${partKw.pt}).`);
    }
    if (pronMatch) {
      extraNotes.push(`Pronúncia: soa como "${pronMatch.read}" (${pronMatch.note}).`);
    }

    const isProperName = /^[A-Z][a-z]+$/.test(word) && !dictPt && !partKw;

    return {
      pt: dictPt || (partKw ? `${partKw.pt} (em "${partKw.en}")` : (isProperName ? 'Nome próprio / lugar na cena' : 'Veja o sentido aplicado na frase abaixo')),
      note: extraNotes.join(' ') || null,
      falseFriend: ffMatch ? ffMatch.warn : null,
      pronRead: pronMatch ? pronMatch.read : null,
      isKeyword: Boolean(partKw)
    };
  }

  function extractSceneFlashcards(lesson) {
    const dialogue = lesson.dialogue || [];
    const sceneLines = [];

    dialogue.forEach((turn, idx) => {
      if (turn.en) {
        sceneLines.push({
          speaker: turn.speaker || 'Nativo',
          en: turn.en,
          pt: turn.pt || '',
          turnIndex: idx,
          turnObj: turn
        });
      }
      if (Array.isArray(turn.options)) {
        const correctOpt = turn.options.find(o => o.correct);
        if (correctOpt && correctOpt.en) {
          sceneLines.push({
            speaker: 'Você (Aluno)',
            en: correctOpt.en,
            pt: correctOpt.pt || '',
            turnIndex: idx,
            turnObj: { ...turn, en: correctOpt.en }
          });
        }
      }
    });

    const seen = new Map();

    sceneLines.forEach((line) => {
      const tokens = line.en.match(/[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ0-9]+)*/g) || [];
      tokens.forEach((rawToken) => {
        const cleanRaw = rawToken.replace(/’/g, "'");
        if (/^\d+$/.test(cleanRaw)) return;
        const key = cleanRaw.toLowerCase();

        if (!seen.has(key)) {
          const displayWord = normalizeDisplayWord(cleanRaw);
          const meta = lookupWordMeaning(cleanRaw, lesson);
          seen.set(key, {
            key,
            word: displayWord,
            pt: meta.pt,
            note: meta.note,
            falseFriend: meta.falseFriend,
            pronRead: meta.pronRead,
            isKeyword: meta.isKeyword,
            isStopword: STOPWORDS.has(key) && !meta.isKeyword,
            occurrences: 1,
            contextEn: line.en,
            contextPt: line.pt,
            speaker: line.speaker,
            turnIndex: line.turnIndex,
            turnObj: line.turnObj
          });
        } else {
          seen.get(key).occurrences += 1;
        }
      });
    });

    return Array.from(seen.values());
  }

  function ensureDeckForLesson(lesson) {
    if (deckState.lessonId !== lesson.id) {
      deckState = {
        lessonId: lesson.id,
        onlyKeyVocab: false,
        cards: extractSceneFlashcards(lesson),
        currentIndex: 0,
        flipped: false,
        mastered: {},
        reviewAgain: {}
      };
    }
  }

  function getVisibleCards() {
    if (!deckState.onlyKeyVocab) return deckState.cards;
    const filtered = deckState.cards.filter(c => !c.isStopword);
    return filtered.length ? filtered : deckState.cards;
  }

  function bindGlobalKeyboardOnce() {
    if (keyboardBound) return;
    keyboardBound = true;
    document.addEventListener('keydown', (e) => {
      if (!lastRenderArgs) return;
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT')) {
        return;
      }
      const flipEl = document.getElementById('fc-flip-card');
      if (!flipEl) return;

      const { lesson, container, ctx } = lastRenderArgs;
      const visibleCards = getVisibleCards();
      if (!visibleCards.length) return;

      if (e.code === 'Space') {
        e.preventDefault();
        deckState.flipped = !deckState.flipped;
        renderStage(lesson, container, ctx);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        deckState.currentIndex = (deckState.currentIndex + 1) % visibleCards.length;
        deckState.flipped = false;
        renderStage(lesson, container, ctx);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        if (deckState.currentIndex > 0) {
          deckState.currentIndex--;
          deckState.flipped = false;
          renderStage(lesson, container, ctx);
        }
      }
    });
  }

  function renderStage(lesson, container, ctx) {
    lastRenderArgs = { lesson, container, ctx };
    bindGlobalKeyboardOnce();
    ensureDeckForLesson(lesson);
    const visibleCards = getVisibleCards();

    if (!visibleCards.length) {
      container.innerHTML = `
        <div class="card">
          <h2>🃏 Flashcards da Cena</h2>
          <p class="muted-sm">Esta aula ainda não possui diálogo cadastrado para extração de palavras.</p>
          <button type="button" class="btn-primary" style="margin-top:12px;" id="fc-skip-empty">Ir para Etapa 2 →</button>
        </div>
      `;
      const skipBtn = document.getElementById('fc-skip-empty');
      if (skipBtn) skipBtn.addEventListener('click', () => ctx.goToNextStage());
      return;
    }

    if (deckState.currentIndex >= visibleCards.length) {
      deckState.currentIndex = 0;
    }

    const card = visibleCards[deckState.currentIndex];
    const masteredCount = visibleCards.filter(c => deckState.mastered[c.key]).length;
    const pct = Math.round((masteredCount / visibleCards.length) * 100);
    const isMastered = Boolean(deckState.mastered[card.key]);
    const isReview = Boolean(deckState.reviewAgain[card.key]);
    const isFav = ctx.isFavorite(card.word);
    const imageFilename = card.word.toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    const imageUrl = `./assets/images/flashcards/${imageFilename}.png`;

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row" style="flex-wrap:wrap;">
          <div>
            <h2>🃏 Flashcards da Cena — Aquecimento de Vocabulário</h2>
            <p class="muted-sm">
              Domine as <strong>${visibleCards.length} palavras</strong> usadas no diálogo desta cena antes de ouvir a conversa completa.
            </p>
          </div>
          <div class="fc-filter-group">
            <button type="button" class="btn-ghost-sm ${!deckState.onlyKeyVocab ? 'active' : ''}" id="fc-mode-all">
              Todas da Cena (${deckState.cards.length})
            </button>
            <button type="button" class="btn-ghost-sm ${deckState.onlyKeyVocab ? 'active' : ''}" id="fc-mode-key">
              Vocabulário Principal
            </button>
          </div>
        </div>

        <!-- Barra de progresso do baralho -->
        <div class="fc-progress-wrap">
          <div class="fc-progress-meta">
            <span>Cartão <strong>${deckState.currentIndex + 1}</strong> de <strong>${visibleCards.length}</strong></span>
            <span>Dominadas: <strong>${masteredCount}/${visibleCards.length}</strong> (${pct}%)</span>
          </div>
          <div class="fc-progress-track">
            <div class="fc-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <!-- Cartão 3D Virável -->
        <div class="fc-stage">
          <div class="fc-card ${deckState.flipped ? 'is-flipped' : ''} ${isMastered ? 'is-mastered' : ''}" id="fc-flip-card" tabindex="0" role="button" aria-label="Clique para virar o flashcard">
            
            <!-- FRENTE DO CARTÃO -->
            <div class="fc-face fc-front">
              <div class="fc-face-top">
                <span class="fc-tag ${card.isKeyword ? 'kw' : ''}">
                  ${card.isKeyword ? '⭐ Palavra-chave' : '🎬 Palavra da Cena'}
                  ${card.occurrences > 1 ? ` • ${card.occurrences}x` : ''}
                </span>
                ${isMastered ? '<span class="fc-status-pill ok">✅ Dominada</span>' : (isReview ? '<span class="fc-status-pill warn">🔄 Revisar</span>' : '')}
              </div>

              <!-- Área de Ilustração (Quadrinho) -->
              <div class="fc-illustration-box">
                <img src="${imageUrl}"
                     alt="${escapeHtml(card.word)}"
                     class="fc-comic-img"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
                <div class="fc-fallback-emoji" style="display:none;">
                  ${card.isKeyword ? '⭐' : '🎬'}
                </div>
              </div>

              <div class="fc-word-main">${escapeHtml(card.word)}</div>

              ${card.pronRead ? `<div class="fc-phonetic">🗣️ Pronúncia: <strong>${escapeHtml(card.pronRead)}</strong></div>` : ''}

              <div class="fc-audio-row" data-no-flip="1">
                <button type="button" class="btn-audio" id="fc-btn-speak">🔊 Ouvir Palavra</button>
                <button type="button" class="btn-audio slow" id="fc-btn-slow">🐢 0.75x</button>
              </div>

              <div class="fc-flip-hint">👆 Clique para ver o significado e a frase da cena</div>
            </div>

            <!-- VERSO DO CARTÃO -->
            <div class="fc-face fc-back">
              <div class="fc-face-top">
                <span class="fc-tag back">${escapeHtml(card.word)}</span>
                <button type="button" class="btn-fav ${isFav ? 'active' : ''}" id="fc-btn-fav" data-no-flip="1">
                  ${isFav ? '🔖 Salva no Caderno' : '☆ Salvar palavra'}
                </button>
              </div>

              <div class="fc-meaning">${escapeHtml(card.pt)}</div>

              <div class="fc-context-box" data-no-flip="1">
                <div class="fc-context-header">
                  <span>💬 Como aparece na cena (${escapeHtml(card.speaker)}):</span>
                  <button type="button" class="btn-audio" style="padding:3px 9px; font-size:11.5px;" id="fc-btn-speak-scene">
                    🔊 Ouvir na cena
                  </button>
                </div>
                <div class="fc-context-en">"${highlightWordInSentence(card.contextEn, card.word)}"</div>
                ${card.contextPt ? `<div class="fc-context-pt">${escapeHtml(card.contextPt)}</div>` : ''}
              </div>

              ${card.note ? `<div class="fc-extra-tip">💡 ${escapeHtml(card.note)}</div>` : ''}
              ${card.falseFriend ? `<div class="fc-extra-warn">⚠️ ${escapeHtml(card.falseFriend)}</div>` : ''}
            </div>

          </div>
        </div>

        <!-- Controles do Baralho -->
        <div class="fc-controls">
          <button type="button" class="btn-secondary" id="fc-prev" ${deckState.currentIndex === 0 ? 'disabled' : ''}>← Anterior</button>

          <div class="fc-controls-center">
            <button type="button" class="btn-ghost-sm" id="fc-flip-btn">🔄 Virar Cartão</button>
            <button type="button" class="btn-fc-again" id="fc-mark-again">🟠 Praticar de novo</button>
            <button type="button" class="btn-fc-know" id="fc-mark-know">✅ Já sei!</button>
          </div>

          <button type="button" class="btn-secondary" id="fc-next">Próximo →</button>
        </div>

        ${masteredCount === visibleCards.length ? `
          <div class="callout success" style="margin-top:16px; margin-bottom:0; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
            <div>
              <div class="callout-title">🎉 Excelente! Você revisou todas as ${visibleCards.length} palavras desta cena!</div>
              <p class="muted-sm">Agora você está pronto para entender a gramática e o diálogo completo com muito mais clareza.</p>
            </div>
            <button type="button" class="btn-primary-sm" id="fc-go-stage2">Continuar para Etapa 2: Aula & Gramática →</button>
          </div>
        ` : ''}
      </div>

      <!-- Mapa Rápido de Todas as Palavras da Cena -->
      <div class="card">
        <div class="card-header-row">
          <div>
            <h2>🗂️ Mapa Completo das Palavras desta Cena</h2>
            <p class="muted-sm">Clique em qualquer palavra para abrir o flashcard correspondente e ouvir a pronúncia.</p>
          </div>
        </div>
        <div class="fc-word-pills">
          ${visibleCards.map((c, idx) => {
            const cls = idx === deckState.currentIndex
              ? 'active'
              : (deckState.mastered[c.key] ? 'mastered' : (deckState.reviewAgain[c.key] ? 'again' : ''));
            return `
              <button type="button" class="fc-pill ${cls}" data-fc-jump="${idx}">
                ${deckState.mastered[c.key] ? '✓ ' : ''}${escapeHtml(c.word)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Bind Eventos
    const flipCard = document.getElementById('fc-flip-card');
    const toggleFlip = () => {
      deckState.flipped = !deckState.flipped;
      renderStage(lesson, container, ctx);
    };

    flipCard.addEventListener('click', (e) => {
      if (e.target.closest('[data-no-flip]')) return;
      toggleFlip();
    });

    document.getElementById('fc-flip-btn').addEventListener('click', toggleFlip);

    document.getElementById('fc-btn-speak').addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.speakText(card.word);
    });

    document.getElementById('fc-btn-slow').addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.speakText(card.word, { rate: 0.72 });
    });

    const speakSceneBtn = document.getElementById('fc-btn-speak-scene');
    if (speakSceneBtn) {
      speakSceneBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (ctx.playStudioDialogue && card.turnObj) {
          ctx.playStudioDialogue(card.turnObj, card.turnIndex);
        } else {
          ctx.speakText(card.contextEn);
        }
      });
    }

    const favBtn = document.getElementById('fc-btn-fav');
    if (favBtn) {
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.toggleFavorite({
          en: card.word,
          pt: `${card.pt} — Ex.: "${card.contextEn}"`,
          lessonId: lesson.id,
          lessonTitle: lesson.title
        });
        renderStage(lesson, container, ctx);
      });
    }

    document.getElementById('fc-prev').addEventListener('click', () => {
      if (deckState.currentIndex > 0) {
        deckState.currentIndex--;
        deckState.flipped = false;
        renderStage(lesson, container, ctx);
      }
    });

    document.getElementById('fc-next').addEventListener('click', () => {
      deckState.currentIndex = (deckState.currentIndex + 1) % visibleCards.length;
      deckState.flipped = false;
      renderStage(lesson, container, ctx);
    });

    document.getElementById('fc-mark-know').addEventListener('click', () => {
      deckState.mastered[card.key] = true;
      delete deckState.reviewAgain[card.key];
      ctx.speakText(card.word);
      const nextUnmastered = visibleCards.findIndex((c, idx) => idx > deckState.currentIndex && !deckState.mastered[c.key]);
      const anyUnmastered = visibleCards.findIndex(c => !deckState.mastered[c.key]);
      if (nextUnmastered >= 0) deckState.currentIndex = nextUnmastered;
      else if (anyUnmastered >= 0) deckState.currentIndex = anyUnmastered;
      else deckState.currentIndex = (deckState.currentIndex + 1) % visibleCards.length;
      deckState.flipped = false;
      renderStage(lesson, container, ctx);
    });

    document.getElementById('fc-mark-again').addEventListener('click', () => {
      delete deckState.mastered[card.key];
      deckState.reviewAgain[card.key] = true;
      deckState.currentIndex = (deckState.currentIndex + 1) % visibleCards.length;
      deckState.flipped = false;
      renderStage(lesson, container, ctx);
    });

    document.getElementById('fc-mode-all').addEventListener('click', () => {
      deckState.onlyKeyVocab = false;
      deckState.currentIndex = 0;
      deckState.flipped = false;
      renderStage(lesson, container, ctx);
    });

    document.getElementById('fc-mode-key').addEventListener('click', () => {
      deckState.onlyKeyVocab = true;
      deckState.currentIndex = 0;
      deckState.flipped = false;
      renderStage(lesson, container, ctx);
    });

    container.querySelectorAll('[data-fc-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        deckState.currentIndex = Number(btn.getAttribute('data-fc-jump'));
        deckState.flipped = false;
        ctx.speakText(visibleCards[deckState.currentIndex].word);
        renderStage(lesson, container, ctx);
      });
    });

    const goStage2Btn = document.getElementById('fc-go-stage2');
    if (goStage2Btn) {
      goStage2Btn.addEventListener('click', () => ctx.goToNextStage());
    }
  }

  return {
    renderStage
  };
})();
