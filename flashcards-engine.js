// FalaFácil Academy v4.5 — Motor de Flashcards Estilo Carta de Baralho com PNG centralizado e texto sobreposto
window.FlashcardsEngine = (function () {
  const IMAGE_BASE_PATH = '/assets/images/flashcards';
  const ASSET_VERSION = '20261210_2';

  // Nomes de ficheiros de apoio para a Cena 1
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

  // Dicionário contextual complementar para apoio e fallback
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
    "aboard": "a bordo",
    "abordagem e documentos: turn off": "desligar",
    "above": "acima",
    "above and beyond": "além do esperado",
    "ac": "ar-condicionado",
    "account holders": "correntistas",
    "across": "em frente",
    "action plan": "plano de ação",
    "activate": "ativar",
    "active": "ativo",
    "actively": "ativamente",
    "adaptable": "adaptável",
    "adapter": "adaptador",
    "adapting": "adaptando",
    "add": "adicionar / incluir",
    "adopting": "adotar",
    "advice": "conselho",
    "afternoon": "tarde",
    "agree": "concordar",
    "agreed": "combinado",
    "aim": "mirar",
    "airplane mode": "modo avião",
    "aisle": "corredor",
    "align": "alinhar",
    "all the way": "até o destino final",
    "allergic": "alérgico",
    "allergies": "alergias",
    "almost done": "quase terminando",
    "alone": "sozinho",
    "amazing": "incrível",
    "ankle": "tornozelo",
    "answer": "atender / resposta",
    "anti-inflammatory": "anti-inflamatório",
    "apartment": "apartamento",
    "app": "aplicativo",
    "apply": "aplicar",
    "appreciate": "agradecer",
    "apps": "aplicativos",
    "area": "área",
    "around": "por volta de",
    "as soon as": "assim que",
    "aspirin": "aspirina",
    "assist": "ajudar",
    "at the end of the day": "no fim das contas",
    "atm": "caixa eletrônico",
    "attached": "anexei",
    "audio guide": "audioguia",
    "auto-renewal": "renovação automática",
    "autodescrição: meet": "conhecer",
    "automatic": "automático",
    "automatic renewal": "renovação automática",
    "automation": "automação",
    "available": "disponível",
    "bachelor's degree": "graduação",
    "back door": "porta dos fundos",
    "backed up": "dei cobertura / travado / congestionado",
    "backstage passes": "passes de bastidores",
    "backup": "backup / plano B",
    "bad": "ruim",
    "bag": "sacola / mala / bolsa",
    "baggage claim": "retirada de bagagens",
    "ballpark figure": "estimativa aproximada",
    "band": "banda",
    "bank": "banco",
    "barbecue sauce": "molho barbecue",
    "basic": "básico",
    "beard trim": "aparar a barba",
    "before": "antes",
    "behind": "atrás",
    "believe": "acreditar",
    "bench": "banco",
    "best way": "melhor jeito",
    "bin": "lixeira",
    "black": "preto",
    "black and white": "oito ou oitenta",
    "blindsided": "pego de surpresa",
    "blocked": "bloqueado",
    "blocks": "quarteirões",
    "boarding pass": "cartão de embarque",
    "boils down to": "resume-se a",
    "booking": "reserva",
    "bother": "incomodar",
    "bread": "pão",
    "breakdown": "detalhamento",
    "breakfast": "café da manhã",
    "bridge": "ponte",
    "brief": "breve",
    "bring": "trazer",
    "bring to the table": "agregar valor",
    "bringing up": "levantar / mencionar",
    "brings": "traz",
    "broke down": "quebrou",
    "broken": "quebrado",
    "brought": "trouxe",
    "brought up": "levantou",
    "browsing": "dando uma olhadinha",
    "budget": "orçamento",
    "build": "construir",
    "business": "negócios",
    "busy": "corrida / ocupada / ocupado",
    "buy": "comprar",
    "by sheer luck": "por pura sorte",
    "call": "ligação / chamar / ligar / reunião",
    "call back": "ligar de volta",
    "call it a day": "encerrar por hoje",
    "called": "ligou",
    "calling": "ligando / ligar",
    "calm down": "manter a calma / acalmar-se",
    "came up": "surgiu imprevisto",
    "canceled": "cancelado",
    "cancellation": "cancelamento",
    "car": "carro",
    "car keys": "chaves do carro",
    "card": "cartão",
    "career goals": "objetivos de carreira",
    "careful": "cuidadoso",
    "carry-on": "bagagem de mão",
    "carrying": "carregando",
    "cash": "dinheiro",
    "catch": "entender / captar / observação / sacada",
    "catch up": "colocar o papo em dia",
    "caught": "pegou",
    "cfo": "diretor financeiro",
    "challenge": "desafio",
    "chance": "chance",
    "change": "troco",
    "changed": "mudou",
    "channel": "canal",
    "charger": "carregador",
    "chart": "ficha / prontuário",
    "chatting": "conversar",
    "check": "conta / examinar / conferir / verificar",
    "check in": "fazer check-in / despachar",
    "check-in e embarque: ticket": "passagem",
    "checked": "conferiu",
    "checked bag": "mala despachada",
    "checklist": "lista de verificação / checklist",
    "cheer up": "animar-se",
    "cheeseburger": "cheeseburger",
    "chegada e bebidas: wait": "aguardar",
    "choices": "escolhas",
    "circle back": "retornar depois",
    "city": "cidade",
    "clean": "limpo",
    "clean copy": "versão limpa",
    "clear": "clara",
    "clear the air": "esclarecer as coisas",
    "client": "cliente",
    "close": "fechar / quase",
    "coffee": "café",
    "coffee shop": "cafeteria",
    "cold": "resfriado",
    "colleague": "colega",
    "color": "cor",
    "combo": "combo",
    "come over": "passar em casa",
    "coming from": "vindo de",
    "commission fee": "taxa de comissão",
    "communication skills": "habilidades de comunicação",
    "company": "empresa",
    "completely": "completamente",
    "completing": "concluindo",
    "conference": "conferência",
    "confidence": "confiança",
    "confirm": "confirmar",
    "confirmation number": "número de protocolo",
    "connecting": "conectando",
    "connecting flight": "voo de conexão",
    "connection": "conexão",
    "conversations": "conversas",
    "convinced": "convenceu",
    "cooked": "cozido / ponto da carne",
    "cooperation": "cooperação",
    "core": "principal",
    "corner": "esquina",
    "cough": "tosse",
    "couldn't've": "não teria conseguido",
    "count me in": "tô dentro",
    "count on": "contar com",
    "countersign": "assinar em retorno",
    "country": "país",
    "coupons": "cupons",
    "cover": "abordar / cobrir",
    "coverage": "cobertura",
    "covering": "cobrir",
    "coworker": "colega de trabalho",
    "cracking": "cortando",
    "credit card": "cartão de crédito",
    "crew": "tripulação",
    "croissant": "croissant",
    "crossed wires": "ruído de comunicação",
    "crystal clear": "super nítido",
    "currency": "dinheiro / moeda",
    "current": "atual",
    "customer service": "atendimento ao cliente",
    "customer support": "suporte ao cliente",
    "cut": "cortar",
    "data": "dados móveis / internet",
    "date": "data",
    "day pass": "diária",
    "days": "dias",
    "dead": "descarregado",
    "deadline": "prazo final",
    "deal": "fechado / combinado",
    "deal with": "lidar com",
    "deal-breaker": "fator eliminatório / inegociável",
    "deck": "apresentação",
    "dedicated": "dedicado",
    "definitely": "com certeza",
    "delay": "atraso",
    "delicious": "delicioso",
    "desafios e motivação: mistake": "erro",
    "design": "design",
    "desk": "mesa",
    "destination": "destino",
    "difference": "diferença",
    "differently": "diferente",
    "dinner": "jantar",
    "direct": "direto",
    "direction": "direção",
    "discount": "desconto",
    "discuss": "falar sobre / conversar sobre",
    "dizzy": "tonto",
    "doc": "documento",
    "doctor": "médico",
    "documents": "documentos",
    "dollars": "dólares",
    "don't sweat it": "esquenta não",
    "done": "terminado / terminar",
    "dose": "dose",
    "double-edged sword": "faca de dois gumes",
    "downstairs": "andar de baixo",
    "draft": "rascunho / rascunhar",
    "drink": "beber / bebida",
    "drive": "dirigir",
    "driven": "determinado",
    "driver's license": "carteira de motorista",
    "drop off": "deixar",
    "earlier": "mais cedo",
    "earliest": "mais cedo",
    "early": "cedo / no começo",
    "easiest": "mais fácil",
    "educational background": "formação acadêmica",
    "email": "e-mail / enviar por e-mail",
    "emailed": "enviei por e-mail",
    "embassy": "embaixada",
    "end up": "acabar",
    "engine": "motor",
    "enjoying": "gostando",
    "entrance": "entrada",
    "estadia e destino: coming from": "vindo de",
    "event": "evento",
    "everyday": "diária",
    "everyone": "pessoal / todos",
    "exact": "exatos",
    "exchange": "trocar",
    "exchange rate": "taxa de câmbio",
    "exciting": "empolgante",
    "excuse me": "com licença",
    "exhausted": "exausto",
    "experience": "experiência",
    "experiência e carreira: hear about": "ficar sabendo de",
    "explicações e liberação: miles": "milhas",
    "express": "expresso",
    "extend": "estender",
    "extra": "extras",
    "extra fee": "taxa extra",
    "fair": "justo",
    "fair point": "ponto justo",
    "fall behind": "ficar para trás",
    "far": "longe",
    "fast": "rápido",
    "fast learner": "aprende rápido",
    "fasten": "apertar",
    "faster": "mais rápido",
    "favorite": "favorita",
    "fazendo o pedido: ready": "pronto",
    "fazer e atender: phone": "telefone",
    "feedback": "retorno",
    "feel better": "melhorar",
    "feeling": "sentindo-se",
    "feeling sick": "sentindo-se mal",
    "fever": "febre",
    "few": "alguns",
    "figure out": "descobrir / resolver",
    "file a police report": "fazer boletim de ocorrência",
    "final": "final / finais",
    "final stop": "destino final",
    "finance": "financeiro",
    "find": "encontrar / achar",
    "fingers crossed": "dedos cruzados",
    "finish": "terminar",
    "finished": "terminado",
    "first": "primeiro",
    "fish": "peixe",
    "fit": "servir",
    "fitting room": "provador",
    "fix": "consertar / conserto",
    "fixed": "corrigi / consertada",
    "flagging": "sinalizar",
    "flexible": "flexível",
    "flight": "voo",
    "floor": "andar",
    "fluent": "fluente",
    "focus": "focar",
    "focused": "focado",
    "follow": "seguir",
    "follow up": "acompanhar / cobrar retorno / enviar em seguida",
    "follow-up": "acompanhamento / lembrete",
    "follower": "seguidor",
    "food": "comida",
    "foot": "pé",
    "for here": "para comer aqui",
    "for sure": "com certeza",
    "for what it's worth": "pelo que vale",
    "forecast": "previsão",
    "forget": "esquecer",
    "former": "antigo",
    "found": "achei",
    "free": "grátis / livre / livres",
    "free to go": "liberado para ir",
    "friend": "amigo",
    "fries": "batata frita",
    "front": "frente",
    "full coverage": "cobertura total",
    "full insurance": "seguro total",
    "full tank": "tanque cheio",
    "funny thing": "o engraçado",
    "gain": "ganhar",
    "gas station": "posto de gasolina",
    "gate": "portão de embarque",
    "gave up": "desisti",
    "get away": "viajar / escapar",
    "get back": "retornar",
    "get started": "preparar / começar",
    "get there": "chegar lá",
    "get through": "completar a ligação",
    "getting": "conseguindo",
    "glad": "ainda bem",
    "glove compartment": "porta-luvas",
    "go ahead": "pode falar",
    "go for it": "ir em frente",
    "go over": "revisar",
    "go through": "revisar",
    "going forward": "daqui para frente",
    "gonna": "vamos / vai / vou",
    "good call": "boa sacada",
    "gotta": "temos que / precisa",
    "gotten back": "respondeu",
    "grab": "tomar / pegar",
    "grabbing": "pegar / sair para",
    "grammar": "gramática",
    "grilled": "grelhado",
    "groceries": "compras de mercado",
    "growing": "crescendo",
    "growth": "crescimento",
    "guess": "adivinha",
    "guichê e motivo: wait": "esperar",
    "guitar": "violão / guitarra",
    "guy": "cara",
    "hadn't": "não tinha",
    "haircut": "corte de cabelo",
    "half": "metade",
    "handle": "arroba / usuário / lidar com",
    "hands": "mãos",
    "hang in there": "aguenta firme",
    "hang on": "esperar",
    "hang out": "sair / passar tempo junto",
    "happened": "aconteceu",
    "hard deadline": "prazo rígido",
    "hard worker": "trabalhador dedicado",
    "hasn't": "ainda não",
    "have a seat": "sentar-se",
    "headache": "dor de cabeça",
    "heading": "indo / dirigindo-se",
    "heading out": "saindo",
    "heads-up": "aviso prévio",
    "hear": "ouvir",
    "hear back": "ter retorno",
    "hearing out": "ouvir até o fim",
    "heart": "coração",
    "heater": "aquecedor",
    "held up": "atrasado",
    "help": "ajudar",
    "high-speed": "alta velocidade",
    "highlight": "ponto alto",
    "hire": "contratar",
    "hiring process": "processo seletivo",
    "hit": "cumprir / atingir",
    "hold on": "aguardar",
    "holding": "aguardar na linha",
    "home": "casa",
    "homemade": "artesanal / caseira",
    "honest": "honesto",
    "honestly": "sinceramente",
    "hot": "quente",
    "hot water": "água quente",
    "hotel": "hotel",
    "hour": "hora",
    "hours": "horas",
    "house": "casa",
    "how much": "quanto custa",
    "how often": "de quanto em quanto tempo",
    "huge": "enorme",
    "human": "humana",
    "hurt": "doer",
    "husband": "marido",
    "hybrid": "híbrido",
    "ice": "gelo",
    "iced tea": "chá gelado",
    "ignore": "ignorar",
    "impressive": "impressionante",
    "improve": "melhorar",
    "in a nutshell": "em resumo",
    "in common": "em comum",
    "in stock": "em estoque",
    "in the end": "no final",
    "in writing": "por escrito",
    "include": "incluir",
    "included": "incluído",
    "instead": "em vez disso",
    "instead of": "em vez de",
    "insurance": "seguro",
    "intention": "intenção",
    "interesting": "interessante",
    "internships": "estágios",
    "into": "curtir / gostar de",
    "intro": "introdução",
    "ironing out": "ajustes finais",
    "issue": "problema",
    "issuing": "emitindo",
    "itemized receipt": "recibo detalhado",
    "items": "itens",
    "jacket": "jaqueta",
    "jumping on": "agir rápido em",
    "just in case": "por precaução",
    "keep": "ficar com / manter",
    "keep going": "continuar andando",
    "keep in the loop": "manter por dentro",
    "keep in touch": "manter contato",
    "ketchup": "ketchup",
    "key card": "cartão-chave",
    "keys": "chaves",
    "kick off": "começar",
    "land": "pousar",
    "landed": "pousou",
    "language": "idioma",
    "large": "grande",
    "late": "tarde",
    "later": "mais tarde",
    "latest": "último",
    "launch": "lançamento",
    "launching": "lançar",
    "leader": "líder",
    "leadership": "liderança",
    "leading": "liderando",
    "lean": "enxuto",
    "leaning toward": "tendendo a",
    "learning": "aprendendo / aprender",
    "leave": "deixar / sair",
    "left": "esquerda / restantes / saído / deixado",
    "let know": "avisar",
    "let off": "liberar",
    "letting know": "avisar",
    "license": "habilitação",
    "lifesaver": "anjo / salvador",
    "lights": "luzes",
    "limit": "limite",
    "line": "linha / fila",
    "live": "morar / viver",
    "living": "sustento / profissão",
    "local": "local",
    "lock in": "garantir",
    "locker rooms": "vestiários",
    "long time no see": "quanto tempo",
    "look into": "verificar",
    "look over": "dar uma olhada",
    "looked into": "investiguei",
    "looking back": "olhando para trás",
    "looking for": "procurando",
    "looking forward to": "ansioso para",
    "loop in": "colocar em cópia",
    "looped in": "incluído",
    "lost": "perdido / perdi",
    "loud and clear": "alto e claro",
    "low fade": "degradê baixo",
    "luggage": "bagagem",
    "machine": "aparelho",
    "main": "principais",
    "make a call": "fazer ligação / fazer uma ligação",
    "make an appointment": "marcar consulta",
    "make sure": "garantir",
    "makes sense": "faz sentido",
    "mall": "shopping",
    "manager": "gerente",
    "manual": "manual",
    "map": "mapa",
    "meal": "refeição / combo",
    "medical report": "laudo médico",
    "medication": "medicação",
    "medications": "medicamentos",
    "medicine": "remédio",
    "medium": "médio / média",
    "medium rare": "ao ponto para malpassado",
    "meet": "conhecer / encontrar / encontrar-se",
    "meet halfway": "chegar a um meio-termo",
    "meeting": "reunião / conhecer",
    "member": "aluno / membro",
    "mention": "citar",
    "menus": "cardápios",
    "message": "mensagem / recado",
    "metrics": "métricas",
    "might've": "pode ter / talvez tenha",
    "mild": "leve",
    "milk": "leite",
    "mind": "importar-se",
    "minutes": "minutos",
    "mirror": "espelho",
    "miss": "perder",
    "missed": "perdeu",
    "mobile": "móveis",
    "module": "módulo",
    "mom": "mãe",
    "moment": "momento / tempinho",
    "months": "meses",
    "morning": "manhã",
    "motivated": "motivado",
    "motivates": "motiva",
    "museum": "museu",
    "music": "música",
    "name": "nome",
    "napkin": "guardanapo",
    "navy blue": "azul-marinho",
    "near": "perto",
    "nearby": "por perto",
    "nearest": "mais próximo",
    "next": "próximo",
    "next steps": "próximos passos",
    "next to": "ao lado de",
    "night": "noite",
    "nights": "noites",
    "no kidding": "sério mesmo",
    "note": "anotar",
    "noted": "anotado",
    "notice": "perceber",
    "notice period": "prazo de aviso prévio",
    "number": "número",
    "numbers": "números",
    "nuts": "nozes / castanhas",
    "odds": "chances / probabilidades",
    "off": "desligado",
    "offer": "oferecer",
    "offered": "ofereceu",
    "office": "escritório",
    "office gossip": "fofoca no escritório",
    "officer": "oficial",
    "offline-first": "que funcionam offline",
    "on foot": "a pé",
    "on hand": "em mãos",
    "on the fence": "em cima do muro",
    "on the flip side": "por outro lado",
    "on the one hand": "por um lado",
    "on the other hand": "por outro lado",
    "on the safe side": "para garantir",
    "on the same page": "alinhados / na mesma sintonia",
    "on the way": "no caminho",
    "on time": "no horário",
    "one-pager": "resumo de uma página",
    "onions": "cebola",
    "open": "abrir",
    "opinion": "opinião",
    "order": "pedir / pedido",
    "out": "queimada",
    "out of nowhere": "do nada",
    "outlets": "tomadas",
    "outside": "lá fora / do lado de fora",
    "over": "por cima / acima",
    "overall": "no geral",
    "overcharged": "cobrado a mais",
    "overhead bin": "bagageiro superior",
    "overpromise": "prometer além da conta",
    "ownership": "responsabilidade / protagonismo",
    "pain": "dor",
    "paperwork": "documentos",
    "park": "parque",
    "partner airline": "companhia parceira",
    "party": "grupo / mesa",
    "passport": "passaporte",
    "password": "senha",
    "pasta": "massa",
    "patience": "paciência",
    "pay": "pagar",
    "payment terms": "prazos de pagamento",
    "penicillin": "penicilina",
    "perspective": "perspectiva",
    "pet peeves": "coisas que irritam",
    "pharmacy": "farmácia",
    "phase": "dividir em fases",
    "phone": "telefone / celular",
    "pick up": "atender / pegar / buscar",
    "pickles": "picles",
    "picture": "foto",
    "picture this": "imagina a cena",
    "pill": "comprimido",
    "pilot": "fazer um piloto",
    "ping": "chamar / mandar mensagem",
    "pitch": "propor",
    "plane": "avião",
    "plans": "planos",
    "platform": "plataforma",
    "play it by ear": "ir vendo na hora",
    "playing": "tocar",
    "pleasure": "prazer / lazer",
    "pocket": "bolso",
    "point": "ponto de vista / ponto",
    "police": "polícia",
    "police station": "delegacia",
    "pops up": "surgir",
    "position": "vaga / cargo",
    "possibility": "possibilidade",
    "possible": "possível",
    "post": "publicar",
    "pouring rain": "temporal",
    "practice": "prática",
    "practicing": "praticando / praticar",
    "preaching to the choir": "pregando para convertidos",
    "prepaid": "pré-pago",
    "prescribe": "receitar",
    "prescribed": "receitada",
    "prescription": "receita médica",
    "price": "preço",
    "print": "imprimir",
    "problem": "problema",
    "problemas de sinal: tried": "tentei",
    "procrastinate": "procrastinar",
    "procurando e tamanhos: looking for": "procurando",
    "product": "produto",
    "productive": "produtivo",
    "professional": "profissional",
    "projects": "projetos",
    "proposal": "proposta",
    "provador e caixa: shirt": "camisa",
    "pull over": "parar veículo",
    "pulled off": "dado conta / realizado",
    "purpose": "propósito / motivo",
    "push back": "adiar",
    "put off": "adiar",
    "quarter": "trimestre",
    "questions": "dúvidas / perguntas",
    "quick": "rápida / rápido",
    "quickly": "rápido",
    "rain": "chuva",
    "ran into": "encontrei por acaso",
    "ran out of": "fiquei sem",
    "reach into": "abrir / colocar a mão em",
    "ready": "pronto / prontos",
    "real": "reais",
    "realize": "perceber",
    "rebook": "realocar / remarcar",
    "recados e transferência: office": "escritório",
    "receipt": "recibo / nota fiscal / comprovante",
    "reception": "recepção",
    "recommend": "recomendar",
    "redlines": "revisões sugeridas",
    "refills": "refis",
    "refund": "reembolso",
    "refunded": "reembolsei",
    "registration": "documento do veículo",
    "relaxing": "relaxando",
    "release": "lançamento",
    "relief": "alívio",
    "remove": "remover",
    "rental agreement": "contrato de aluguel",
    "rental car": "carro alugado",
    "repeat": "repetir",
    "replacing": "substituindo",
    "reply": "responder",
    "report": "relatório / relatar",
    "require": "exigir",
    "reservation": "reserva",
    "reset": "reiniciar",
    "responsibility": "responsabilidade",
    "rest": "descansar / descanso",
    "restaurant": "restaurante",
    "restrições e conta: order": "pedido",
    "retention": "retenção",
    "return": "volta / retorno / devolver",
    "review": "revisar / revisão",
    "reviewed": "revisei",
    "rework": "retrabalho",
    "rice": "arroz",
    "ride": "carona",
    "right": "direita",
    "right away": "imediatamente / agora mesmo / logo agora",
    "ringing": "tocando",
    "river": "rio",
    "role": "cargo / função",
    "rollout": "implantação",
    "room": "quarto",
    "rotina e perguntas finais: wrap up": "encerrar",
    "roughly": "por volta de",
    "router": "roteador",
    "rules": "regras",
    "run": "correr / sair rápido",
    "run late": "atrasar-se",
    "runny nose": "nariz escorrendo",
    "rush": "pressa / fazer correndo",
    "safe": "seguro / segura / bom / com cuidado / segurança",
    "safely": "com segurança",
    "salary expectations": "pretensão salarial",
    "salão e barbearia: appointment": "horário marcado",
    "sauces": "molhos",
    "saved": "poupou",
    "scan": "escanear",
    "schedule": "cronograma",
    "scissors": "tesoura",
    "scope": "escopo",
    "screen": "tela",
    "seatbelt": "cinto de segurança",
    "seated": "acomodado",
    "second": "segundo",
    "seeing": "ver",
    "selected": "selecionado",
    "self check-in": "check-in autônomo",
    "send": "enviar / mandar",
    "send over": "enviar",
    "sent over": "mandou / mandar",
    "service": "serviço / gorjeta",
    "service agreement": "contrato de prestação de serviços",
    "set off": "partir / sair",
    "set up": "deixar pronto",
    "sets": "séries",
    "share": "compartilhar",
    "shared": "compartilhado",
    "shopping mall": "shopping",
    "short": "curta / curto",
    "should've": "deveria ter",
    "shouldn't've": "não deveria ter",
    "show": "mostrar / show",
    "show up": "aparecer / comparecer",
    "shower": "chuveiro",
    "side": "acompanhamento",
    "side effects": "efeitos colaterais",
    "sides": "laterais",
    "sign": "assinar",
    "sign off": "encerrar / aprovar",
    "signal": "sinal",
    "signs": "placas",
    "signs off": "aprovar",
    "sim card": "chip de celular",
    "simple": "simples",
    "sintomas e dores: have a seat": "sentar-se",
    "size": "tamanho",
    "slides": "slides",
    "slightly": "um pouco",
    "slips through the cracks": "passe batido",
    "slower": "mais devagar",
    "slowly": "devagar",
    "small": "pequena",
    "smaller": "menor",
    "smooth": "tranquilo",
    "so far": "até agora",
    "soda machine": "máquina de refrigerante",
    "soon": "em breve",
    "sore throat": "dor de garganta",
    "sort out": "resolver",
    "sorting out": "resolver",
    "sound engineer": "engenheiro de som",
    "sounds like a plan": "combinado",
    "speak": "falar",
    "speak to": "falar com",
    "speak up": "falar mais alto",
    "speaking": "falar",
    "specific": "específico",
    "speed": "velocidade",
    "speeding": "acima da velocidade",
    "sprain": "entorse",
    "sprained": "torci",
    "spreadsheet": "planilha",
    "sprint": "ciclo de trabalho",
    "stages": "etapas",
    "standby": "lista de espera",
    "staring": "olhando fixamente",
    "start": "começar",
    "startups": "startups",
    "station": "estação",
    "stats": "dados / estatísticas",
    "stay": "ficar / hospedar-se / estadia",
    "stay in touch": "manter contato",
    "stayed home": "ficado em casa",
    "staying": "ficando / hospedado",
    "steak": "bife",
    "steering wheel": "volante",
    "stepping outside": "saindo lá fora",
    "stolen": "roubada",
    "stomachache": "dor de estômago",
    "stop": "parar",
    "stow": "guardar",
    "straight": "reto / em frente",
    "street": "rua",
    "strengths": "pontos fortes",
    "stressed": "estressado",
    "strict": "rígidas",
    "strong": "forte",
    "stronger": "mais forte",
    "stuck": "travados / presos",
    "student": "estudante",
    "studio": "estúdio",
    "stuffy nose": "nariz entupido",
    "style": "estilo",
    "subway": "metrô",
    "subway station": "estação de metrô",
    "sugar": "açúcar",
    "suggestions": "sugestões",
    "suits": "combina / favorece",
    "summary": "resumo",
    "summit": "evento / cúpula",
    "sweetie": "querido/a",
    "swelling": "inchaço",
    "switch": "mudar",
    "symptoms": "sintomas",
    "sync": "alinhar",
    "t-shirt": "camiseta",
    "table": "mesa",
    "tagged": "etiquetada",
    "taillight": "lanterna traseira",
    "take": "levar / visão / opinião",
    "take off": "decolar",
    "take ownership": "assumir responsabilidade",
    "talents": "talentos",
    "talk": "palestra",
    "talking": "conversar",
    "tap water": "água da torneira",
    "taxi": "táxi",
    "team": "equipe / time",
    "teams": "equipes",
    "teamwork": "trabalho em equipe",
    "technology": "tecnologia",
    "tell": "pedir / dizer / contar / falar",
    "tender to the touch": "sensível ao toque",
    "term": "vigência",
    "terminal": "terminal",
    "termination clause": "cláusula de rescisão",
    "text": "mandar mensagem / trocar mensagem",
    "thoughtfully": "com critério",
    "thousand": "mil",
    "thread": "cadeia de e-mails",
    "through": "por dentro / através",
    "throw in": "incluir de bônus",
    "throw out": "jogar fora",
    "ticket": "ingresso / multa",
    "tickets": "passagens",
    "tight": "apertada",
    "time": "tempo / horário",
    "timeline": "cronograma",
    "tip": "gorjeta",
    "to be honest": "para ser sincero",
    "to go": "para viagem",
    "today": "hoje",
    "together": "juntos",
    "tomorrow": "amanhã",
    "tonight": "hoje à noite",
    "tools": "ferramentas",
    "top": "parte de cima",
    "total": "total",
    "totals": "totais",
    "touch base": "retomar contato",
    "tough spot": "saia justa / situação difícil",
    "tourist": "turístico",
    "towels": "toalhas",
    "town": "cidade",
    "traffic": "trânsito",
    "train": "trem",
    "training": "treinamento",
    "transaction": "transação",
    "trash": "lixo",
    "travel": "viagem",
    "travel insurance": "seguro viagem",
    "traveling": "viajando",
    "trim": "aparar",
    "trip": "viagem",
    "trouble": "problema",
    "trunk": "porta-malas",
    "try": "tentar",
    "try on": "experimentar",
    "turn left": "virar à esquerda",
    "turn off": "apagar / desligar",
    "turn on": "ligar",
    "turn right": "virar à direita",
    "turnaround": "agilidade / retorno",
    "turned out": "acabou sendo",
    "turns out": "acabou que",
    "twisted": "torci",
    "unblock": "desbloquear",
    "uncomfortable": "desconfortável",
    "under the weather": "meio indisposto",
    "understand": "entender",
    "unforgettable": "inesquecível",
    "unique": "único",
    "unlocked": "desbloqueado",
    "up for": "topar",
    "up to": "fazendo ultimamente",
    "update": "atualização / atualizar",
    "updated": "atualizada",
    "urgent": "urgente",
    "urgent care": "pronto-atendimento",
    "using": "usando",
    "vacation": "férias",
    "visit": "visita",
    "visiting": "visitando",
    "voice": "voz",
    "vomiting": "vomitando",
    "voucher": "vale",
    "wait": "aguardar",
    "waiting": "esperar",
    "walk": "caminhar",
    "walk through": "revisar passo a passo",
    "walk-in": "sem agendamento",
    "walk-in clinic": "clínica sem agendamento",
    "wallet": "carteira",
    "wanna": "quer / quero",
    "warm up": "esquentar",
    "warning": "advertência",
    "watch": "cuidar / observar",
    "watch for": "ficar atento a",
    "water": "água",
    "way": "caminho / jeito",
    "weak": "fraco",
    "weakness": "ponto fraco",
    "wear": "vestir",
    "week": "semana",
    "weekday": "dia útil",
    "weekend": "fim de semana",
    "weeks": "semanas",
    "went down": "diminuiu",
    "white": "branca",
    "wiggle room": "margem de manobra",
    "win-win": "ganha-ganha",
    "window seat": "assento na janela",
    "work": "trabalhar / trabalho / funcionar",
    "work in": "revezar",
    "work remotely": "trabalhar remotamente",
    "worked out": "deu certo",
    "workflow": "fluxo de trabalho",
    "working": "trabalhando / funcionando",
    "working on": "ainda comendo / trabalhando em",
    "workout": "treino",
    "works": "funciona / fica bom",
    "worried": "preocupado",
    "worry": "preocupar-se",
    "wrap up": "encerrar",
    "write down": "anotar",
    "writing": "escrevendo",
    "written": "por escrito",
    "written approval": "aprovação por escrito",
    "written proof": "comprovante por escrito",
    "x-ray": "raio-X",
    "year": "ano",
    "years": "anos",
    "yellow": "amarela",
    "yesterday": "ontem",
    "you'd better": "é melhor você",
    "yourself": "você mesmo"
  };

  const USAGE_CONTEXT_HINTS = {
    "hi": "Usada para cumprimentar alguém de forma amigável e informal ao iniciar uma conversa.",
    "hello": "Usada para cumprimentar qualquer pessoa em situações formais ou informais, pessoalmente ou ao telefone.",
    "hey": "Usada entre amigos, colegas próximos ou para chamar a atenção de alguém de modo bem descontraído.",
    "bye": "Usada ao se despedir no dia a dia em conversas leves ou cotidianas.",
    "goodbye": "Usada para despedidas um pouco mais formais ou definitivas.",
    "morning": "Usada em cumprimentos ('Good morning') ou para se referir ao período da manhã.",
    "afternoon": "Usada em cumprimentos ('Good afternoon') ou compromissos no período da tarde.",
    "night": "Usada para falar da noite ou se despedir antes de dormir ('Good night').",
    "sorry": "Usada para pedir desculpas por um erro, atraso ou quando você não entendeu o que foi dito.",
    "excuse me": "Usada antes de abordar um desconhecido, pedir licença ou chamar a atenção de um atendente.",
    "would": "Usada para fazer pedidos e ofertas com muita educação (ex.: 'I would like...' = eu gostaria).",
    "could": "Usada para pedir favores ou fazer solicitações educadas (ex.: 'Could you help me?').",
    "can": "Usada para falar de habilidades, possibilidades ou fazer pedidos diretos no dia a dia.",
    "should": "Usada para dar conselhos, sugestões ou falar sobre o que é recomendado fazer.",
    "must": "Usada para regras obrigatórias, documentos exigidos ou algo indispensável.",
    "may": "Usada para pedir permissão de forma formal e cortês (ex.: 'May I come in?').",
    "might": "Usada para expressar uma possibilidade incerta ('talvez aconteça').",
    "reservation": "Usada em hotéis, restaurantes ou locadoras para confirmar ou fazer uma reserva em seu nome.",
    "passport": "Usada no aeroporto, imigração e check-in internacional ao apresentar seu documento de viagem.",
    "gate": "Usada no aeroporto para localizar o portão de embarque do seu voo.",
    "luggage": "Usada ao despachar malas, retirar bagagens na esteira ou relatar extravio em viagens.",
    "carry-on": "Usada no aeroporto e no avião para se referir à bagagem de mão que vai na cabine.",
    "window seat": "Usada no check-in do voo para pedir ou confirmar o assento junto à janela.",
    "aisle": "Usada em supermercados e lojas para localizar os corredores de produtos (ou assento no corredor no avião).",
    "flight": "Usada em aeroportos e viagens para falar sobre horários, conexões, atrasos ou embarque de voo.",
    "ticket": "Usada ao comprar ou apresentar passagens de transporte, ingressos de atrações ou multas de trânsito.",
    "check": "Usada em restaurantes nos EUA para pedir a conta ('the check') ou para conferir/examinar algo.",
    "receipt": "Usada em lojas, caixas e restaurantes ao pedir o comprovante de pagamento ou nota fiscal.",
    "menus": "Usada na chegada ao restaurante para pedir ou consultar os cardápios de pratos e bebidas.",
    "napkin": "Usada em restaurantes e lanchonetes para pedir guardanapos ao atendente.",
    "table": "Usada na chegada a um restaurante para pedir uma mesa conforme o número de pessoas.",
    "party": "Usada na recepção de restaurantes para informar quantas pessoas estão no seu grupo ('party of two').",
    "straight": "Usada ao pedir ou dar direções na rua para indicar que se deve seguir em frente sem virar.",
    "turn left": "Usada ao dar ou seguir direções para virar à esquerda em uma rua ou esquina.",
    "turn right": "Usada ao dar ou seguir direções para virar à direita em uma rua ou esquina.",
    "corner": "Usada para indicar pontos de referência na cidade ('on the corner' = na esquina).",
    "left": "Usada para indicar direção à esquerda, itens restantes ou o passado de sair/deixar.",
    "right": "Usada para indicar direção à direita ou confirmar que algo está certo.",
    "subway": "Usada nos EUA para se referir ao metrô ao pedir orientações de transporte urbano.",
    "cash": "Usada no caixa de lojas e restaurantes para informar ou pagar em dinheiro em espécie.",
    "card": "Usada para pagar com cartão de crédito/débito ou se referir a cartões de acesso.",
    "credit card": "Usada em pagamentos de compras, hotéis, restaurantes e aluguel de carros.",
    "for here": "Usada em cafés e lanchonetes quando você vai consumir o pedido no próprio local.",
    "to go": "Usada em cafés e restaurantes quando você quer levar o pedido para viagem.",
    "size": "Usada em lojas de roupas e calçados para pedir ou verificar o tamanho ideal (P, M, G).",
    "try on": "Usada em lojas de roupas para pedir para experimentar uma peça no provador.",
    "fitting room": "Usada em lojas de roupas para perguntar onde fica o provador.",
    "medicine": "Usada em farmácias e consultas médicas para pedir ou explicar o uso de remédios.",
    "pain": "Usada em consultas médicas ou emergências para descrever onde e como você sente dor.",
    "headache": "Usada em farmácias, trabalho ou consultas para avisar que está com dor de cabeça.",
    "meeting": "Usada no ambiente profissional para falar de reuniões de equipe, clientes ou agenda de trabalho.",
    "schedule": "Usada no trabalho, estudos e viagens para organizar horários, compromissos e cronogramas.",
    "experience": "Usada em entrevistas de emprego e conversas profissionais para falar da sua bagagem e vivência.",
    "strengths": "Usada em entrevistas de emprego para destacar seus pontos fortes e habilidades.",
    "weakness": "Usada em entrevistas de emprego para comentar um ponto fraco ou área de melhoria.",
    "actually": "Usada em conversas para corrigir suavemente uma ideia ou esclarecer o que realmente aconteceu ('na verdade').",
    "lost": "Usada em situações de aperto quando você se perdeu na cidade ou perdeu um objeto/documento.",
    "keep in touch": "Usada ao se despedir ou fazer networking para combinar de manter contato.",
    "makes sense": "Usada no trabalho e em conversas para confirmar que uma ideia ou explicação faz sentido.",
    "right away": "Usada no trabalho, banco ou atendimento para indicar que algo será feito imediatamente.",
    "figure out": "Phrasal verb muito comum para dizer que você vai descobrir, entender ou resolver algo.",
    "look into": "Phrasal verb usado no trabalho e suporte para dizer que vai verificar ou investigar um caso.",
    "follow up": "Phrasal verb profissional usado para acompanhar uma pendência ou cobrar um retorno.",
    "on the same page": "Expressão muito usada no trabalho e em negociações para dizer que todos estão alinhados."
  };

  const STOPWORDS = new Set([
    "a", "an", "the", "to", "of", "in", "on", "at", "is", "am", "are", "was", "were",
    "and", "or", "but", "for", "with", "my", "your", "his", "her", "our", "their",
    "it", "it's", "this", "that", "you", "i", "i'm", "we", "he", "she", "they", "me", "so", "too"
  ]);

  const PROPER_KEEP = new Set([
    "I", "I'm", "I'd", "I'll", "I've", "WhatsApp", "Instagram", "Facebook", "LinkedIn",
    "TikTok", "TV", "ID", "PIN", "SIM", "Wi-Fi", "USA", "UK", "Brazil", "Canada", "English",
    "Coke", "Sam", "Ana", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
    "ATM", "AC", "CFO", "X-ray", "T-shirt", "SIM card"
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

  function withAssetVersion(url) {
    if (!url) return '';
    if (!ASSET_VERSION) return url;
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}v=${encodeURIComponent(ASSET_VERSION)}`;
  }

  function getImageCandidates(lessonId, card, cardIndex) {
    const cleanBase = IMAGE_BASE_PATH.replace(/\/+$/, '');
    const slug = slugifyWord(card.word);
    const firstWordSlug = slugifyWord(String(card.word || '').split(/\s+/)[0]);
    const candidates = [];

    if (slug) {
      candidates.push(withAssetVersion(`${cleanBase}/${slug}.png`));
    }

    if (Number(lessonId) === 1 && SCENE_1_FILE_HINTS[cardIndex]) {
      SCENE_1_FILE_HINTS[cardIndex].forEach((fileName) => {
        candidates.push(withAssetVersion(`${cleanBase}/${fileName}`));
      });
    }

    if (firstWordSlug && firstWordSlug !== slug) {
      candidates.push(withAssetVersion(`${cleanBase}/${firstWordSlug}.png`));
    }

    if (slug) {
      const numPrefix = String(cardIndex + 1).padStart(2, '0');
      candidates.push(withAssetVersion(`${cleanBase}/${numPrefix}_${slug}.png`));
    }

    return Array.from(new Set(candidates));
  }

  function normalizeDisplayWord(raw) {
    if (PROPER_KEEP.has(raw)) return raw;
    const upperFix = raw.replace(/^i('m|'d|'ll|'ve)?$/i, (m) => 'I' + m.slice(1).toLowerCase());
    if (upperFix !== raw) return upperFix;
    return raw.toLowerCase();
  }

  function lookupWordMeaning(word, lesson) {
    const lower = word.toLowerCase();
    const keywords = (lesson && lesson.keywords) || [];
    const pronGuide = window.PRONUNCIATION_GUIDE || [];
    const falseFriends = window.FALSE_FRIENDS || [];

    const pronMatch = pronGuide.find(p => (p.word || '').toLowerCase() === lower);
    const ffMatch = falseFriends.find(f => (f.word || '').toLowerCase() === lower);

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

  function buildUsageContextExplanation(card, lesson) {
    const lower = (card.word || '').toLowerCase().trim();
    const cat = (lesson && lesson.category) || 'Cotidiano';
    const title = (lesson && lesson.title) || '';
    const isMultiWord = /\s/.test(lower);

    if (USAGE_CONTEXT_HINTS[lower]) {
      return USAGE_CONTEXT_HINTS[lower];
    }

    if (isMultiWord) {
      return `Expressão prática essencial no contexto de ${cat} ("${title}"), usada pelos nativos como bloco natural para comunicar "${card.pt}".`;
    }

    if (card.isKeyword && card.kwPhrase && card.kwPhrase.toLowerCase() !== lower) {
      return `Vocabulário-chave usado no contexto de ${cat} ("${title}"), especialmente dentro da expressão "${card.kwPhrase}" para comunicar ideias práticas nessa situação.`;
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
          kwPhrase: cleanEn,
          isStopword: false,
          occurrences: 1
        };
      });
    }

    const dialogue = (lesson && lesson.dialogue) || [];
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

  function renderFrontVisual(lessonId, card, cardIndex, isMastered, isReview) {
    const statusBadge = isMastered
      ? '<span class="fc-status-pill ok">✅ Já sei</span>'
      : (isReview ? '<span class="fc-status-pill warn">🟠 Revisar</span>' : '');

    if (!deckState.useArtwork) {
      return `
        <div class="fc-card-emblem">
          <div class="fc-suit-center">${card.isKeyword ? '⭐' : '🃏'}</div>
          ${statusBadge}
        </div>
      `;
    }

    const candidates = getImageCandidates(lessonId, card, cardIndex);
    const primarySrc = candidates[0] || '';
    const fallbackAttr = escapeHtml(JSON.stringify(candidates.slice(1)));

    return `
      <div class="fc-card-artwork-wrap" style="position:absolute;inset:0;width:100%;height:100%;padding:0;margin:0;z-index:1;display:flex;align-items:center;justify-content:center;pointer-events:none;">
        <img
          id="fc-card-img"
          src="${escapeHtml(primarySrc)}"
          data-fallbacks="${fallbackAttr}"
          alt="${escapeHtml(card.word)}"
          class="fc-card-artwork"
          loading="eager"
          style="width:100%;height:100%;max-width:100%;max-height:100%;object-fit:cover;object-position:center 20%;border-radius:0;display:block;"
        />
        <div class="fc-card-emblem fc-img-fallback" id="fc-img-fallback" style="display:none;">
          <div class="fc-suit-center">${card.isKeyword ? '⭐' : '🃏'}</div>
        </div>
        ${statusBadge ? `<div class="fc-artwork-status" style="position:absolute;top:52px;left:50%;transform:translateX(-50%);z-index:4;">${statusBadge}</div>` : ''}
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

          <div class="fc-card-stage" style="min-height:410px;">
            <div
              class="fc-playing-card ${deckState.flipped ? 'is-flipped' : ''} ${isMastered ? 'is-mastered' : ''}"
              id="fc-flip-card"
              tabindex="0"
              role="button"
              aria-label="Carta de flashcard. Clique para virar automaticamente."
              style="width:280px;height:390px;"
            >
              <div class="fc-face fc-front" style="position:relative;overflow:hidden;padding:0;display:flex;flex-direction:column;justify-content:space-between;">
                <div class="fc-card-top-row" style="position:relative;z-index:4;padding:12px 12px 0;">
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

                <div class="fc-front-bottom" style="position:relative;z-index:4;margin-top:auto;width:100%;padding:24px 12px 14px;text-align:center;background:linear-gradient(to top,rgba(255,255,255,0.97) 58%,rgba(255,255,255,0.78) 82%,rgba(255,255,255,0) 100%);">
                  <div class="fc-word-bottom" style="font-size:1.55rem;font-weight:800;color:#0f172a;line-height:1.15;">${escapeHtml(card.word)}</div>
                  <div class="fc-tap-hint" style="font-size:0.75rem;color:#475569;margin-top:3px;">Toque na carta para virar</div>
                </div>
              </div>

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
