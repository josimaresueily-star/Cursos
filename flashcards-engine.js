// FalaFácil Academy v4.0 — Motor de Flashcards Estilo Carta de Baralho
window.FlashcardsEngine = (function () {
  const PT_DICTIONARY = {
    "i": "eu", "i'm": "eu sou / eu estou", "i'd": "eu gostaria / eu teria",
    "i'll": "eu vou / eu irei", "i've": "eu tenho / eu já...",
    "you": "você / vocês", "you're": "você é / você está", "you'd": "você gostaria / você teria",
    "you'll": "você vai", "you've": "você tem / você já...",
    "he": "ele", "he's": "ele é / ele está", "she": "ela", "she's": "ela é / ela está",
    "it": "isso / ele / ela (coisa/situação)", "it's": "é / está / isso é",
    "we": "nós", "we're": "nós somos / nós estamos", "we'll": "nós vamos", "we've": "nós temos / nós já...",
    "they": "eles / elas", "they're": "eles são / eles estão", "they'll": "eles vão", "they've": "eles têm / eles já...",
    "my": "meu / minha", "your": "seu / sua", "his": "dele", "her": "dela",
    "our": "nosso / nossa", "their": "deles / delas", "me": "me / mim",
    "him": "ele / o", "them": "eles / os / as", "us": "nós / nos",
    "myself": "eu mesmo(a)", "yourself": "você mesmo(a)",
    "this": "este / esta / isto", "that": "esse / essa / aquilo / que", "that's": "isso é / esse é",
    "these": "estes / estas", "those": "esses / essas / aqueles",
    "here": "aqui", "here's": "aqui está", "there": "lá / ali", "there's": "há / existe / tem",
    "what": "o que / qual", "what's": "o que é / qual é", "what're": "o que estão / o que vão",
    "where": "onde", "where's": "onde fica / onde está", "when": "quando",
    "why": "por que", "who": "quem", "how": "como / quanto", "how's": "como está / como vão",
    "which": "qual / quais",
    "am": "sou / estou", "is": "é / está", "are": "são / estão / é / está",
    "was": "era / estava / foi", "were": "eram / estavam / foram",
    "be": "ser / estar", "been": "sido / estado", "being": "sendo / estando",
    "have": "ter", "has": "tem", "had": "tinha / teve",
    "do": "fazer / (auxiliar de pergunta)", "does": "faz / (auxiliar de pergunta)", "did": "fez / (auxiliar de passado)",
    "don't": "não (presente)", "doesn't": "não (ele/ela)", "didn't": "não (passado)",
    "can": "poder / conseguir", "can't": "não pode / não consigo",
    "could": "poderia / pôde", "couldn't": "não poderia / não conseguiu",
    "would": "(indica 'gostaria / faria')", "wouldn't": "não faria / não iria", "wouldn't've": "não teria",
    "should": "deveria", "shouldn't": "não deveria", "should've": "deveria ter",
    "could've": "poderia ter", "would've": "teria",
    "will": "(indica futuro)", "won't": "não vai / não irá",
    "may": "posso / pode (formal)", "might": "talvez / pode ser que", "might've": "pode ter / talvez tenha",
    "must": "deve / precisa",
    "gonna": "vai / vou (going to)", "wanna": "quer / quero (want to)",
    "gotta": "tem que / precisa (got to)", "kinda": "meio que / tipo (kind of)", "sorta": "meio que / tipo (sort of)",
    "let's": "vamos", "let": "deixar / permitir",
    "a": "um / uma", "an": "um / uma (antes de vogal)", "the": "o / a / os / as",
    "to": "para / a", "from": "de / vindo de", "in": "em / dentro de",
    "on": "em / sobre / no(a)", "at": "em / no / na / às", "for": "para / por / durante",
    "with": "com", "without": "sem", "about": "sobre / a respeito de / cerca de",
    "of": "de / do / da", "off": "fora / desligado / desconto", "out": "fora / para fora",
    "up": "para cima / totalmente", "down": "para baixo", "into": "para dentro de",
    "over": "sobre / acima / terminado", "under": "sob / embaixo de",
    "between": "entre (dois)", "through": "através / por meio de", "during": "durante",
    "before": "antes / antes de", "after": "depois / depois de", "while": "enquanto",
    "until": "até", "unless": "a menos que", "and": "e", "or": "ou", "but": "mas / porém",
    "so": "então / por isso / tão", "because": "porque", "if": "se",
    "though": "embora / porém", "yet": "ainda / mas", "also": "também", "too": "também / demais",
    "very": "muito", "really": "realmente / muito", "quite": "bastante / bem",
    "pretty": "bem / bastante / bonito", "just": "só / apenas / acabei de", "only": "apenas / somente",
    "even": "até mesmo / nem mesmo", "still": "ainda", "already": "já",
    "now": "agora", "then": "então / depois", "always": "sempre",
    "usually": "geralmente", "sometimes": "às vezes", "never": "nunca",
    "maybe": "talvez", "probably": "provavelmente", "actually": "na verdade",
    "basically": "basicamente", "honestly": "sinceramente", "right": "certo / agora mesmo / direita",
    "well": "bem / bom", "yes": "sim", "yeah": "sim (informal)", "no": "não / nenhum", "not": "não",
    "please": "por favor", "thanks": "obrigado(a)", "thank": "agradecer",
    "sorry": "desculpe / sinto muito", "excuse": "com licença / desculpar",
    "hi": "oi", "hello": "olá", "hey": "ei / oi", "bye": "tchau", "goodbye": "adeus / tchau",
    "meet": "conhecer / encontrar", "live": "morar / viver", "living": "vivendo / sustento",
    "work": "trabalhar / trabalho", "working": "trabalhando", "learn": "aprender", "learning": "aprendendo",
    "study": "estudar", "studying": "estudando", "help": "ajudar / ajuda", "need": "precisar",
    "want": "querer", "like": "gostar / como", "love": "amar / adorar", "prefer": "preferir",
    "look": "olhar / parecer", "looking": "olhando / procurando", "find": "encontrar / achar",
    "found": "encontrei / achou", "get": "pegar / conseguir / chegar", "got": "pegou / entendi / tem",
    "go": "ir", "going": "indo", "come": "vir", "coming": "vindo / saindo",
    "take": "pegar / levar / tomar", "taking": "pegando / levando", "give": "dar", "gave": "deu",
    "make": "fazer", "making": "fazendo", "know": "saber / conhecer", "think": "achar / pensar",
    "see": "ver", "saw": "viu", "say": "dizer", "said": "disse", "tell": "contar / dizer", "told": "contou / disse",
    "ask": "perguntar / pedir", "try": "tentar / experimentar", "use": "usar", "using": "usando",
    "pay": "pagar", "paid": "pago / pagou", "buy": "comprar", "bought": "comprou",
    "order": "pedir / pedido", "ordering": "pedindo", "check": "verificar / conta / check-in",
    "checking": "verificando / despachando", "wait": "esperar", "waiting": "esperando",
    "turn": "virar / ligar", "leave": "sair / deixar / partir", "leaving": "saindo / partindo",
    "left": "esquerda / saiu / deixou", "stay": "ficar / hospedar-se", "staying": "ficando",
    "bring": "trazer", "show": "mostrar", "open": "abrir / aberto", "close": "fechar / perto",
    "closed": "fechado", "start": "começar", "stop": "parar", "run": "correr / funcionar",
    "running": "correndo / funcionando", "ran": "correu / acabou", "walk": "caminhar / andar",
    "drive": "dirigir", "driving": "dirigindo", "call": "ligar / chamar", "send": "enviar / mandar",
    "sent": "enviou / enviado", "read": "ler", "write": "escrever", "speak": "falar",
    "speaking": "falando", "talk": "conversar", "talking": "conversando", "understand": "entender",
    "repeat": "repetir", "explain": "explicar", "recommend": "recomendar", "book": "reservar / livro",
    "booked": "reservado", "cancel": "cancelar", "canceled": "cancelado",
    "change": "trocar / troco / mudança", "exchange": "trocar / câmbio",
    "fix": "consertar / resolver", "solve": "resolver", "sign": "assinar / placa",
    "agree": "concordar", "disagree": "discordar", "believe": "acreditar", "feel": "sentir",
    "hurt": "doer / machucar", "hurts": "dói", "miss": "perder (voo/ônibus) / sentir falta",
    "missed": "perdeu", "lose": "perder", "lost": "perdi / perdido",
    "keep": "manter / guardar / ficar com", "put": "colocar / pôr", "pick": "pegar / escolher",
    "enjoy": "aproveitar / curtir",
    "name": "nome", "nice": "bom / agradável / legal", "good": "bom / boa",
    "great": "ótimo / excelente", "awesome": "incrível / sensacional", "amazing": "incrível / maravilhoso",
    "delicious": "delicioso", "pleasure": "prazer", "morning": "manhã", "afternoon": "tarde",
    "evening": "noite (chegada)", "night": "noite", "day": "dia", "today": "hoje",
    "tomorrow": "amanhã", "yesterday": "ontem", "week": "semana", "weekend": "fim de semana",
    "month": "mês", "year": "ano", "years": "anos", "time": "tempo / hora / vez",
    "minute": "minuto", "minutes": "minutos", "hour": "hora", "hours": "horas",
    "technology": "tecnologia", "english": "inglês", "sure": "claro / com certeza",
    "okay": "tudo bem / certo", "ok": "tudo bem / certo", "much": "muito (incontável)",
    "many": "muitos / muitas", "more": "mais", "some": "algum / alguns / um pouco",
    "any": "algum / qualquer / nenhum", "all": "todo / todos / tudo", "every": "todo / cada",
    "other": "outro / outra", "another": "um outro / mais um", "new": "novo / nova",
    "old": "velho / antigo", "first": "primeiro", "second": "segundo", "next": "próximo",
    "last": "último / passado", "long": "longo / muito tempo", "little": "pouco / pequeno",
    "big": "grande", "small": "pequeno", "large": "grande (tamanho G)", "medium": "médio (tamanho M)",
    "hot": "quente", "cold": "frio", "warm": "morno / quente agradável", "fast": "rápido",
    "slow": "devagar", "early": "cedo", "late": "atrasado / tarde", "delayed": "atrasado (voo/trem)",
    "free": "livre / grátis", "busy": "ocupado / movimentado", "ready": "pronto",
    "available": "disponível", "possible": "possível", "important": "importante",
    "urgent": "urgente", "problem": "problema", "issue": "questão / problema",
    "question": "pergunta / dúvida", "answer": "resposta / responder", "number": "número",
    "phone": "telefone", "message": "mensagem", "email": "e-mail", "address": "endereço",
    "street": "rua", "avenue": "avenida", "corner": "esquina", "block": "quarteirão / bloquear",
    "blocks": "quarteirões", "straight": "reto / direto", "ahead": "à frente",
    "near": "perto", "far": "longe", "station": "estação", "bus": "ônibus",
    "train": "trem", "subway": "metrô", "taxi": "táxi", "car": "carro", "traffic": "trânsito",
    "flight": "voo", "airport": "aeroporto", "passport": "passaporte", "ticket": "passagem / ingresso",
    "tickets": "passagens / ingressos", "gate": "portão (de embarque)", "luggage": "bagagem",
    "baggage": "bagagem", "bag": "mala / sacola / bolsa", "carry-on": "bagagem de mão",
    "seat": "assento / lugar", "window": "janela", "aisle": "corredor", "hotel": "hotel",
    "room": "quarto / sala", "key": "chave", "keys": "chaves", "reservation": "reserva",
    "table": "mesa", "party": "grupo / mesa (em restaurante) / festa", "menu": "cardápio",
    "menus": "cardápios", "napkin": "guardanapo", "napkins": "guardanapos",
    "water": "água", "coffee": "café", "coke": "Coca-Cola", "food": "comida",
    "pasta": "massa / macarrão", "steak": "bife", "house": "casa", "favorite": "favorito(a)",
    "drink": "bebida / beber", "bill": "conta (UK) / nota", "receipt": "recibo / comprovante",
    "price": "preço", "money": "dinheiro", "card": "cartão", "credit": "crédito",
    "cash": "dinheiro em espécie", "bank": "banco", "account": "conta",
    "rate": "taxa / tarifa", "fee": "taxa / tarifa", "dollars": "dólares",
    "store": "loja", "mall": "shopping", "groceries": "compras de supermercado",
    "size": "tamanho", "jacket": "jaqueta", "clothes": "roupas", "doctor": "médico",
    "pharmacy": "farmácia", "medicine": "remédio", "pain": "dor", "headache": "dor de cabeça",
    "stressed": "estressado(a)", "lights": "luzes", "tv": "televisão", "meeting": "reunião",
    "project": "projeto", "team": "equipe", "experience": "experiência", "area": "área",
    "company": "empresa", "job": "emprego / trabalho", "worker": "trabalhador(a)",
    "hard": "duro / difícil / dedicado", "focused": "focado(a)", "driven": "determinado(a)",
    "motivated": "motivado(a)", "flexible": "flexível", "cooperation": "cooperação",
    "leadership": "liderança", "strong": "forte", "strengths": "pontos fortes",
    "weakness": "ponto fraco", "weaknesses": "pontos fracos", "friends": "amigos",
    "friend": "amigo(a)", "family": "família", "trip": "viagem", "traveling": "viajando",
    "signs": "placas / sinais", "way": "caminho / jeito / direção", "else": "mais / outro"
  };

  const USAGE_CONTEXT_HINTS = {
    "hi": "Usada para cumprimentar alguém de forma amigável e informal ao iniciar uma conversa.",
    "hello": "Usada para cumprimentar qualquer pessoa em situações formais ou informais, pessoalmente ou ao telefone.",
    "hey": "Usada entre amigos, colegas próximos ou para chamar a atenção de alguém de modo bem descontraído.",
    "bye": "Usada ao se despedir no dia a dia em conversas leves ou cotidianas.",
    "goodbye": "Usada para despedidas um pouco mais formais ou definitivas.",
    "morning": "Usada em cumprimentos ('Good morning') desde o acordar até o meio-dia.",
    "afternoon": "Usada em cumprimentos ('Good afternoon') entre o meio-dia e o fim da tarde.",
    "evening": "Usada ao chegar a algum lugar à noite ('Good evening') para cumprimentar pessoas.",
    "night": "Usada apenas na despedida à noite ou antes de dormir ('Good night').",
    "please": "Usada em qualquer pedido ou solicitação para soar educado e respeitoso.",
    "thanks": "Usada para agradecer rapidamente no dia a dia em lojas, cafés, trabalho ou entre amigos.",
    "thank": "Usada com 'you' ('Thank you') para agradecer de forma clara e educada em qualquer contexto.",
    "sorry": "Usada para pedir desculpas por um erro, atraso ou quando você não entendeu o que foi dito.",
    "excuse": "Usada com 'me' ('Excuse me') antes de abordar um desconhecido, pedir licença ou chamar um atendente.",
    "would": "Usada para fazer pedidos e ofertas com muita educação (ex.: 'I would like...' = eu gostaria).",
    "could": "Usada para pedir favores ou fazer solicitações educadas (ex.: 'Could you help me?').",
    "can": "Usada para falar de habilidades, possibilidades ou fazer pedidos diretos no dia a dia.",
    "should": "Usada para dar conselhos, sugestões ou falar sobre o que é recomendado fazer.",
    "must": "Usada para regras obrigatórias, documentos exigidos ou algo indispensável.",
    "may": "Usada para pedir permissão de forma formal e cortês (ex.: 'May I come in?').",
    "might": "Usada para expressar uma possibilidade incerta ('talvez aconteça').",
    "what": "Usada para fazer perguntas sobre coisas, informações, nomes, preços ou escolhas.",
    "where": "Usada para perguntar sobre lugares, endereços, direções ou localização de objetos.",
    "when": "Usada para perguntar ou informar horários, datas, prazos e momentos.",
    "why": "Usada para perguntar o motivo ou a razão de alguma situação.",
    "who": "Usada para identificar ou perguntar sobre pessoas.",
    "how": "Usada para perguntar o modo como algo funciona, preços ('How much') ou quantidades ('How many').",
    "which": "Usada quando há opções limitadas para escolher entre uma coisa ou outra.",
    "reservation": "Usada em hotéis, restaurantes ou companhias aéreas para confirmar ou fazer uma reserva em seu nome.",
    "passport": "Usada no aeroporto, imigração e check-in internacional ao apresentar seu documento de viagem.",
    "gate": "Usada no aeroporto para localizar o portão de embarque do seu voo.",
    "luggage": "Usada ao despachar malas, retirar bagagens na esteira ou relatar extravio em viagens.",
    "baggage": "Usada em aeroportos e estações para se referir às malas e ao setor de retirada de bagagens.",
    "aisle": "Usada em aviões para escolher assento no corredor ('aisle seat') ou em supermercados para achar corredores de produtos.",
    "window": "Usada para pedir assento na janela em voos/ônibus ou se referir à janela de um ambiente.",
    "flight": "Usada em aeroportos e viagens para falar sobre horários, conexões, atrasos ou embarque de voo.",
    "ticket": "Usada ao comprar ou apresentar passagens de transporte ou ingressos para eventos e atrações.",
    "check": "Usada em restaurantes nos EUA para pedir a conta ('the check') ou em hotéis/aeroportos para fazer check-in.",
    "bill": "Usada principalmente no Reino Unido para pedir a conta no restaurante, ou para falar de faturas e notas.",
    "receipt": "Usada em lojas, caixas e restaurantes ao pedir o comprovante de pagamento ou nota fiscal.",
    "menu": "Usada em restaurantes e cafés para pedir ou consultar a lista de pratos e bebidas.",
    "napkin": "Usada em restaurantes e lanchonetes para pedir guardanapos ao atendente.",
    "table": "Usada na chegada a um restaurante para pedir uma mesa conforme o número de pessoas.",
    "party": "Usada na recepção de restaurantes para informar quantas pessoas estão no seu grupo ('party of two').",
    "straight": "Usada ao pedir ou dar direções na rua para indicar que se deve seguir em frente sem virar.",
    "corner": "Usada para indicar pontos de referência na cidade ('on the corner' = na esquina).",
    "left": "Usada para indicar direção à esquerda ou dizer que algo/alguém saiu ou foi deixado.",
    "right": "Usada para indicar direção à direita, confirmar que algo está certo ou dizer 'agora mesmo'.",
    "subway": "Usada nos EUA para se referir ao metrô ao pedir orientações de transporte urbano.",
    "fare": "Usada em táxis, ônibus e metrô para perguntar ou pagar o valor da tarifa da viagem.",
    "cash": "Usada no caixa de lojas e restaurantes para informar ou perguntar sobre pagamento em dinheiro vivo.",
    "card": "Usada para pagar com cartão de crédito/débito ou se referir a cartões de identificação/acesso.",
    "size": "Usada em lojas de roupas e calçados para pedir ou verificar o tamanho ideal (P, M, G).",
    "medicine": "Usada em farmácias e consultas médicas para pedir ou explicar o uso de remédios.",
    "pain": "Usada em consultas médicas ou emergências para descrever onde e como você sente dor.",
    "headache": "Usada em farmácias, trabalho ou consultas para avisar que está com dor de cabeça.",
    "meeting": "Usada no ambiente profissional para falar de reuniões de equipe, clientes ou agenda de trabalho.",
    "schedule": "Usada no trabalho, estudos e viagens para organizar horários, compromissos e cronogramas.",
    "experience": "Usada em entrevistas de emprego e conversas profissionais para falar da sua bagagem e vivência.",
    "strengths": "Usada em entrevistas de emprego para destacar seus pontos fortes e habilidades.",
    "weaknesses": "Usada em entrevistas de emprego para comentar pontos de melhoria profissional.",
    "actually": "Usada em conversas para corrigir suavemente uma ideia ou esclarecer o que realmente aconteceu ('na verdade').",
    "lost": "Usada em situações de aperto quando você se perdeu na cidade ou perdeu um objeto/documento.",
    "delayed": "Usada em aeroportos e estações quando um voo, trem ou ônibus está atrasado."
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

  function lookupWordMeaning(word, lesson) {
    const lower = word.toLowerCase();
    const keywords = lesson.keywords || [];
    const pronGuide = window.PRONUNCIATION_GUIDE || [];
    const falseFriends = window.FALSE_FRIENDS || [];

    const pronMatch = pronGuide.find(p => p.word.toLowerCase() === lower);
    const ffMatch = falseFriends.find(f => f.word.toLowerCase() === lower);

    const exactKw = keywords.find(k => (k.en || '').toLowerCase() === lower);
    if (exactKw) {
      return {
        pt: exactKw.pt,
        note: exactKw.note || null,
        falseFriend: ffMatch ? ffMatch.warn : null,
        pronRead: pronMatch ? pronMatch.read : null,
        pronNote: pronMatch ? pronMatch.note : null,
        isKeyword: true,
        kwPhrase: exactKw.en,
        kwPt: exactKw.pt
      };
    }

    const partKw = keywords.find(k => {
      const parts = (k.en || '').toLowerCase().split(/[\s/-]+/);
      return parts.includes(lower);
    });

    let dictPt = PT_DICTIONARY[lower] || null;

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

    const isProperName = /^[A-Z][a-z]+$/.test(word) && !dictPt && !partKw;

    return {
      pt: dictPt || (partKw ? `${partKw.pt} (em "${partKw.en}")` : (isProperName ? 'Nome próprio / lugar' : 'Termo aplicado ao contexto da aula')),
      note: partKw ? `Faz parte da expressão "${partKw.en}" (${partKw.pt}).` : null,
      falseFriend: ffMatch ? ffMatch.warn : null,
      pronRead: pronMatch ? pronMatch.read : null,
      pronNote: pronMatch ? pronMatch.note : null,
      isKeyword: Boolean(partKw),
      kwPhrase: partKw ? partKw.en : null,
      kwPt: partKw ? partKw.pt : null
    };
  }

  // Gera APENAS a explicação de em qual contexto a palavra pode ser usada (sem cena completa)
  function buildUsageContextExplanation(card, lesson) {
    const lower = card.key;
    const cat = lesson.category || 'Cotidiano';
    const title = lesson.title || '';

    if (USAGE_CONTEXT_HINTS[lower]) {
      return USAGE_CONTEXT_HINTS[lower];
    }

    if (card.isKeyword && card.kwPhrase && card.kwPhrase.toLowerCase() !== lower) {
      return `Vocabulário-chave usado no contexto de ${cat} ("${title}"), especialmente dentro da expressão "${card.kwPhrase}" para comunicar ideias práticas nessa situação.`;
    }

    if (card.isKeyword) {
      return `Palavra-chave essencial para situações de ${cat} ("${title}"), usada quando você precisa se comunicar com clareza nesse cenário real.`;
    }

    if (["i", "i'm", "i'd", "i'll", "i've", "my", "me", "myself"].includes(lower)) {
      return `Usada para falar de você mesmo, suas preferências, planos ou necessidades em qualquer conversa, inclusive em situações de ${cat}.`;
    }

    if (["you", "you're", "you'd", "you'll", "you've", "your", "yourself"].includes(lower)) {
      return `Usada para se dirigir diretamente ao interlocutor ao fazer perguntas, confirmar informações ou responder em contextos de ${cat}.`;
    }

    if (["we", "we're", "we'll", "we've", "our", "us"].includes(lower)) {
      return `Usada quando você fala em nome de um grupo, família ou equipe em situações como ${cat}.`;
    }

    if (["a", "an", "the", "this", "that", "these", "those"].includes(lower)) {
      return `Palavra de apoio usada antes de substantivos para especificar ou apontar objetos, pessoas ou lugares no dia a dia.`;
    }

    if (["in", "on", "at", "to", "from", "for", "with", "without", "about", "near", "between"].includes(lower)) {
      return `Preposição usada para conectar informações de lugar, tempo, destino ou companhia em frases práticas de ${cat}.`;
    }

    if (["and", "or", "but", "so", "because", "if"].includes(lower)) {
      return `Conector usado para ligar ideias, explicar motivos, dar alternativas ou justificar respostas em uma conversa natural.`;
    }

    return `Usada em conversas práticas no contexto de ${cat} ("${title}") para construir frases naturais e objetivas em inglês.`;
  }

  function extractSceneFlashcards(lesson) {
    const dialogue = lesson.dialogue || [];
    const sceneLines = [];

    dialogue.forEach((turn, idx) => {
      if (turn.en) {
        sceneLines.push({ en: turn.en, turnIndex: idx });
      }
      if (Array.isArray(turn.options)) {
        const correctOpt = turn.options.find(o => o.correct);
        if (correctOpt && correctOpt.en) {
          sceneLines.push({ en: correctOpt.en, turnIndex: idx });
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
            pronNote: meta.pronNote,
            isKeyword: meta.isKeyword,
            kwPhrase: meta.kwPhrase,
            isStopword: STOPWORDS.has(key) && !meta.isKeyword,
            occurrences: 1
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
          <h2>🃏 Flashcards</h2>
          <p class="muted-sm">Esta aula ainda não possui vocabulário cadastrado.</p>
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
    const usageExplanation = buildUsageContextExplanation(card, lesson);

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row" style="flex-wrap:wrap;">
          <div>
            <h2>🃏 Flashcards — Carta de Baralho</h2>
            <p class="muted-sm">
              Clique diretamente na carta para virar e conferir o significado atrás.
            </p>
          </div>
          <div class="fc-filter-group">
            <button type="button" class="btn-ghost-sm ${!deckState.onlyKeyVocab ? 'active' : ''}" id="fc-mode-all">
              Todas (${deckState.cards.length})
            </button>
            <button type="button" class="btn-ghost-sm ${deckState.onlyKeyVocab ? 'active' : ''}" id="fc-mode-key">
              Vocabulário Principal
            </button>
          </div>
        </div>

        <!-- Barra de progresso do baralho -->
        <div class="fc-progress-wrap">
          <div class="fc-progress-meta">
            <span>Carta <strong>${deckState.currentIndex + 1}</strong> de <strong>${visibleCards.length}</strong></span>
            <span>Dominadas: <strong>${masteredCount}/${visibleCards.length}</strong> (${pct}%)</span>
          </div>
          <div class="fc-progress-track">
            <div class="fc-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <!-- WORKBENCH 3 COLUNAS: EXPLICAÇÃO DE USO (ESQUERDA) | CARTA DE BARALHO (CENTRO) | BOTÕES (DIREITA) -->
        <div class="fc-workbench">
          <!-- COLUNA ESQUERDA: APENAS EXPLICAÇÃO DE CONTEXTO DE USO -->
          <aside class="fc-usage-panel" aria-label="Contexto de uso da palavra">
            <div class="fc-usage-title">💡 Contexto de Uso</div>
            <p class="fc-usage-text">${escapeHtml(usageExplanation)}</p>

            ${(card.pronRead || card.note || card.falseFriend) ? `
              <div class="fc-usage-notes">
                ${card.pronRead ? `<div class="fc-note-item pron">🗣️ <strong>Pronúncia:</strong> "${escapeHtml(card.pronRead)}"${card.pronNote ? ` (${escapeHtml(card.pronNote)})` : ''}</div>` : ''}
                ${card.note ? `<div class="fc-note-item tip">📌 ${escapeHtml(card.note)}</div>` : ''}
                ${card.falseFriend ? `<div class="fc-note-item warn">⚠️ ${escapeHtml(card.falseFriend)}</div>` : ''}
              </div>
            ` : ''}
          </aside>

          <!-- COLUNA CENTRAL: CARTA DE BARALHO (PALAVRA EMBAIXO / SIGNIFICADO ATRÁS) -->
          <div class="fc-card-stage">
            <div
              class="fc-playing-card ${deckState.flipped ? 'is-flipped' : ''} ${isMastered ? 'is-mastered' : ''}"
              id="fc-flip-card"
              tabindex="0"
              role="button"
              aria-label="Carta de flashcard. Clique para virar automaticamente."
            >
              <!-- FRENTE DA CARTA -->
              <div class="fc-face fc-front">
                <div class="fc-card-top-row">
                  <div class="fc-corner-pip">
                    <span>EN</span>
                    <span class="pip-suit">${card.isKeyword ? '★' : '♠'}</span>
                  </div>
                  <div class="fc-card-audio-mini" data-no-flip="1">
                    <button type="button" class="btn-card-mini" id="fc-btn-speak" title="Ouvir pronúncia">🔊</button>
                    <button type="button" class="btn-card-mini" id="fc-btn-slow" title="Ouvir devagar">🐢</button>
                  </div>
                </div>

                <div class="fc-card-emblem">
                  <div class="fc-suit-center">${card.isKeyword ? '⭐' : '🃏'}</div>
                  ${isMastered
                    ? '<span class="fc-status-pill ok">✅ Já sei</span>'
                    : (isReview ? '<span class="fc-status-pill warn">🟠 Revisar</span>' : '')}
                </div>

                <!-- PALAVRA EMBAIXO -->
                <div class="fc-front-bottom">
                  <div class="fc-word-bottom">${escapeHtml(card.word)}</div>
                  <div class="fc-tap-hint">Toque na carta para virar</div>
                </div>
              </div>

              <!-- VERSO DA CARTA (ATRÁS: SIGNIFICADO) -->
              <div class="fc-face fc-back">
                <div class="fc-card-top-row">
                  <div class="fc-corner-pip">
                    <span>PT</span>
                    <span class="pip-suit">★</span>
                  </div>
                  <div class="fc-card-audio-mini" data-no-flip="1">
                    <button type="button" class="btn-card-mini" id="fc-btn-speak-back" title="Ouvir palavra em inglês">🔊</button>
                    <button type="button" class="btn-card-mini" id="fc-btn-fav" title="Salvar no caderno">
                      ${isFav ? '🔖' : '☆'}
                    </button>
                  </div>
                </div>

                <div class="fc-back-center">
                  <div class="fc-meaning-tag">Significado</div>
                  <div class="fc-meaning-back">${escapeHtml(card.pt)}</div>
                </div>

                <div class="fc-back-bottom-row">
                  <span class="fc-tap-hint" style="color:#94a3b8;">Toque para voltar</span>
                  <div class="fc-corner-pip inverted">
                    <span>PT</span>
                    <span class="pip-suit">★</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- COLUNA DIREITA: BOTÕES ANTERIOR, PRÓXIMO, PRATICAR DE NOVO E JÁ SEI -->
          <aside class="fc-actions-panel" aria-label="Controles do baralho">
            <div class="fc-nav-pair">
              <button type="button" class="btn-fc-nav" id="fc-prev" ${deckState.currentIndex === 0 ? 'disabled' : ''}>
                ← Anterior
              </button>
              <button type="button" class="btn-fc-nav" id="fc-next">
                Próximo →
              </button>
            </div>
            <button type="button" class="btn-fc-again" id="fc-mark-again">
              🟠 Praticar de novo
            </button>
            <button type="button" class="btn-fc-know" id="fc-mark-know">
              ✅ Já sei!
            </button>
          </aside>
        </div>

        ${masteredCount === visibleCards.length ? `
          <div class="callout success" style="margin-top:18px; margin-bottom:0; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
            <div>
              <div class="callout-title">🎉 Excelente! Você dominou todas as ${visibleCards.length} cartas desta aula!</div>
              <p class="muted-sm">Agora avance para descobrir a gramática e os detalhes culturais.</p>
            </div>
            <button type="button" class="btn-primary-sm" id="fc-go-stage2">Continuar para Etapa 2 →</button>
          </div>
        ` : ''}
      </div>
    `;

    // Clique na carta vira automaticamente (sem botão virar)
    const flipCard = document.getElementById('fc-flip-card');
    flipCard.addEventListener('click', (e) => {
      if (e.target.closest('[data-no-flip]')) return;
      deckState.flipped = !deckState.flipped;
      renderStage(lesson, container, ctx);
    });

    document.getElementById('fc-btn-speak').addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.speakText(card.word);
    });

    const speakBackBtn = document.getElementById('fc-btn-speak-back');
    if (speakBackBtn) {
      speakBackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.speakText(card.word);
      });
    }

    document.getElementById('fc-btn-slow').addEventListener('click', (e) => {
      e.stopPropagation();
      ctx.speakText(card.word, { rate: 0.72 });
    });

    const favBtn = document.getElementById('fc-btn-fav');
    if (favBtn) {
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        ctx.toggleFavorite({
          en: card.word,
          pt: `${card.pt} — ${usageExplanation}`,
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

    const goStage2Btn = document.getElementById('fc-go-stage2');
    if (goStage2Btn) {
      goStage2Btn.addEventListener('click', () => ctx.goToNextStage());
    }
  }

  return {
    renderStage
  };
})();
