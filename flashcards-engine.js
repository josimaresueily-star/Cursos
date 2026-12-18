// FalaFácil Academy v4.8 — Motor de Flashcards com imagem (347 palavras-chave + camada 2 nível 1: 53 cartões curados das cenas 1–8) e Nome Sobreposto
window.FlashcardsEngine = (function () {
  const IMAGE_BASE_PATH = 'assets/images/flashcards';

  // Mapeamento de nomes de apoio para a Cena 1
  const SCENE_1_FILE_HINTS = {
    0: ['name.png', '01_name.png'],
    1: ['meet.png', '02_meet.png'],
    2: ['pleasure.png', '03_pleasure.png'],
    3: ['live.png', '04_live.png'],
    4: ['work.png', '05_work.png'],
    5: ['technology.png', '06_technology.png'],
    6: ['learning.png', '07_learning.png'],
    7: ['living.png', '08_living.png']
  };

  // Vocabulário curado exclusivo das 65 cenas (Módulos 1, 2 e 3)
  const SCENE_VOCABULARY = {
    1: [["name", "nome"], ["meet", "conhecer / encontrar"], ["pleasure", "prazer"], ["live", "morar / viver"], ["work", "trabalhar"], ["technology", "tecnologia"], ["learning", "aprendendo"], ["living", "sustento / profissão"]],
    2: [["keep in touch", "manter contato"], ["exchange", "trocar"], ["number", "número"], ["phone", "telefone"], ["handle", "arroba / usuário"], ["add", "adicionar"], ["work", "trabalho"], ["send", "enviar"], ["message", "mensagem"], ["tonight", "hoje à noite"]],
    3: [["excuse me", "com licença"], ["lost", "perdido"], ["bother", "incomodar"], ["find", "encontrar"], ["subway", "metrô"], ["station", "estação"], ["street", "rua"], ["turn left", "virar à esquerda"], ["corner", "esquina"], ["far", "longe"], ["nearby", "por perto"], ["restaurant", "restaurante"], ["suggestions", "sugestões"], ["across", "em frente"]],
    4: [["map", "mapa"], ["easiest", "mais fácil"], ["way", "caminho / jeito"], ["walk", "caminhar"], ["line", "linha"], ["on foot", "a pé"], ["minutes", "minutos"], ["ATM", "caixa eletrônico"], ["nearby", "por perto"], ["coffee shop", "cafeteria"], ["direction", "direção"]],
    5: [["museum", "museu"], ["straight", "reto / em frente"], ["keep going", "continuar andando"], ["through", "por dentro / através"], ["park", "parque"], ["over", "por cima"], ["bridge", "ponte"], ["turn right", "virar à direita"], ["follow", "seguir"], ["river", "rio"], ["blocks", "quarteirões"], ["hotel", "hotel"], ["corner", "esquina"], ["next to", "ao lado de"], ["bank", "banco"]],
    6: [["medium", "médio"], ["coffee", "café"], ["milk", "leite"], ["sugar", "açúcar"], ["for here", "para comer aqui"], ["to go", "para viagem"], ["warm up", "esquentar"], ["croissant", "croissant"], ["pay", "pagar"], ["card", "cartão"], ["receipt", "recibo"]],
    7: [["express", "expresso"], ["train", "trem"], ["platform", "plataforma"], ["catch", "entender / captar"], ["basic", "básico"], ["speak", "falar"], ["slower", "mais devagar"], ["straight", "reto"], ["turn left", "virar à esquerda"], ["write down", "anotar"], ["understand", "entender"], ["on foot", "a pé"], ["trip", "viagem"], ["patience", "paciência"]],
    8: [["find", "encontrar"], ["bread", "pão"], ["rice", "arroz"], ["aisle", "corredor"], ["right", "direita"], ["how much", "quanto custa"], ["water", "água"], ["dollars", "dólares"], ["bag", "sacola"], ["pay", "pagar"], ["credit card", "cartão de crédito"], ["sign", "assinar"]],
    9: [["Check-in e Embarque: ticket", "passagem"], ["passport", "passaporte"], ["check in", "fazer check-in / despachar"], ["luggage", "bagagem"], ["carry-on", "bagagem de mão"], ["window seat", "assento na janela"], ["gate", "portão de embarque"], ["flight", "voo"], ["on time", "no horário"], ["repeat", "repetir"], ["straight", "reto"], ["follow", "seguir"], ["signs", "placas"], ["trip", "viagem"]],
    10: [["aboard", "a bordo"], ["stow", "guardar"], ["carry-on", "bagagem de mão"], ["overhead bin", "bagageiro superior"], ["fasten", "apertar"], ["seatbelt", "cinto de segurança"], ["bag", "mala"], ["airplane mode", "modo avião"], ["drink", "beber"], ["flight", "voo"], ["water", "água"], ["landed", "pousou"], ["connecting flight", "voo de conexão"], ["final stop", "destino final"], ["baggage claim", "retirada de bagagens"], ["downstairs", "andar de baixo"], ["taxi", "táxi"], ["outside", "lá fora"]],
    11: [["Guichê e Motivo: wait", "esperar"], ["behind", "atrás"], ["yellow", "amarela"], ["line", "fila"], ["next", "próximo"], ["passport", "passaporte"], ["purpose", "propósito / motivo"], ["visit", "visita"], ["business", "negócios"], ["pleasure", "lazer"], ["vacation", "férias"], ["staying", "ficando / hospedado"], ["days", "dias"], ["hotel", "hotel"]],
    12: [["Estadia e Destino: coming from", "vindo de"], ["return", "volta / retorno"], ["tickets", "passagens"], ["days", "dias"], ["final", "final"], ["destination", "destino"], ["stay", "ficar / hospedar-se"], ["friend", "amigo"], ["house", "casa"], ["traveling", "viajando"], ["alone", "sozinho"], ["husband", "marido"], ["currency", "dinheiro / moeda"], ["carrying", "carregando"], ["dollars", "dólares"]],
    13: [["take", "levar"], ["hotel", "hotel"], ["open", "abrir"], ["trunk", "porta-malas"], ["luggage", "bagagem"], ["staying", "ficando"], ["town", "cidade"], ["vacation", "férias"], ["traffic", "trânsito"], ["minutes", "minutos"], ["turn on", "ligar"], ["AC", "ar-condicionado"], ["dollars", "dólares"], ["stop", "parar"], ["keep", "ficar com"], ["change", "troco"]],
    14: [["reservation", "reserva"], ["room", "quarto"], ["ready", "pronto"], ["passport", "passaporte"], ["floor", "andar"], ["password", "senha"], ["breakfast", "café da manhã"], ["key card", "cartão-chave"], ["extra", "extras"], ["towels", "toalhas"], ["later", "mais tarde"], ["stay", "estadia"]],
    15: [["museum", "museu"], ["ticket", "ingresso"], ["student", "estudante"], ["discount", "desconto"], ["dollars", "dólares"], ["pay", "pagar"], ["card", "cartão"], ["audio guide", "audioguia"], ["close", "fechar"], ["entrance", "entrada"], ["left", "esquerda"]],
    16: [["local", "local"], ["SIM card", "chip de celular"], ["prepaid", "pré-pago"], ["data", "dados móveis / internet"], ["included", "incluído"], ["tourist", "turístico"], ["high-speed", "alta velocidade"], ["coverage", "cobertura"], ["country", "país"], ["unlocked", "desbloqueado"], ["activate", "ativar"], ["scan", "escanear"], ["travel", "viagem"], ["adapter", "adaptador"], ["charger", "carregador"], ["outlets", "tomadas"]],
    17: [["Chegada e Bebidas: wait", "aguardar"], ["seated", "acomodado"], ["party", "grupo / mesa"], ["table", "mesa"], ["menus", "cardápios"], ["drink", "beber"], ["first", "primeiro"], ["bring", "trazer"], ["napkin", "guardanapo"], ["recommend", "recomendar"], ["homemade", "artesanal / caseira"], ["pasta", "massa"], ["favorite", "favorita"], ["delicious", "delicioso"]],
    18: [["Fazendo o Pedido: ready", "pronto"], ["order", "pedir / pedido"], ["few", "alguns"], ["minutes", "minutos"], ["tap water", "água da torneira"], ["fish", "peixe"], ["friend", "amigo"], ["steak", "bife"], ["choices", "escolhas"], ["cooked", "cozido / ponto da carne"], ["medium rare", "ao ponto para malpassado"], ["grilled", "grelhado"]],
    19: [["Restrições e Conta: order", "pedido"], ["food", "comida"], ["allergies", "alergias"], ["allergic", "alérgico"], ["nuts", "nozes / castanhas"], ["onions", "cebola"], ["working on", "ainda comendo"], ["done", "terminado"], ["delicious", "delicioso"], ["check", "conta"], ["pay", "pagar"], ["credit card", "cartão de crédito"], ["service", "serviço / gorjeta"], ["included", "incluído"]],
    20: [["get started", "preparar"], ["cheeseburger", "cheeseburger"], ["combo", "combo"], ["pickles", "picles"], ["side", "acompanhamento"], ["drink", "bebida"], ["meal", "refeição / combo"], ["medium", "média"], ["fries", "batata frita"], ["iced tea", "chá gelado"], ["ice", "gelo"], ["sauces", "molhos"], ["for here", "para comer aqui"], ["to go", "para viagem"], ["ketchup", "ketchup"], ["barbecue sauce", "molho barbecue"], ["refills", "refis"], ["free", "grátis"], ["soda machine", "máquina de refrigerante"], ["total", "total"], ["card", "cartão"]],
    21: [["Procurando e Tamanhos: looking for", "procurando"], ["specific", "específico"], ["browsing", "dando uma olhadinha"], ["white", "branca"], ["T-shirt", "camiseta"], ["size", "tamanho"], ["wear", "vestir"], ["medium", "médio"], ["smaller", "menor"], ["color", "cor"], ["in stock", "em estoque"], ["black", "preto"], ["navy blue", "azul-marinho"], ["try on", "experimentar"], ["fitting room", "provador"]],
    22: [["Provador e Caixa: shirt", "camisa"], ["fit", "servir"], ["small", "pequena"], ["large", "grande"], ["tight", "apertada"], ["try on", "experimentar"], ["medium", "média"], ["suits", "combina / favorece"], ["color", "cor"], ["coupons", "cupons"], ["discount", "desconto"], ["buy", "comprar"], ["bag", "sacola"]],
    23: [["Sintomas e Dores: have a seat", "sentar-se"], ["symptoms", "sintomas"], ["headache", "dor de cabeça"], ["fever", "febre"], ["yesterday", "ontem"], ["medication", "medicação"], ["prescribed", "receitada"], ["doctor", "médico"], ["heart", "coração"], ["careful", "cuidadoso"], ["cold", "resfriado"], ["pill", "comprimido"], ["check", "examinar"], ["dose", "dose"], ["how often", "de quanto em quanto tempo"]],
    24: [["pharmacy", "farmácia"], ["feeling sick", "sentindo-se mal"], ["cough", "tosse"], ["runny nose", "nariz escorrendo"], ["dizzy", "tonto"], ["weak", "fraco"], ["vomiting", "vomitando"], ["stronger", "mais forte"], ["medicine", "remédio"], ["prescription", "receita médica"], ["make an appointment", "marcar consulta"], ["walk-in clinic", "clínica sem agendamento"], ["corner", "esquina"], ["feel better", "melhorar"]],
    25: [["hurt", "doer"], ["sprained", "torci"], ["ankle", "tornozelo"], ["morning", "manhã"], ["foot", "pé"], ["pain", "dor"], ["sore throat", "dor de garganta"], ["stomachache", "dor de estômago"], ["stuffy nose", "nariz entupido"], ["mild", "leve"], ["headache", "dor de cabeça"], ["broken", "quebrado"], ["rest", "descansar"], ["ice", "gelo"], ["relief", "alívio"], ["aspirin", "aspirina"], ["hours", "horas"], ["food", "comida"], ["swelling", "inchaço"]],
    26: [["customer service", "atendimento ao cliente"], ["return", "devolver"], ["charger", "carregador"], ["work", "funcionar"], ["receipt", "nota fiscal"], ["refund", "reembolso"], ["pay", "pagar"], ["cash", "dinheiro"], ["credit card", "cartão de crédito"], ["days", "dias"], ["patience", "paciência"]],
    27: [["up to", "fazendo ultimamente"], ["learning", "aprendendo"], ["working", "trabalhando"], ["jacket", "jaqueta"], ["shopping mall", "shopping"], ["hot", "quente"], ["plans", "planos"], ["weekend", "fim de semana"], ["relaxing", "relaxando"], ["week", "semana"], ["busy", "corrida / ocupada"], ["run", "correr / sair rápido"], ["talking", "conversar"]],
    28: [["long time no see", "quanto tempo"], ["free", "livre"], ["grab", "tomar / pegar"], ["coffee", "café"], ["count me in", "tô dentro"], ["works", "funciona / fica bom"], ["meet", "encontrar-se"], ["around", "por volta de"], ["coffee shop", "cafeteria"], ["near", "perto"], ["subway station", "estação de metrô"], ["run late", "atrasar-se"], ["let know", "avisar"], ["text", "mandar mensagem"], ["get there", "chegar lá"], ["deal", "fechado / combinado"], ["send", "enviar"], ["message", "mensagem"]],
    29: [["everyone", "pessoal / todos"], ["get started", "começar"], ["working on", "trabalhando em"], ["report", "relatório"], ["almost done", "quase terminando"], ["show", "mostrar"], ["draft", "rascunho"], ["questions", "dúvidas / perguntas"], ["share", "compartilhar"], ["screen", "tela"], ["quick", "rápida"], ["deadline", "prazo final"], ["tomorrow", "amanhã"], ["final", "finais"], ["numbers", "números"], ["makes sense", "faz sentido"], ["check", "conferir"], ["get back", "retornar"], ["send", "enviar"], ["update", "atualização"], ["productive", "produtivo"]],
    30: [["Fazer e Atender: phone", "telefone"], ["ringing", "tocando"], ["answer", "atender"], ["hold on", "aguardar"], ["second", "segundo"], ["mom", "mãe"], ["pick up", "atender"], ["rush", "pressa"], ["miss", "perder"], ["call", "ligação"], ["make a call", "fazer ligação"], ["hear", "ouvir"], ["busy", "ocupado"], ["meeting", "reunião"], ["call back", "ligar de volta"], ["sweetie", "querido/a"], ["text", "mandar mensagem"], ["local", "local"], ["number", "número"], ["free", "livre"], ["tonight", "hoje à noite"]],
    31: [["Recados e Transferência: office", "escritório"], ["calling", "ligando"], ["speak to", "falar com"], ["moment", "momento"], ["check", "verificar"], ["desk", "mesa"], ["design", "design"], ["team", "equipe"], ["available", "disponível"], ["meeting", "reunião"], ["try", "tentar"], ["later", "mais tarde"], ["leave", "deixar"], ["message", "recado"], ["go ahead", "pode falar"], ["make sure", "garantir"], ["right away", "imediatamente"], ["tell", "pedir / dizer"], ["call back", "ligar de volta"], ["before", "antes"]],
    32: [["Problemas de Sinal: tried", "tentei"], ["calling", "ligar"], ["earlier", "mais cedo"], ["line", "linha"], ["busy", "ocupada"], ["get through", "completar a ligação"], ["hang on", "esperar"], ["stepping outside", "saindo lá fora"], ["hear", "ouvir"], ["signal", "sinal"], ["bad", "ruim"], ["voice", "voz"], ["cracking", "cortando"], ["speak up", "falar mais alto"], ["mind", "importar-se"], ["holding", "aguardar na linha"], ["switch", "mudar"], ["lost", "perdi"], ["connection", "conexão"], ["crystal clear", "super nítido"], ["schedule", "cronograma"], ["loud and clear", "alto e claro"], ["go ahead", "pode falar"]],
    33: [["worried", "preocupado"], ["help", "ajudar"], ["bag", "bolsa"], ["stolen", "roubada"], ["lost", "perdi"], ["passport", "passaporte"], ["calm down", "manter a calma"], ["call", "chamar / ligar"], ["police", "polícia"], ["phone", "celular"], ["dead", "descarregado"], ["make a call", "fazer uma ligação"], ["police station", "delegacia"], ["blocks", "quarteirões"], ["straight", "reto"], ["street", "rua"], ["file a police report", "fazer boletim de ocorrência"], ["embassy", "embaixada"], ["walk", "caminhar"], ["safe", "seguro"], ["stay", "ficar"]],
    34: [["Autodescrição: meet", "conhecer"], ["tell", "contar / falar"], ["yourself", "você mesmo"], ["hard worker", "trabalhador dedicado"], ["focused", "focado"], ["experience", "experiência"], ["area", "área"], ["main", "principais"], ["strengths", "pontos fortes"], ["work", "trabalho"], ["driven", "determinado"], ["motivated", "motivado"], ["believe", "acreditar"], ["cooperation", "cooperação"], ["strong", "forte"], ["leadership", "liderança"], ["mention", "citar"], ["weakness", "ponto fraco"], ["flexible", "flexível"], ["actively", "ativamente"], ["adapting", "adaptando"], ["faster", "mais rápido"], ["honest", "honesto"], ["answer", "resposta"], ["years", "anos"], ["role", "cargo / função"], ["growing", "crescendo"], ["team", "equipe"]],
    35: [["Experiência e Carreira: hear about", "ficar sabendo de"], ["position", "vaga / cargo"], ["leave", "sair"], ["current", "atual"], ["company", "empresa"], ["colleague", "colega"], ["actually", "na verdade"], ["challenge", "desafio"], ["apply", "aplicar"], ["talents", "talentos"], ["makes sense", "faz sentido"], ["discuss", "falar sobre"], ["educational background", "formação acadêmica"], ["bachelor's degree", "graduação"], ["internships", "estágios"], ["completing", "concluindo"], ["impressive", "impressionante"], ["career goals", "objetivos de carreira"], ["projects", "projetos"], ["fast learner", "aprende rápido"], ["adaptable", "adaptável"], ["hire", "contratar"], ["unique", "único"], ["bring to the table", "agregar valor"], ["dedicated", "dedicado"], ["professional", "profissional"]],
    36: [["Desafios e Motivação: mistake", "erro"], ["work", "trabalho"], ["handle", "lidar com"], ["responsibility", "responsabilidade"], ["fixed", "corrigi"], ["hour", "hora"], ["checklist", "lista de verificação"], ["ownership", "responsabilidade / protagonismo"], ["former", "antigo"], ["manager", "gerente"], ["improve", "melhorar"], ["communication skills", "habilidades de comunicação"], ["practicing", "praticando"], ["motivates", "motiva"], ["leader", "líder"], ["follower", "seguidor"], ["morning", "manhã"], ["exciting", "empolgante"], ["projects", "projetos"], ["action plan", "plano de ação"], ["available", "disponível"], ["weekday", "dia útil"], ["above and beyond", "além do esperado"], ["launch", "lançamento"], ["team", "equipe"]],
    37: [["Rotina e Perguntas Finais: wrap up", "encerrar"], ["coworker", "colega de trabalho"], ["pet peeves", "coisas que irritam"], ["uncomfortable", "desconfortável"], ["procrastinate", "procrastinar"], ["office gossip", "fofoca no escritório"], ["fair", "justo"], ["questions", "perguntas"], ["company", "empresa"], ["possibility", "possibilidade"], ["work remotely", "trabalhar remotamente"], ["hybrid", "híbrido"], ["cover", "abordar"], ["discuss", "conversar sobre"], ["salary expectations", "pretensão salarial"], ["next steps", "próximos passos"], ["hiring process", "processo seletivo"], ["feedback", "retorno"], ["selected", "selecionado"], ["start", "começar"], ["weeks", "semanas"], ["time", "tempo"]],
    38: [["chance", "chance"], ["send", "enviar"], ["client", "cliente"], ["update", "atualização"], ["email", "e-mail"], ["attached", "anexei"], ["slides", "slides"], ["writing", "escrevendo"], ["short", "curta"], ["intro", "introdução"], ["loop in", "colocar em cópia"], ["thread", "cadeia de e-mails"], ["timeline", "cronograma"], ["add", "adicionar"], ["review", "revisar"], ["moment", "tempinho"], ["finance", "financeiro"], ["reply", "responder"], ["message", "mensagem"], ["yesterday", "ontem"], ["follow-up", "acompanhamento / lembrete"], ["quick", "rápido"], ["turnaround", "agilidade / retorno"], ["let know", "avisar"], ["confirm", "confirmar"], ["hear back", "ter retorno"]],
    39: [["reservation", "reserva"], ["automatic", "automático"], ["car", "carro"], ["driver's license", "carteira de motorista"], ["credit card", "cartão de crédito"], ["price", "preço"], ["include", "incluir"], ["full insurance", "seguro total"], ["full coverage", "cobertura total"], ["return", "devolver"], ["full tank", "tanque cheio"], ["nearest", "mais próximo"], ["gas station", "posto de gasolina"], ["blocks", "quarteirões"], ["right", "direita"], ["keys", "chaves"], ["drive", "dirigir"], ["safely", "com segurança"]],
    40: [["Abordagem e Documentos: turn off", "desligar"], ["engine", "motor"], ["keep", "manter"], ["hands", "mãos"], ["steering wheel", "volante"], ["officer", "oficial"], ["off", "desligado"], ["license", "habilitação"], ["registration", "documento do veículo"], ["wallet", "carteira"], ["pocket", "bolso"], ["reach into", "abrir / colocar a mão em"], ["glove compartment", "porta-luvas"], ["documents", "documentos"], ["slowly", "devagar"], ["pull over", "parar veículo"], ["driver's license", "carteira de motorista"], ["rental agreement", "contrato de aluguel"], ["speeding", "acima da velocidade"], ["right", "direita"], ["taillight", "lanterna traseira"], ["out", "queimada"], ["notice", "perceber"], ["letting know", "avisar"]],
    41: [["Explicações e Liberação: miles", "milhas"], ["over", "acima"], ["limit", "limite"], ["coming from", "vindo de"], ["heading", "indo / dirigindo-se"], ["tonight", "hoje à noite"], ["officer", "oficial"], ["realize", "perceber"], ["fast", "rápido"], ["hotel", "hotel"], ["car", "carro"], ["drink", "beber"], ["rental car", "carro alugado"], ["wait", "aguardar"], ["check", "verificar"], ["license", "habilitação"], ["clean", "limpo"], ["let off", "liberar"], ["warning", "advertência"], ["sign", "assinar"], ["ticket", "multa"], ["written", "por escrito"], ["watch", "cuidar / observar"], ["speed", "velocidade"], ["taillight", "lanterna traseira"], ["fixed", "consertada"], ["definitely", "com certeza"], ["free to go", "liberado para ir"], ["safe", "segura"]],
    42: [["apartment", "apartamento"], ["trouble", "problema"], ["self check-in", "check-in autônomo"], ["throw out", "jogar fora"], ["trash", "lixo"], ["bin", "lixeira"], ["outside", "do lado de fora"], ["back door", "porta dos fundos"], ["working", "funcionando"], ["connecting", "conectando"], ["shower", "chuveiro"], ["hot water", "água quente"], ["reset", "reiniciar"], ["router", "roteador"], ["send", "mandar"], ["fix", "consertar"], ["heater", "aquecedor"], ["extend", "estender"], ["stay", "estadia"], ["nights", "noites"], ["possible", "possível"], ["free", "livres"], ["update", "atualizar"], ["booking", "reserva"], ["app", "aplicativo"], ["message", "mensagem"]],
    43: [["credit card", "cartão de crédito"], ["blocked", "bloqueado"], ["traveling", "viajando"], ["exchange", "trocar"], ["dollars", "dólares"], ["passport", "passaporte"], ["card", "cartão"], ["unblock", "desbloquear"], ["right away", "agora mesmo"], ["exchange rate", "taxa de câmbio"], ["today", "hoje"], ["commission fee", "taxa de comissão"], ["account holders", "correntistas"], ["active", "ativo"], ["receipt", "comprovante"], ["transaction", "transação"], ["afternoon", "tarde"]],
    44: [["member", "aluno / membro"], ["visiting", "visitando"], ["city", "cidade"], ["offer", "oferecer"], ["day pass", "diária"], ["dollars", "dólares"], ["pay", "pagar"], ["card", "cartão"], ["locker rooms", "vestiários"], ["bench", "banco"], ["using", "usando"], ["machine", "aparelho"], ["sets", "séries"], ["left", "restantes"], ["work in", "revezar"], ["together", "juntos"], ["workout", "treino"]],
    45: [["Salão e Barbearia: appointment", "horário marcado"], ["walk-in", "sem agendamento"], ["time", "horário"], ["haircut", "corte de cabelo"], ["beard trim", "aparar a barba"], ["have a seat", "sentar-se"], ["style", "estilo"], ["short", "curto"], ["sides", "laterais"], ["low fade", "degradê baixo"], ["trim", "aparar"], ["top", "parte de cima"], ["picture", "foto"], ["clear", "clara"], ["scissors", "tesoura"], ["cut", "cortar"], ["front", "frente"], ["mirror", "espelho"], ["pay", "pagar"], ["add", "incluir"], ["tip", "gorjeta"], ["card", "cartão"]],
    46: [["enjoying", "gostando"], ["event", "evento"], ["so far", "até agora"], ["amazing", "incrível"], ["brings", "traz"], ["conference", "conferência"], ["work", "trabalhar"], ["startups", "startups"], ["music", "música"], ["apps", "aplicativos"], ["into", "curtir / gostar de"], ["interesting", "interessante"], ["technology", "tecnologia"], ["playing", "tocar"], ["guitar", "violão / guitarra"], ["definitely", "com certeza"], ["in common", "em comum"], ["stay in touch", "manter contato"], ["grab", "pegar"], ["drink", "bebida"], ["meeting", "conhecer"], ["pleasure", "prazer"], ["chatting", "conversar"], ["send", "mandar"], ["message", "mensagem"], ["tomorrow", "amanhã"]],
    47: [["customer support", "suporte ao cliente"], ["assist", "ajudar"], ["calling", "ligando"], ["report", "relatar"], ["problem", "problema"], ["flight", "voo"], ["canceled", "cancelado"], ["rebook", "realocar"], ["next", "próximo"], ["works", "funciona"], ["overcharged", "cobrado a mais"], ["bag", "mala"], ["look into", "verificar"], ["refunded", "reembolsei"], ["extra fee", "taxa extra"], ["confirmation number", "número de protocolo"], ["refund", "reembolso"], ["emailed", "enviei por e-mail"], ["boarding pass", "cartão de embarque"], ["sorting out", "resolver"], ["quickly", "rápido"]],
    48: [["take", "visão / opinião"], ["learning", "aprender"], ["language", "idioma"], ["real", "reais"], ["conversations", "conversas"], ["instead of", "em vez de"], ["grammar", "gramática"], ["opinion", "opinião"], ["practicing", "praticar"], ["best way", "melhor jeito"], ["gain", "ganhar"], ["confidence", "confiança"], ["completely", "completamente"], ["agree", "concordar"], ["strict", "rígidas"], ["rules", "regras"], ["point", "ponto de vista"], ["differently", "diferente"], ["on the one hand", "por um lado"], ["on the other hand", "por outro lado"], ["speaking", "falar"], ["fluent", "fluente"], ["to be honest", "para ser sincero"], ["makes sense", "faz sentido"], ["go for it", "ir em frente"], ["huge", "enorme"], ["difference", "diferença"], ["convinced", "convenceu"], ["advice", "conselho"], ["keep in touch", "manter contato"]],
    49: [["stressed", "estressado"], ["looking for", "procurando"], ["car keys", "chaves do carro"], ["ran out of", "fiquei sem"], ["coffee", "café"], ["cheer up", "animar-se"], ["turn on", "ligar"], ["lights", "luzes"], ["find", "achar / encontrar"], ["gave up", "desisti"], ["found", "achei"], ["next to", "ao lado de"], ["heading out", "saindo"], ["pick up", "pegar / buscar"], ["groceries", "compras de mercado"], ["forget", "esquecer"], ["turn off", "apagar / desligar"], ["leave", "sair"]],
    50: [["figure out", "descobrir / resolver"], ["happened", "aconteceu"], ["report", "relatório"], ["looked into", "investiguei"], ["worked out", "deu certo"], ["in the end", "no final"], ["put off", "adiar"], ["client", "cliente"], ["call", "ligação"], ["follow up", "acompanhar"], ["today", "hoje"], ["go over", "revisar"], ["final", "finais"], ["slides", "slides"], ["meeting", "reunião"], ["bringing up", "levantar / mencionar"], ["point", "ponto"]],
    51: [["ready", "pronto"], ["trip", "viagem"], ["plane", "avião"], ["take off", "decolar"], ["set off", "partir / sair"], ["early", "cedo"], ["ride", "carona"], ["pick up", "buscar"], ["drop off", "deixar"], ["terminal", "terminal"], ["flight", "voo"], ["held up", "atrasado"], ["rain", "chuva"], ["fingers crossed", "dedos cruzados"], ["get away", "viajar / escapar"], ["days", "dias"], ["safe", "seguro / bom"], ["text", "mandar mensagem"], ["land", "pousar"], ["tomorrow", "amanhã"]],
    52: [["guess", "adivinha"], ["ran into", "encontrei por acaso"], ["mall", "shopping"], ["today", "hoje"], ["catch up", "colocar o papo em dia"], ["hang out", "sair / passar tempo junto"], ["come over", "passar em casa"], ["count me in", "tô dentro"], ["looking forward to", "ansioso para"], ["seeing", "ver"], ["make sure", "garantir"], ["show up", "aparecer / comparecer"], ["around", "por volta de"], ["count on", "contar com"], ["on time", "no horário"], ["text", "mandar mensagem"], ["leave", "sair"]],
    53: [["missed", "perdeu"], ["morning", "manhã"], ["call", "reunião / ligação"], ["came up", "surgiu imprevisto"], ["car", "carro"], ["broke down", "quebrou"], ["on the way", "no caminho"], ["calm down", "acalmar-se"], ["backed up", "dei cobertura"], ["manager", "gerente"], ["turned out", "acabou sendo"], ["simple", "simples"], ["fix", "conserto"], ["relief", "alívio"], ["client", "cliente"], ["issue", "problema"], ["deal with", "lidar com"], ["worry", "preocupar-se"], ["sort out", "resolver"], ["together", "juntos"], ["teamwork", "trabalho em equipe"], ["get started", "começar"]],
    54: [["office", "escritório"], ["traffic", "trânsito"], ["backed up", "travado / congestionado"], ["should've", "deveria ter"], ["left", "saído"], ["earlier", "mais cedo"], ["wanna", "quer / quero"], ["push back", "adiar"], ["call", "ligação"], ["minutes", "minutos"], ["gotta", "temos que / precisa"], ["cover", "cobrir"], ["rush", "fazer correndo"], ["updated", "atualizada"], ["deck", "apresentação"], ["backup", "backup / plano B"], ["might've", "pode ter / talvez tenha"], ["adapter", "adaptador"], ["home", "casa"], ["gonna", "vamos / vai"], ["just in case", "por precaução"], ["set up", "deixar pronto"], ["drive", "dirigir"], ["safe", "com cuidado"], ["appreciate", "agradecer"]],
    55: [["checked", "conferiu"], ["final", "finais"], ["numbers", "números"], ["finished", "terminado"], ["slides", "slides"], ["hadn't", "não tinha"], ["totals", "totais"], ["you'd better", "é melhor você"], ["review", "revisar"], ["client", "cliente"], ["call", "ligação"], ["shouldn't've", "não deveria ter"], ["left", "deixado"], ["agreed", "combinado"], ["go through", "revisar"], ["ping", "chamar / mandar mensagem"], ["as soon as", "assim que"], ["done", "terminar"], ["finance", "financeiro"], ["team", "equipe"], ["sent over", "mandou"], ["forecast", "previsão"], ["hasn't", "ainda não"], ["gotten back", "respondeu"], ["follow up", "cobrar retorno"], ["jumping on", "agir rápido em"], ["stuck", "travados"], ["caught", "pegou"], ["couldn't've", "não teria conseguido"], ["pulled off", "dado conta / realizado"], ["heads-up", "aviso prévio"]],
    56: [["gonna", "vou"], ["brief", "breve"], ["align", "alinhar"], ["launch", "lançamento"], ["checklist", "checklist"], ["reviewed", "revisei"], ["items", "itens"], ["ironing out", "ajustes finais"], ["catch", "observação / sacada"], ["on the safe side", "para garantir"], ["note", "anotar"], ["doc", "documento"], ["sign off", "encerrar / aprovar"], ["update", "atualizar"], ["send over", "enviar"], ["hard deadline", "prazo rígido"], ["client", "cliente"], ["aim", "mirar"], ["wanna", "quero"], ["overpromise", "prometer além da conta"], ["confirm", "confirmar"], ["in writing", "por escrito"], ["flagging", "sinalizar"], ["early", "cedo"], ["saved", "poupou"], ["rework", "retrabalho"], ["wrap up", "encerrar"], ["sync", "alinhar"]],
    57: [["proposal", "proposta"], ["price", "preço"], ["slightly", "um pouco"], ["above", "acima"], ["budget", "orçamento"], ["wiggle room", "margem de manobra"], ["meet halfway", "chegar a um meio-termo"], ["phase", "dividir em fases"], ["rollout", "implantação"], ["stages", "etapas"], ["launching", "lançar"], ["core", "principal"], ["module", "módulo"], ["deal-breaker", "fator eliminatório / inegociável"], ["scope", "escopo"], ["lean", "enxuto"], ["hit", "cumprir / atingir"], ["date", "data"], ["throw in", "incluir de bônus"], ["training", "treinamento"], ["fair", "justo"], ["ballpark figure", "estimativa aproximada"], ["finance", "financeiro"], ["roughly", "por volta de"], ["thousand", "mil"], ["breakdown", "detalhamento"], ["call", "ligação"], ["CFO", "diretor financeiro"], ["signs off", "aprovar"], ["kick off", "começar"], ["win-win", "ganha-ganha"], ["follow up", "enviar em seguida"], ["summary", "resumo"], ["on the same page", "alinhados"]],
    58: [["blindsided", "pego de surpresa"], ["design", "design"], ["changed", "mudou"], ["heads-up", "aviso prévio"], ["glad", "ainda bem"], ["brought up", "levantou"], ["take ownership", "assumir responsabilidade"], ["looped in", "incluído"], ["appreciate", "agradecer"], ["crossed wires", "ruído de comunicação"], ["client", "cliente"], ["called", "ligou"], ["late", "tarde"], ["intention", "intenção"], ["tough spot", "saia justa / situação difícil"], ["sprint", "ciclo de trabalho"], ["make sure", "garantir"], ["slips through the cracks", "passe batido"], ["release", "lançamento"], ["going forward", "daqui para frente"], ["post", "publicar"], ["shared", "compartilhado"], ["channel", "canal"], ["sign off", "aprovar"], ["hearing out", "ouvir até o fim"], ["clear the air", "esclarecer as coisas"], ["on the same page", "na mesma sintonia"]],
    59: [["flight", "voo"], ["canceled", "cancelado"], ["crew", "tripulação"], ["issue", "problema"], ["earliest", "mais cedo"], ["rebook", "remarcar"], ["partner airline", "companhia parceira"], ["direct", "direto"], ["tomorrow", "amanhã"], ["standby", "lista de espera"], ["connection", "conexão"], ["lock in", "garantir"], ["just in case", "por precaução"], ["delay", "atraso"], ["issuing", "emitindo"], ["hotel", "hotel"], ["meal", "refeição"], ["voucher", "vale"], ["appreciate", "agradecer"], ["email", "enviar por e-mail"], ["written proof", "comprovante por escrito"], ["cancellation", "cancelamento"], ["insurance", "seguro"], ["checked bag", "mala despachada"], ["tagged", "etiquetada"], ["all the way", "até o destino final"], ["sorting out", "resolver"]],
    60: [["urgent care", "pronto-atendimento"], ["twisted", "torci"], ["ankle", "tornozelo"], ["swelling", "inchaço"], ["went down", "diminuiu"], ["tender to the touch", "sensível ao toque"], ["X-ray", "raio-X"], ["safe", "segurança"], ["allergic", "alérgico"], ["medications", "medicamentos"], ["penicillin", "penicilina"], ["noted", "anotado"], ["chart", "ficha / prontuário"], ["mild", "leve"], ["sprain", "entorse"], ["broken", "quebrado"], ["prescribe", "receitar"], ["anti-inflammatory", "anti-inflamatório"], ["relief", "alívio"], ["food", "comida"], ["side effects", "efeitos colaterais"], ["watch for", "ficar atento a"], ["reception", "recepção"], ["print", "imprimir"], ["paperwork", "documentos"], ["leave", "sair"], ["itemized receipt", "recibo detalhado"], ["medical report", "laudo médico"], ["travel insurance", "seguro viagem"]],
    61: [["sent over", "mandar"], ["service agreement", "contrato de prestação de serviços"], ["chance", "chance"], ["look over", "dar uma olhada"], ["overall", "no geral"], ["walk through", "revisar passo a passo"], ["termination clause", "cláusula de rescisão"], ["notice period", "prazo de aviso prévio"], ["term", "vigência"], ["months", "meses"], ["automatic renewal", "renovação automática"], ["remove", "remover"], ["auto-renewal", "renovação automática"], ["require", "exigir"], ["written approval", "aprovação por escrito"], ["instead", "em vez disso"], ["switch", "mudar"], ["redlines", "revisões sugeridas"], ["payment terms", "prazos de pagamento"], ["ready", "prontos"], ["sign", "assinar"], ["clean copy", "versão limpa"], ["countersign", "assinar em retorno"], ["smooth", "tranquilo"]],
    62: [["honestly", "sinceramente"], ["tools", "ferramentas"], ["replacing", "substituindo"], ["half", "metade"], ["manual", "manual"], ["workflow", "fluxo de trabalho"], ["year", "ano"], ["fair point", "ponto justo"], ["double-edged sword", "faca de dois gumes"], ["keep", "manter"], ["human", "humana"], ["review", "revisão"], ["on the flip side", "por outro lado"], ["teams", "equipes"], ["ignore", "ignorar"], ["automation", "automação"], ["fall behind", "ficar para trás"], ["preaching to the choir", "pregando para convertidos"], ["at the end of the day", "no fim das contas"], ["boils down to", "resume-se a"], ["thoughtfully", "com critério"], ["leaning toward", "tendendo a"], ["adopting", "adotar"], ["platform", "plataforma"], ["right away", "logo agora"], ["waiting", "esperar"], ["quarter", "trimestre"], ["on the fence", "em cima do muro"], ["for what it's worth", "pelo que vale"], ["pilot", "fazer um piloto"], ["small", "pequena"], ["team", "equipe"], ["good call", "boa sacada"], ["black and white", "oito ou oitenta"], ["pitch", "propor"], ["draft", "rascunhar"], ["one-pager", "resumo de uma página"]],
    63: [["end up", "acabar"], ["getting", "conseguindo"], ["backstage passes", "passes de bastidores"], ["show", "show"], ["picture this", "imagina a cena"], ["stuck", "presos"], ["line", "fila"], ["pouring rain", "temporal"], ["chatting", "conversar"], ["guy", "cara"], ["band", "banda"], ["close", "quase"], ["turns out", "acabou que"], ["sound engineer", "engenheiro de som"], ["out of nowhere", "do nada"], ["offered", "ofereceu"], ["extra", "extras"], ["no kidding", "sério mesmo"], ["odds", "chances / probabilidades"], ["funny thing", "o engraçado"], ["stayed home", "ficado em casa"], ["exhausted", "exausto"], ["glad", "ainda bem"], ["unforgettable", "inesquecível"], ["night", "noite"], ["looking back", "olhando para trás"], ["by sheer luck", "por pura sorte"], ["highlight", "ponto alto"], ["trip", "viagem"]],
    64: [["staring", "olhando fixamente"], ["spreadsheet", "planilha"], ["hours", "horas"], ["feeling", "sentindo-se"], ["honestly", "sinceramente"], ["under the weather", "meio indisposto"], ["call it a day", "encerrar por hoje"], ["soon", "em breve"], ["definitely", "com certeza"], ["rest", "descanso"], ["don't sweat it", "esquenta não"], ["finish", "terminar"], ["final", "final"], ["review", "revisão"], ["lifesaver", "anjo / salvador"], ["keep in the loop", "manter por dentro"], ["urgent", "urgente"], ["pops up", "surgir"], ["up for", "topar"], ["grabbing", "pegar / sair para"], ["dinner", "jantar"], ["for sure", "com certeza"], ["play it by ear", "ir vendo na hora"], ["text", "trocar mensagem"], ["afternoon", "tarde"], ["sounds like a plan", "combinado"], ["hang in there", "aguenta firme"], ["drink", "beber"], ["water", "água"], ["covering", "cobrir"]],
    65: [["talk", "palestra"], ["growth", "crescimento"], ["metrics", "métricas"], ["perspective", "perspectiva"], ["brought", "trouxe"], ["summit", "evento / cúpula"], ["leading", "liderando"], ["product", "produto"], ["team", "time"], ["studio", "estúdio"], ["focus", "focar"], ["in a nutshell", "em resumo"], ["build", "construir"], ["offline-first", "que funcionam offline"], ["mobile", "móveis"], ["apps", "aplicativos"], ["everyday", "diária"], ["practice", "prática"], ["exact", "exatos"], ["retention", "retenção"], ["numbers", "números"], ["latest", "último"], ["launch", "lançamento"], ["breakdown", "detalhamento"], ["on hand", "em mãos"], ["circle back", "retornar depois"], ["tomorrow", "amanhã"], ["chatting", "conversar"], ["touch base", "retomar contato"], ["early", "no começo"], ["week", "semana"], ["stats", "dados / estatísticas"]]
  };

  const PT_DICTIONARY = {
    "name": "nome", "meet": "conhecer / encontrar", "pleasure": "prazer",
    "live": "morar / viver", "work": "trabalhar / trabalho", "technology": "tecnologia",
    "learning": "aprendendo", "living": "sustento / profissão",
    "keep in touch": "manter contato", "exchange": "trocar", "number": "número",
    "phone": "telefone", "handle": "arroba / usuário", "add": "adicionar",
    "send": "enviar", "message": "mensagem", "tonight": "hoje à noite",
    "in": "em / dentro", "keep": "manter / ficar", "lets": "vamos", "numbers": "números"
  };

  const USAGE_CONTEXT_HINTS = {
    "name": "Palavra-chave selecionada para situações de Apresentação Pessoal, usada para perguntar ou dizer o nome.",
    "meet": "Usada ao conhecer alguém pela primeira vez ('Nice to meet you' = Prazer em conhecer você).",
    "pleasure": "Usada para responder educadamente ao conhecer alguém ('It's a pleasure').",
    "live": "Usada para dizer onde você mora ou vive atualmente.",
    "work": "Usada para falar onde você trabalha ou qual é a sua atividade.",
    "technology": "Usada para comentar sua área de atuação, estudos ou interesses.",
    "learning": "Usada para dizer o que você está estudando ou praticando no momento.",
    "living": "Usada na expressão 'What do you do for a living?' (O que você faz da vida?)."
  };

  const STOPWORDS = new Set([
    "a", "an", "the", "to", "of", "in", "on", "at", "is", "am", "are", "was", "were",
    "and", "or", "but", "for", "with", "my", "your", "his", "her", "our", "their",
    "it", "it's", "this", "that", "you", "i", "i'm", "we", "he", "she", "they", "me", "so", "too"
  ]);

  let deckState = {
    lessonId: null,
    isCurated: true,
    onlyKeyVocab: false,
    useArtwork: true,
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

  function slugifyWord(word) {
    return String(word || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function getImageCandidates(lessonId, card, cardIndex) {
    const cleanBase = IMAGE_BASE_PATH.replace(/^\/+|\/+$/g, '');
    // Cartões curados às vezes vêm com prefixo de cena ("Check-in: ticket"):
    // a imagem é da palavra depois dos dois-pontos.
    const rawWord = String(card.word || '');
    const afterColon = rawWord.includes(':') ? rawWord.split(':').pop() : rawWord;
    const slug = slugifyWord(afterColon);
    const firstWordSlug = slugifyWord(afterColon.trim().split(/\s+/)[0]);
    const candidates = [];

    // Etapa 4: as 347 palavras-chave têm imagem JPG em assets/images/flashcards/<slug>.jpg.
    // JPG primeiro; PNG antigo continua como reserva.
    const pushSlug = (s) => {
      if (!s) return;
      candidates.push(`${cleanBase}/${s}.jpg`);
      candidates.push(`${cleanBase}/${s}.png`);
    };

    pushSlug(slug);
    // Aliases seguros: cartão curado cuja imagem já existe com outro nome
    // (o assunto da imagem é a própria palavra). Correção 18/12/2026.
    const IMAGE_ALIASES = {
      combo: 'combo_meal',
      data: 'data_plan',
      fries: 'fries_sides',
      sim_card: 'sim_card_esim',
      table: 'table_for_two',
      team: 'team_player',
      wait: 'wait_in_line',
      sign_off: 'sign_off_on',
      push_back: 'push_back_on',
      appreciate: 'appreciate_your_support',
      automatic_renewal: 'auto_renewal',
      outlets: 'outlet_socket',
      outlet: 'outlet_socket'
    };
    if (IMAGE_ALIASES[slug]) pushSlug(IMAGE_ALIASES[slug]);
    // Plural -> singular (tickets -> ticket, towels -> towel) como reserva.
    // Exceção: signs (placas) não pode cair em sign (assinar).
    if (slug.endsWith('s') && slug.length > 3 && slug !== 'signs') pushSlug(slug.slice(0, -1));

    if (Number(lessonId) === 1 && SCENE_1_FILE_HINTS[cardIndex]) {
      SCENE_1_FILE_HINTS[cardIndex].forEach((fileName) => {
        candidates.push(`${cleanBase}/${fileName}`);
      });
    }

    if (firstWordSlug && firstWordSlug !== slug) pushSlug(firstWordSlug);

    return Array.from(new Set(candidates));
  }

  function buildUsageContextExplanation(card, lesson) {
    const lower = (card.word || '').toLowerCase().trim();
    const cat = (lesson && lesson.category) || 'Cotidiano';
    const title = (lesson && lesson.title) || '';

    if (USAGE_CONTEXT_HINTS[lower]) {
      return USAGE_CONTEXT_HINTS[lower];
    }

    if (/\s/.test(lower)) {
      return `Expressão prática essencial no contexto de ${cat} ("${title}"), usada pelos nativos como bloco natural para comunicar "${card.pt}".`;
    }

    return `Palavra-chave selecionada para situações de ${cat} ("${title}"), usada para expressar "${card.pt}" com clareza e naturalidade.`;
  }

  function extractSceneFlashcards(lesson) {
    const lessonId = Number(lesson && lesson.id);
    const curatedList = SCENE_VOCABULARY[lessonId];
    const keywords = (lesson && lesson.keywords) || [];
    const pronGuide = window.PRONUNCIATION_GUIDE || [];
    const falseFriends = window.FALSE_FRIENDS || [];

    if (Array.isArray(curatedList) && curatedList.length > 0) {
      return curatedList.map(([rawEn, rawPt], idx) => {
        const cleanEn = String(rawEn || '').trim();
        const cleanPt = String(rawPt || '').trim();
        const lower = cleanEn.toLowerCase();
        const key = `${lessonId}:${idx}:${lower}`;

        const pronMatch = pronGuide.find(p => (p.word || '').toLowerCase() === lower);
        const ffMatch = falseFriends.find(f => (f.word || '').toLowerCase() === lower);
        const exactKw = keywords.find(k => (k.en || '').toLowerCase() === lower);

        return {
          key,
          word: cleanEn,
          pt: cleanPt,
          note: exactKw && exactKw.note ? exactKw.note : null,
          falseFriend: ffMatch ? ffMatch.warn : null,
          pronRead: pronMatch ? pronMatch.read : null,
          pronNote: pronMatch ? pronMatch.note : null,
          isKeyword: true,
          isStopword: false
        };
      });
    }

    const dialogue = (lesson && lesson.dialogue) || [];
    const seen = new Map();

    dialogue.forEach((turn) => {
      if (!turn.en) return;
      const tokens = turn.en.match(/[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ0-9]+)*/g) || [];
      tokens.forEach((rawToken) => {
        const cleanRaw = rawToken.replace(/’/g, "'");
        if (/^\d+$/.test(cleanRaw)) return;
        const key = cleanRaw.toLowerCase();
        if (!seen.has(key)) {
          seen.set(key, {
            key,
            word: cleanRaw.toLowerCase(),
            pt: PT_DICTIONARY[key] || 'Termo aplicado ao contexto da aula',
            note: null,
            falseFriend: null,
            pronRead: null,
            pronNote: null,
            isKeyword: !STOPWORDS.has(key),
            isStopword: STOPWORDS.has(key)
          });
        }
      });
    });

    return Array.from(seen.values());
  }

  function ensureDeckForLesson(lesson) {
    if (String(deckState.lessonId) !== String(lesson.id)) {
      const lessonId = Number(lesson && lesson.id);
      const isCurated = Array.isArray(SCENE_VOCABULARY[lessonId]) && SCENE_VOCABULARY[lessonId].length > 0;
      deckState = {
        lessonId: lesson.id,
        isCurated,
        onlyKeyVocab: false,
        useArtwork: true,
        cards: extractSceneFlashcards(lesson),
        currentIndex: 0,
        flipped: false,
        mastered: {},
        reviewAgain: {}
      };
    }
  }

  function getVisibleCards() {
    if (deckState.isCurated || !deckState.onlyKeyVocab) return deckState.cards;
    const filtered = deckState.cards.filter(c => !c.isStopword);
    return filtered.length ? filtered : deckState.cards;
  }

  function bindGlobalKeyboardOnce() {
    if (keyboardBound) return;
    keyboardBound = true;
    document.addEventListener('keydown', (e) => {
      if (!lastRenderArgs) return;
      const activeEl = document.activeElement;
      if (activeEl && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName)) return;
      if (!document.getElementById('fc-flip-card')) return;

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

  function renderFrontVisual(lessonId, card, cardIndex, isMastered, isReview) {
    const statusBadge = isMastered
      ? '<span class="fc-status-pill ok">✅ Já sei</span>'
      : (isReview ? '<span class="fc-status-pill warn">🟠 Revisar</span>' : '');

    if (!deckState.useArtwork) {
      return `
        <div class="fc-card-emblem" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;">
          <div class="fc-suit-center">${card.isKeyword ? '⭐' : '🃏'}</div>
          ${statusBadge}
        </div>
      `;
    }

    const candidates = getImageCandidates(lessonId, card, cardIndex);
    const primarySrc = candidates[0] || '';
    const fallbackAttr = escapeHtml(JSON.stringify(candidates.slice(1)));

    return `
      <div class="fc-card-artwork-wrap" style="position:absolute;top:44px;left:10px;right:10px;bottom:34px;z-index:2;display:flex;align-items:center;justify-content:center;pointer-events:none;">
        <img
          id="fc-card-img"
          src="${escapeHtml(primarySrc)}"
          data-fallbacks="${fallbackAttr}"
          alt="${escapeHtml(card.word)}"
          class="fc-card-artwork"
          loading="eager"
          style="width:100%;height:100%;max-width:260px;max-height:260px;object-fit:contain;object-position:center center;border-radius:16px;display:block;margin:auto;"
        />
        <div class="fc-card-emblem fc-img-fallback" id="fc-img-fallback" style="display:none;flex-direction:column;align-items:center;justify-content:center;">
          <div class="fc-suit-center">${card.isKeyword ? '⭐' : '🃏'}</div>
        </div>
        ${statusBadge ? `<div class="fc-artwork-status" style="position:absolute;top:4px;left:50%;transform:translateX(-50%);z-index:4;">${statusBadge}</div>` : ''}
      </div>
    `;
  }

  function attachArtworkFallbackHandler() {
    const imgEl = document.getElementById('fc-card-img');
    const fallbackEl = document.getElementById('fc-img-fallback');
    if (!imgEl || !fallbackEl) return;

    let fallbacks = [];
    try {
      fallbacks = JSON.parse(imgEl.getAttribute('data-fallbacks') || '[]');
    } catch (_) {
      fallbacks = [];
    }

    let attempt = 0;
    imgEl.addEventListener('error', () => {
      if (attempt < fallbacks.length) {
        imgEl.src = fallbacks[attempt++];
      } else {
        imgEl.style.display = 'none';
        fallbackEl.style.display = 'flex';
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

    const viewToggleHtml = `
      <button type="button" class="btn-ghost-sm ${deckState.useArtwork ? 'active' : ''}" id="fc-toggle-artwork" title="Alternar ilustração PNG e modo clássico">
        ${deckState.useArtwork ? '🖼️ Com PNG' : '🃏 Clássica'}
      </button>
    `;

    const headerActionsHtml = deckState.isCurated
      ? `<div class="fc-filter-group">
           ${viewToggleHtml}
           <span class="btn-ghost-sm active" style="cursor:default;">Vocabulário da Cena (${deckState.cards.length})</span>
         </div>`
      : `<div class="fc-filter-group">
           ${viewToggleHtml}
           <button type="button" class="btn-ghost-sm ${!deckState.onlyKeyVocab ? 'active' : ''}" id="fc-mode-all">
             Todas (${deckState.cards.length})
           </button>
           <button type="button" class="btn-ghost-sm ${deckState.onlyKeyVocab ? 'active' : ''}" id="fc-mode-key">
             Vocabulário Principal
           </button>
         </div>`;

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row" style="flex-wrap:wrap;">
          <div>
            <h2>🃏 Flashcards — Carta de Baralho</h2>
            <p class="muted-sm">
              Clique diretamente na carta para virar e conferir o significado atrás.
            </p>
          </div>
          ${headerActionsHtml}
        </div>

        <div class="fc-progress-wrap">
          <div class="fc-progress-meta">
            <span>Carta <strong>${deckState.currentIndex + 1}</strong> de <strong>${visibleCards.length}</strong></span>
            <span>Dominadas: <strong>${masteredCount}/${visibleCards.length}</strong> (${pct}%)</span>
          </div>
          <div class="fc-progress-track">
            <div class="fc-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="fc-workbench">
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

          <div class="fc-card-stage" style="min-height:410px;display:flex;align-items:center;justify-content:center;">
            <div
              class="fc-playing-card ${deckState.flipped ? 'is-flipped' : ''} ${isMastered ? 'is-mastered' : ''}"
              id="fc-flip-card"
              tabindex="0"
              role="button"
              aria-label="Carta de flashcard. Clique para virar automaticamente."
              style="width:280px;height:390px;min-height:390px;"
            >
              <div class="fc-face fc-front" style="position:relative;width:100%;height:390px;min-height:390px;overflow:hidden;padding:0;display:flex;flex-direction:column;justify-content:space-between;">
                <div class="fc-card-top-row" style="position:relative;z-index:5;padding:12px 12px 0;display:flex;justify-content:space-between;align-items:flex-start;">
                  <div class="fc-corner-pip">
                    <span>EN</span>
                    <span class="pip-suit">${card.isKeyword ? '★' : '♠'}</span>
                  </div>
                  <div class="fc-card-audio-mini" data-no-flip="1">
                    <button type="button" class="btn-card-mini" id="fc-btn-speak" title="Ouvir pronúncia">🔊</button>
                    <button type="button" class="btn-card-mini" id="fc-btn-slow" title="Ouvir devagar">🐢</button>
                  </div>
                </div>

                ${renderFrontVisual(lesson.id, card, deckState.currentIndex, isMastered, isReview)}

                <div class="fc-front-bottom" style="position:relative;z-index:5;margin-top:auto;width:100%;padding:22px 12px 14px;text-align:center;background:linear-gradient(to top,rgba(255,255,255,0.98) 55%,rgba(255,255,255,0.82) 82%,rgba(255,255,255,0) 100%);">
                  <div class="fc-word-bottom" style="font-size:1.55rem;font-weight:800;color:#0f172a;line-height:1.15;">${escapeHtml(card.word)}</div>
                  <div class="fc-tap-hint" style="font-size:0.75rem;color:#475569;margin-top:3px;">Toque na carta para virar</div>
                </div>
              </div>

              <div class="fc-face fc-back" style="height:390px;min-height:390px;">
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

    attachArtworkFallbackHandler();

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

    const toggleArtworkBtn = document.getElementById('fc-toggle-artwork');
    if (toggleArtworkBtn) {
      toggleArtworkBtn.addEventListener('click', () => {
        deckState.useArtwork = !deckState.useArtwork;
        renderStage(lesson, container, ctx);
      });
    }

    const modeAllBtn = document.getElementById('fc-mode-all');
    if (modeAllBtn) {
      modeAllBtn.addEventListener('click', () => {
        deckState.onlyKeyVocab = false;
        deckState.currentIndex = 0;
        deckState.flipped = false;
        renderStage(lesson, container, ctx);
      });
    }

    const modeKeyBtn = document.getElementById('fc-mode-key');
    if (modeKeyBtn) {
      modeKeyBtn.addEventListener('click', () => {
        deckState.onlyKeyVocab = true;
        deckState.currentIndex = 0;
        deckState.flipped = false;
        renderStage(lesson, container, ctx);
      });
    }

    const goStage2Btn = document.getElementById('fc-go-stage2');
    if (goStage2Btn) {
      goStage2Btn.addEventListener('click', () => ctx.goToNextStage());
    }
  }

  return {
    renderStage
  };
})();
