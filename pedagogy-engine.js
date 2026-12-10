// FalaFácil Academy — Motor Pedagógico Inteligente (Explicações Profundas para as 65 Aulas)
window.PedagogyEngine = (function () {
  const CATEGORY_INSIGHTS = {
    "Social": {
      objective: "Quebrar o gelo, apresentar-se com naturalidade e manter uma conversa inicial fluida sem depender de tradução literal.",
      culture: "Em países de língua inglesa, cumprimentos como 'How are you?' ou 'How's it going?' funcionam muitas vezes como um 'Oi, tudo bem?' rápido — não exigem um relato longo, mas abrem espaço para devolver a pergunta com 'How about you?'.",
      register: "Neutro / Amigável"
    },
    "Na Rua": {
      objective: "Pedir ajuda, compreender pontos de referência e seguir direções urbanas sem entrar em pânico quando a resposta vier rápida.",
      culture: "Antes de fazer uma pergunta a um desconhecido na rua, comece sempre com 'Excuse me' (Com licença). Em inglês, ir direto ao assunto sem 'Excuse me' pode soar brusco.",
      register: "Educado / Direto"
    },
    "Cafeteria": {
      objective: "Fazer pedidos personalizados (tamanho, temperatura, acompanhamento) e pagar no balcão com agilidade.",
      culture: "Em cafeterias nos EUA e Canadá, o atendente costuma perguntar 'For here or to go?' (Para comer aqui ou para viagem?) e pedir seu nome para chamar quando o pedido ficar pronto.",
      register: "Casual / Cotidiano"
    },
    "Socorro": {
      objective: "Comunicar emergências, perda de documentos ou necessidade de ajuda imediata com clareza absoluta.",
      culture: "Em situações críticas, frases curtas e diretas ('I lost my passport', 'I need help', 'Call 911 / 999') são mais eficazes do que explicações longas.",
      register: "Urgente / Direto"
    },
    "Supermercado": {
      objective: "Localizar produtos nos corredores, perguntar preços e escolher a forma de pagamento no caixa.",
      culture: "Nos EUA, o preço na prateleira geralmente NÃO inclui o imposto estadual (sales tax), que é somado apenas no caixa. Além disso, muitos caixas são self-checkout.",
      register: "Cotidiano / Prático"
    },
    "Aeroporto": {
      objective: "Navegar pelo check-in, despacho de bagagem, raio-X, portão de embarque e procedimentos a bordo sem depender de terceiros.",
      culture: "Tenha passaporte e cartão de embarque sempre à mão. Palavras como 'aisle' (corredor, pronuncia-se 'áil') e 'overhead bin' (bagageiro superior) aparecem em quase todo voo.",
      register: "Padrão Internacional"
    },
    "Imigração": {
      objective: "Responder às perguntas do oficial de imigração sobre motivo da viagem, tempo de estadia, hospedagem e vínculo profissional com segurança.",
      culture: "Oficiais de imigração valorizam respostas objetivas, calmas e verdadeiras. Responda exatamente ao que foi perguntado, sem nervosismo ou excesso de detalhes não solicitados.",
      register: "Formal / Objetivo"
    },
    "Transporte": {
      objective: "Pegar táxi, Uber, metrô ou ônibus, confirmar destinos, linhas e tarifas sem errar o trajeto.",
      culture: "No metrô, preste atenção nas direções 'Uptown / Downtown' ou no nome da estação final da linha. No Uber/táxi, confirmar o nome do motorista e o destino evita qualquer desvio.",
      register: "Prático / Urbano"
    },
    "Hotel": {
      objective: "Realizar check-in, solicitar itens extras no quarto, resolver pequenos problemas de acomodação e fazer check-out.",
      culture: "Em hotéis internacionais, é padrão pedirem um cartão de crédito no check-in para caução (incidental hold), mesmo quando a diária já foi paga antecipadamente.",
      register: "Educado / Hospitalidade"
    },
    "Turismo": {
      objective: "Comprar ingressos, verificar horários de funcionamento, descontos e regras de visitação.",
      culture: "Muitos museus e atrações oferecem entrada gratuita ou com desconto em horários específicos ou para estudantes/idosos — perguntar 'Are there any discounts?' sempre vale a pena.",
      register: "Neutro / Turístico"
    },
    "Conectividade": {
      objective: "Comprar chip internacional (SIM card / eSIM), pedir senha de Wi-Fi e resolver problemas de conexão.",
      culture: "Ao soletrar senhas ou e-mails, lembre-se: '@' fala-se 'at', '.' fala-se 'dot' e letras maiúsculas são 'capital letters'.",
      register: "Técnico / Cotidiano"
    },
    "Restaurante": {
      objective: "Pedir mesa, entender o cardápio, fazer pedidos personalizados, informar restrições alimentares e pedir a conta.",
      culture: "Nos EUA e Canadá, a gorjeta (tip) de 15% a 20% faz parte da remuneração do garçom. Para chamar a conta, diga 'Could we have the check, please?' (EUA) ou 'the bill' (UK).",
      register: "Educado / Social"
    },
    "Alimentação": {
      objective: "Fazer pedidos rápidos em fast-food, drive-thru e aplicativos de entrega.",
      culture: "No drive-thru, o áudio do interfone pode ser rápido: use estruturas diretas como 'Can I get a number 2 meal with a Coke, please?'.",
      register: "Informal / Ágil"
    },
    "Loja": {
      objective: "Pedir tamanhos, experimentar roupas no provador, perguntar sobre promoções e finalizar compras.",
      culture: "Quando um vendedor pergunta 'Can I help you find anything?', responder 'I'm just browsing, thanks' (Estou só dando uma olhada, obrigado) é a forma mais educada de continuar olhando livremente.",
      register: "Amigável / Comercial"
    },
    "Farmácia": {
      objective: "Descrever sintomas físicos com precisão, pedir medicamentos sem receita e entender posologia.",
      culture: "Em farmácias americanas (CVS, Walgreens), medicamentos básicos ficam nas prateleiras (over-the-counter), mas o farmacêutico no balcão (pharmacy counter) orienta gratuitamente sobre sintomas.",
      register: "Claro / Saúde"
    },
    "Pós-venda": {
      objective: "Solicitar troca, reembolso (refund) ou relatar defeitos em produtos com firmeza e educação.",
      culture: "Guarde sempre o recibo ('receipt', pronuncia-se 'rissít'). Em lojas grandes nos EUA, devoluções dentro do prazo costumam ser aceitas sem burocracia.",
      register: "Firme / Educado"
    },
    "Dia a Dia": {
      objective: "Dominar o 'Small Talk' (conversa leve sobre clima, fim de semana e rotina) para criar conexão genuína.",
      culture: "Falar sobre o clima ('It's hot today!', 'Looks like rain') não é falta de assunto — é a ponte social padrão antes de entrar em temas mais profundos.",
      register: "Casual / Natural"
    },
    "Amigos": {
      objective: "Fazer convites, combinar horários, aceitar ou recusar compromissos com leveza.",
      culture: "Em vez de um 'No, I can't' seco, nativos suavizam recusas com 'I'd love to, but I'm tied up on Friday. How about next week?'.",
      register: "Informal / Amigável"
    },
    "Trabalho": {
      objective: "Comunicar-se com clareza em reuniões, alinhar prazos, delegar tarefas e escrever mensagens profissionais.",
      culture: "No ambiente corporativo em inglês, objetividade e cortesia andam juntas: use 'Could you...', 'Let's make sure...', e 'I'll follow up on that'.",
      register: "Profissional / Corporativo"
    },
    "Chamadas": {
      objective: "Atender ligações, pedir para falar com alguém, deixar recados e lidar com sinal ruim.",
      culture: "Ao telefone, não se diz 'I am João' — diz-se 'This is João speaking' ou 'Hi, it's João'.",
      register: "Profissional / Telefônico"
    },
    "Emergências": {
      objective: "Reagir imediatamente a acidentes, furtos ou emergências médicas.",
      culture: "Nos EUA/Canadá o número universal de emergência é 911; no Reino Unido é 999; na União Europeia é 112.",
      register: "Urgente / Crítico"
    },
    "Entrevista": {
      objective: "Apresentar sua trajetória, pontos fortes, pontos de melhoria e motivação com segurança e vocabulário estratégico.",
      culture: "Em entrevistas internacionais, use exemplos concretos de resultados (método STAR: Situação, Tarefa, Ação, Resultado) e transforme fraquezas em áreas de evolução ativa.",
      register: "Profissional / Executivo"
    },
    "Trânsito": {
      objective: "Alugar veículos, entender regras de trânsito, combustível e sinalização.",
      culture: "Nos EUA, gasolina é vendida por galão (1 galão ≈ 3,8 litros) e as distâncias são medidas em milhas (1 milha ≈ 1,6 km).",
      register: "Prático / Direto"
    },
    "Polícia": {
      objective: "Manter a calma em abordagens de trânsito, apresentar documentos e responder com respeito.",
      culture: "Nos EUA, se for parado pela polícia no carro, permaneça dentro do veículo, mantenha as mãos visíveis no volante e aguarde o policial pedir os documentos antes de abrir o porta-luvas.",
      register: "Formal / Respeitoso"
    },
    "Moradia": {
      objective: "Negociar aluguel, check-in em Airbnb e relatar problemas de manutenção doméstica.",
      culture: "Verifique sempre o que está incluso no aluguel ('utilities included': água, luz, internet) e fotografe o imóvel na entrada.",
      register: "Neutro / Contratual"
    },
    "Finanças": {
      objective: "Abrir contas, fazer câmbio, contestar cobranças e entender taxas bancárias.",
      culture: "Diferencie 'checking account' (conta corrente) de 'savings account' (poupança) e pergunte sempre sobre 'wire transfer fees' ou 'exchange rates'.",
      register: "Formal / Financeiro"
    },
    "Bem-estar": {
      objective: "Matricular-se em academias, agendar serviços pessoais e especificar preferências de corte ou treino.",
      culture: "Em barbearias e salões nos EUA, descreva o corte em medidas ('a trim on top', 'fade on the sides') e lembre-se da gorjeta de 15% a 20%.",
      register: "Cotidiano / Pessoal"
    },
    "Networking": {
      objective: "Conectar-se em eventos, apresentar seu projeto em 30 segundos (elevator pitch) e trocar contatos profissionais.",
      culture: "Perguntar 'What brings you to this event?' é uma das melhores aberturas em conferências e eventos.",
      register: "Profissional / Social"
    },
    "Suporte": {
      objective: "Abrir chamados técnicos, exigir cumprimento de garantia e resolver cobranças indevidas.",
      culture: "Mantenha tom calmo e objetivo; frases como 'I'd like to escalate this issue' destravam atendimentos travados.",
      register: "Assertivo / Profissional"
    },
    "Opiniões": {
      objective: "Expressar pontos de vista complexos, concordar parcialmente e argumentar com elegância.",
      culture: "Em debates em inglês, validar o ponto do outro antes de discordar ('That's a fair point, though...') demonstra alto nível de fluência.",
      register: "Avançado / Analítico"
    },
    "Phrasal Verbs": {
      objective: "Substituir verbos formais de origem latina pelos phrasal verbs que os nativos realmente usam no dia a dia.",
      culture: "Nativos raramente dizem 'postpone the meeting' na fala cotidiana — eles dizem 'put off the meeting'. Dominar phrasal verbs muda completamente a naturalidade do seu inglês.",
      register: "Natural / Idiomático"
    },
    "Fala Natural": {
      objective: "Compreender e produzir reduções reais (gonna, wanna, gotta, should've, could've) sem soar artificial.",
      culture: "Essas formas são padrão na fala rápida de nativos, mas nunca devem ser usadas em e-mails formais ou contratos escritos (onde se usa 'going to', 'should have', etc.).",
      register: "Coloquial / Nativo"
    },
    "Contrações": {
      objective: "Dominar auxiliares negativos e modais contraídos para entender filmes, séries e reuniões rápidas.",
      culture: "O ouvido brasileiro costuma esperar cada palavra separada; treinar blocos sonoros como 'wouldn't've' elimina o bloqueio auditivo.",
      register: "Conversacional"
    },
    "Tom e Contexto": {
      objective: "Calibrar o nível de formalidade entre amigos, colegas de trabalho e executivos.",
      culture: "Saber alternar entre 'Can you send me that?' (colega) e 'Would you mind sending that over when you have a moment?' (diretor/cliente) é marca de fluência.",
      register: "Adaptativo"
    },
    "Negociação": {
      objective: "Negociar prazos, escopo e valores usando expressões estratégicas sem gerar atrito.",
      culture: "Negociações em inglês evitam negativas secas ('No, we can't') e preferem trocas condicionais ('If we adjust the timeline, we can meet that budget').",
      register: "Executivo / Estratégico"
    },
    "Viagem Avançada": {
      objective: "Resolver voos cancelados, perda de conexão e remarcações urgentes no balcão da companhia aérea.",
      culture: "Em cancelamentos, peça proativamente para ser reacomodado no próximo voo disponível ('Can you put me on the next available flight?') ou em companhia parceira.",
      register: "Assertivo / Viagem"
    },
    "Saúde Avançada": {
      objective: "Comunicar histórico médico, alergias e sintomas detalhados em hospitais e pronto-socorros.",
      culture: "Tenha sempre anotado em inglês suas alergias ('I'm allergic to...') e medicamentos de uso contínuo.",
      register: "Crítico / Médico"
    },
    "Contratos": {
      objective: "Interpretar e discutir cláusulas, prazos de aviso prévio, confidencialidade e termos contratuais.",
      culture: "Termos como 'fine print' (letras miúdas), 'breach of contract' (quebra de contrato) e 'binding' (vinculante) são essenciais antes de assinar qualquer acordo.",
      register: "Jurídico / Corporativo"
    },
    "Argumentação": {
      objective: "Construir argumentos persuasivos com nuances, metáforas e conectores avançados.",
      culture: "Expressões idiomáticas como 'boils down to', 'double-edged sword' e 'grain of salt' sintetizam ideias complexas em poucas palavras.",
      register: "Avançado / Retórico"
    },
    "Storytelling": {
      objective: "Contar histórias, experiências marcantes e acontecimentos passados prendendo a atenção do ouvinte.",
      culture: "Alternar o tempo passado com marcadores de ritmo ('Out of nowhere...', 'Long story short...') torna a narrativa envolvente.",
      register: "Expressivo / Nativo"
    }
  };

  function detectFormulas(lesson) {
    const formulas = [];
    const allEn = (lesson.phrases || []).map(p => p.en).join(" || ");

    if (/I'd like|Would you like/i.test(allEn)) {
      formulas.push({
        pattern: "I'd like + [substantivo / to + verbo]",
        explain: "Contração de 'I would like' (Eu gostaria). É a forma mais elegante e universal para fazer pedidos sem soar exigente como 'I want'."
      });
    }
    if (/Can I|Could I|May I/i.test(allEn)) {
      formulas.push({
        pattern: "Can I / Could I / May I + [verbo]?",
        explain: "Escala de polidez para pedir algo: 'Can I' (dia a dia), 'Could I' (mais educado), 'May I' (formal/restaurantes/hotéis). Nunca traduza 'Me dá...' ao pé da letra."
      });
    }
    if (/Where is|Where's|How do I get/i.test(allEn)) {
      formulas.push({
        pattern: "Where is + [lugar]? / How do I get to + [destino]?",
        explain: "Use 'Where is...' para localizar algo próximo e 'How do I get to...' quando quiser saber o caminho ou transporte até um destino."
      });
    }
    if (/How much|How many/i.test(allEn)) {
      formulas.push({
        pattern: "How much (preço / incontável) vs. How many (plural contável)",
        explain: "Use 'How much is this?' para preços e coisas incontáveis (água, tempo, dinheiro). Use 'How many' para itens contáveis (ingressos, malas, dias)."
      });
    }
    if (/I'm .*ing|are .*ing|is .*ing/i.test(allEn)) {
      formulas.push({
        pattern: "Sujeito + am/is/are + Verbo-ING",
        explain: "Indica uma ação acontecendo agora ('I'm looking for...') ou um plano já confirmado para o futuro próximo ('I'm staying for five days')."
      });
    }
    if (/gonna|wanna|gotta|should've|could've|would've/i.test(allEn)) {
      formulas.push({
        pattern: "Reduções Naturais: gonna / wanna / gotta / should've",
        explain: "Na fala real, 'going to' vira 'gonna', 'want to' vira 'wanna', e 'should have' soa como 'shoulda' (escrito 'should've', nunca 'should of')."
      });
    }
    if (lesson.level === 7 || /look for|give up|turn on|find out|figure out|follow up|put off/i.test(allEn)) {
      formulas.push({
        pattern: "Verbo + Partícula = Phrasal Verb (Novo Significado)",
        explain: "A partícula (up, out, off, for, after) transforma o sentido do verbo base. Aprenda o bloco inteiro como uma única unidade de sentido."
      });
    }
    if (formulas.length < 2) {
      formulas.push({
        pattern: "Ordem Direta em Inglês: Sujeito + Verbo + Complemento",
        explain: "Diferente do português, o inglês raramente omite o sujeito ('I', 'you', 'it') e coloca os adjetivos sempre ANTES do substantivo (ex.: 'window seat', 'credit card')."
      });
    }
    return formulas.slice(0, 4);
  }

  function findLessonPronunciationNotes(lesson) {
    const textBlob = [
      ...(lesson.keywords || []).map(k => k.en),
      ...(lesson.phrases || []).map(p => p.en),
      ...(lesson.dialogue || []).map(d => d.en)
    ].join(" ").toLowerCase();

    const guide = window.PRONUNCIATION_GUIDE || [];
    const matched = guide.filter(item => {
      const escaped = item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp('\\b' + escaped + '\\b', 'i').test(textBlob);
    });

    const falseFriends = (window.FALSE_FRIENDS || []).filter(ff => {
      return new RegExp('\\b' + ff.word + '\\b', 'i').test(textBlob);
    });

    return { matched, falseFriends };
  }

  function explainPhraseGrammar(phrase, lesson) {
    const en = phrase.en || "";
    const notes = [];
    if (phrase.tip) notes.push(`💡 <strong>Dica do Professor:</strong> ${phrase.tip}`);

    if (/'s\b/.test(en)) {
      notes.push("🔤 <strong>Contração ('s):</strong> Na fala natural, nativos contraem 'is' ou 'has' para manter o ritmo fluido da frase.");
    } else if (/n't\b/.test(en)) {
      notes.push("🚫 <strong>Negação contraída (n't):</strong> Formas como <em>don't, didn't, can't, wouldn't</em> são o padrão na conversação.");
    } else if (/'d\b/.test(en)) {
      notes.push("✨ <strong>Contração ('d):</strong> Equivale a <em>would</em> (como em <em>I'd like</em> = eu gostaria) ou <em>had</em>.");
    } else if (/'ll\b/.test(en)) {
      notes.push("⚡ <strong>Futuro imediato ('ll):</strong> Contração de <em>will</em> — usada para decisões tomadas na hora da fala (ex.: <em>I'll have...</em>).");
    }

    if (/\b(in|on|at)\b/i.test(en)) {
      notes.push("📍 <strong>Preposição em foco:</strong> Observe como <em>in</em> (dentro/cidades/meses), <em>on</em> (superfícies/dias/transporte) e <em>at</em> (pontos específicos/horas) ancoram o contexto.");
    }

    const register = lesson.level >= 8 ? "Avançado / Nativo" : (lesson.level >= 5 ? "Profissional / Intermediário" : "Essencial / Cotidiano");
    notes.push(`🎯 <strong>Nível de Registro:</strong> ${register}`);
    return notes;
  }

  function buildLessonMasterclass(lesson) {
    const catInfo = CATEGORY_INSIGHTS[lesson.category] || {
      objective: `Dominar o vocabulário, as estruturas e a conversação real no tema "${lesson.title}".`,
      culture: "Ouça cada frase três vezes: primeiro acompanhando o texto, depois repetindo em voz alta (shadowing) e por fim sem olhar a tradução.",
      register: "Prático / Conversacional"
    };

    const formulas = detectFormulas(lesson);
    const { matched: pronNotes, falseFriends } = findLessonPronunciationNotes(lesson);

    return {
      objective: catInfo.objective,
      culture: catInfo.culture,
      register: catInfo.register,
      proTip: lesson.proTip || null,
      formulas,
      pronNotes,
      falseFriends
    };
  }

  return {
    buildLessonMasterclass,
    explainPhraseGrammar
  };
})();
