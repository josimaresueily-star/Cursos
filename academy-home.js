/* FalaFácil Academy — início, trilhas, nivelamento e navegação por telas.
   Cada clique abre a sua própria tela (início, aula, trilhas, flashcard,
   nivelamento), como um aplicativo: só uma tela fica visível de cada vez,
   sempre do topo, com botão de voltar claro. A aula em si (7 etapas, prova,
   tutor, progresso) continua sendo do app.js — aqui só mostramos/escondemos. */
(function () {
  'use strict';

  var TRAILS = [
    { id: 'primeiros-passos', image: 'assets/trail-primeiros-passos.jpg', icon: '👋', title: 'Primeiros passos e vida social',
      desc: 'apresentar-se • conversar • fazer amigos', lessons: [1, 2, 27, 28, 52] },
    { id: 'viagem', image: 'assets/trail-viagem.jpg', icon: '✈️', title: 'Viagem e imigração',
      desc: 'aeroporto • hotel • imigração • passeios', lessons: [3, 4, 5, 9, 10, 11, 12, 13, 14, 15, 16, 51, 59] },
    { id: 'comer-comprar', image: 'assets/trail-comer-comprar.jpg', icon: '🛒', title: 'Comer, comprar e resolver',
      desc: 'café • restaurante • lojas • serviços', lessons: [6, 8, 17, 18, 19, 20, 21, 22, 26] },
    { id: 'saude', image: 'assets/trail-saude.jpg', icon: '🩺', title: 'Saúde, farmácia e emergências',
      desc: 'farmácia • médico • socorro', lessons: [7, 23, 24, 25, 33, 60] },
    { id: 'trabalho', image: 'assets/trail-trabalho.jpg', icon: '💼', title: 'Trabalho e carreira',
      desc: 'entrevista • reuniões • clientes', lessons: [29, 34, 35, 36, 37, 38, 50, 57, 58, 65] },
    { id: 'moradia', image: 'assets/trail-moradia.jpg', icon: '🏠', title: 'Moradia, dinheiro e burocracia',
      desc: 'casa • banco • documentos', lessons: [39, 40, 41, 42, 43, 61] },
    { id: 'telefone', image: 'assets/trail-telefone.jpg', icon: '📞', title: 'Telefone, suporte e problemas',
      desc: 'ligações • suporte • imprevistos', lessons: [30, 31, 32, 47, 53] },
    { id: 'naturalidade', image: 'assets/trail-naturalidade.jpg', icon: '💬', title: 'Falar com naturalidade',
      desc: 'opiniões • histórias • expressões', lessons: [44, 45, 46, 48, 49, 54, 55, 56, 62, 63, 64] }
  ];

  var DEFAULT_LEVEL_FIRST = {1:1,2:9,3:17,4:27,5:34,6:43,7:49,8:54,9:57,10:62};

  /* 10 perguntas, do básico ao avançado. answer = índice da opção certa. */
  var QUESTIONS = [
    { q: 'How do you say “Bom dia, meu nome é Ana” in English?',
      options: ['Good night, I am Ana yesterday', 'Good morning, my name is Ana', 'Good morning, where is Ana?', 'Hello, Ana is my house'], answer: 1 },
    { q: 'Choose the correct sentence:',
      options: ['She don’t like coffee.', 'She doesn’t likes coffee.', 'She doesn’t like coffee.', 'She not like coffee.'], answer: 2 },
    { q: '“I would like a glass of water, please.” means:',
      options: ['Eu queria um copo de água, por favor.', 'Eu tenho um copo de água.', 'Onde fica a água?', 'A água está fria.'], answer: 0 },
    { q: 'Yesterday, we ___ to the airport by bus.',
      options: ['go', 'goes', 'went', 'gone tomorrow'], answer: 2 },
    { q: 'Which question is correct at a hotel?',
      options: ['Do you have a room available tonight?', 'You has room tonight?', 'Is room you tonight have?', 'Have you tonight room is?'], answer: 0 },
    { q: 'I have lived here ___ 2020.',
      options: ['for', 'since', 'from ago', 'until yesterday'], answer: 1 },
    { q: 'Choose the most natural sentence:',
      options: ['I am used to wake up early.', 'I used to waking up early every day now.', 'I’m used to waking up early.', 'I use to wake up early yesterday.'], answer: 2 },
    { q: 'If I ___ more time, I would travel more.',
      options: ['have', 'had', 'will have yesterday', 'am having last year'], answer: 1 },
    { q: 'The report ___ by the team last Friday.',
      options: ['finished', 'was finished', 'finishing', 'has finish'], answer: 1 },
    { q: 'Which sentence uses the expression correctly?',
      options: ['Let’s call it a day; we’ve done enough work.', 'Let’s call it a day yesterday tomorrow.', 'Call it a day the meeting is starting now please begin.', 'He called it a day to start working.'], answer: 0 }
  ];

  /* Trava de tela desde o carregamento: mesmo antes do login/init,
     a aula fica escondida até um clique abrir a tela da aula. */
  if (document.body && !document.body.getAttribute('data-ah-screen')) {
    document.body.setAttribute('data-ah-screen', 'home');
  }

  var opts = {};
  var root = null;
  /* Navegação por telas: uma de cada vez. */
  var currentScreen = 'home';      /* home | trails | trail | placement | flashcard | lesson */
  var currentTrailId = null;
  var returnTo = { screen: 'home', trailId: null };  /* para onde o Voltar da aula leva */
  var pendingReturn = null;        /* origem do clique que está abrindo a aula */

  function safe(fn, fallback) {
    try { var v = typeof fn === 'function' ? fn() : undefined; return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function levelFirstMap() {
    var m = {}, k;
    for (k in DEFAULT_LEVEL_FIRST) m[k] = DEFAULT_LEVEL_FIRST[k];
    var custom = (opts && opts.levelFirstLesson) || {};
    for (k in custom) if (custom[k]) m[k] = custom[k];
    return m;
  }
  function levelOfLesson(n) {
    var meta = metaOf(n);
    if (meta && meta.level) return meta.level;
    var map = levelFirstMap(), level = 1, l;
    for (l = 1; l <= 10; l++) if (map[l] && n >= map[l]) level = l;
    return level;
  }
  function metaOf(n) {
    var list = (opts && opts.lessonsMeta) || [];
    for (var i = 0; i < list.length; i++) if (list[i] && Number(list[i].n) === Number(n)) return list[i];
    return null;
  }
  function titleOf(n) {
    var m = metaOf(n);
    return (m && (m.title || m.name)) || ('Cenário ' + n);
  }

  function sceneImage(n) {
    n = Number(n);
    var num = (n < 10 ? '0' : '') + n;
    return 'assets/scene-' + num + (n >= 57 ? '.jpg' : '.webp');
  }
  function plural(n, one, many) { return n + ' ' + (Number(n) === 1 ? one : many); }
  function ensureRoot() {
    if (root && document.body.contains(root)) return root;
    root = document.getElementById('academy-home');
    if (!root) {
      root = document.createElement('section');
      root.id = 'academy-home';
      root.setAttribute('aria-label', 'Início da FalaFácil Academy');
      var host = document.getElementById('course-container') ||
                 document.querySelector('.main-area') || document.body;
      if (host.firstChild) host.insertBefore(root, host.firstChild);
      else host.appendChild(root);
    }
    return root;
  }
  function scrollToTop() {
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function lessonElements() {
    return ['academy-lesson-bar', 'lesson-hero', 'stage-viewport', 'stage-footer-nav']
      .map(function (id) { return document.getElementById(id); })
      .filter(function (el) { return !!el; });
  }
  function ensureLessonBar() {
    var bar = document.getElementById('academy-lesson-bar');
    if (bar) return bar;
    var hero = document.getElementById('lesson-hero');
    if (!hero || !hero.parentNode) return null;
    bar = document.createElement('div');
    bar.id = 'academy-lesson-bar';
    bar.className = 'ah-screen-bar';
    bar.innerHTML =
      '<button type="button" class="ah-btn ah-btn--ghost ah-btn--small" data-ah-back>← Voltar</button>' +
      '<span class="ah-screen-bar-title">Aula</span>' +
      '<button type="button" class="ah-btn ah-btn--ghost ah-btn--small" data-ah-home>🏠 Início</button>';
    hero.parentNode.insertBefore(bar, hero);
    bar.querySelector('[data-ah-back]').addEventListener('click', goBackFromLesson);
    bar.querySelector('[data-ah-home]').addEventListener('click', function () { showHome(); });
    return bar;
  }
  function backLabel() {
    if (returnTo.screen === 'trail') return '← Voltar à trilha';
    if (returnTo.screen === 'trails') return '← Voltar às trilhas';
    return '← Voltar ao início';
  }
  function setScreen(name, trailId) {
    currentScreen = name;
    currentTrailId = trailId || null;
    var isLesson = name === 'lesson';
    ensureRoot().style.display = isLesson ? 'none' : '';
    ensureLessonBar();
    lessonElements().forEach(function (el) { el.style.display = isLesson ? '' : 'none'; });
    if (document.body) document.body.setAttribute('data-ah-screen', name);
    var backBtn = document.querySelector('#academy-lesson-bar [data-ah-back]');
    if (backBtn) backBtn.textContent = backLabel();
    Array.prototype.forEach.call(document.querySelectorAll('[data-ah-nav]'), function (b) {
      var target = b.getAttribute('data-ah-nav');
      var active = target === name || (target === 'trails' && name === 'trail');
      b.classList.toggle('is-active', active);
      if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    scrollToTop();
  }
  function normalizedReturn() {
    if (currentScreen === 'trail' || currentScreen === 'trails' || currentScreen === 'home') {
      return { screen: currentScreen, trailId: currentTrailId };
    }
    return { screen: 'home', trailId: null }; /* nivelamento/flashcard: voltar ao início */
  }
  function goBackFromLesson() {
    if (returnTo.screen === 'trail' && returnTo.trailId) showTrails(returnTo.trailId);
    else if (returnTo.screen === 'trails') showTrails();
    else showHome();
  }
  /* Chamado pelo app.js sempre que uma aula é aberta de verdade
     (continuar, trilha, grade lateral, anterior/próxima, prova). */
  function showLessonScreen() {
    if (pendingReturn) { returnTo = pendingReturn; pendingReturn = null; }
    else if (currentScreen !== 'lesson') returnTo = normalizedReturn();
    setScreen('lesson');
  }
  function screenBarHtml(backText, backAct) {
    return '<div class="ah-screen-bar ah-screen-bar--in">' +
      '<button type="button" class="ah-btn ah-btn--ghost ah-btn--small" data-act="' + backAct + '">' + backText + '</button>' +
      '<button type="button" class="ah-btn ah-btn--ghost ah-btn--small" data-act="home">🏠 Início</button></div>';
  }
  function closeMobileSidebar() {
    ['sidebar', 'sidebar-backdrop'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('open');
    });
  }
  function ensureChromeNav() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ah-nav]'), function (b) {
      if (b.dataset.ahBound) return;
      b.dataset.ahBound = '1';
      b.addEventListener('click', function () {
        closeMobileSidebar();
        if (b.getAttribute('data-ah-nav') === 'trails') showTrails(); else showHome();
      });
    });
  }
  function notice(msg) {
    var el = ensureRoot().querySelector('.ah-notice');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ah-notice'; el.setAttribute('role', 'status');
      ensureRoot().appendChild(el);
    }
    el.textContent = msg;
  }
  function openLesson(n) {
    n = Number(n);
    var level = levelOfLesson(n);
    pendingReturn = normalizedReturn();
    if (typeof opts.openLesson === 'function') {
      try { opts.openLesson(n); return; } catch (e) { pendingReturn = null; /* cai no aviso abaixo */ }
    }
    pendingReturn = null;
    try {
      document.dispatchEvent(new CustomEvent('academy:open-lesson', { detail: { lesson: n, level: level } }));
    } catch (e) {}
    notice('Cenário ' + n + ' (nível ' + level + ') selecionado. Ligue opts.openLesson(n) para abrir a aula aqui.');
  }
  function speak(text) {
    try {
      if (!window.speechSynthesis || !text) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US'; u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function progressData() {
    var p = safe(opts.getProgress, null) || {};
    var done = Number(p.done != null ? p.done : (p.completedCount != null ? p.completedCount :
      (Array.isArray(p.completed) ? p.completed.length : NaN)));
    var total = Number(p.total || 65);
    var percent = Number(p.percent != null ? p.percent : (p.percentage != null ? p.percentage : NaN));
    var demo = !isFinite(done) && !isFinite(percent);
    if (demo) { done = 0; percent = 0; }
    if (!isFinite(done)) done = Math.round((percent / 100) * total);
    if (!isFinite(percent)) percent = total ? Math.round((done / total) * 100) : 0;
    percent = Math.max(0, Math.min(100, percent));
    return { done: done, total: total, percent: percent, demo: demo,
             stars: p.stars != null ? Number(p.stars) : null,
             streak: p.streak != null ? Number(p.streak) : (p.ofensiva != null ? Number(p.ofensiva) : null) };
  }
  function continueData() {
    var c = safe(opts.getContinueLesson, null);
    if (typeof c === 'number') c = { n: c };
    if (!c || !c.n) c = { n: 1, demo: true };
    return { n: Number(c.n), title: c.title || titleOf(c.n),
             level: c.level || levelOfLesson(c.n),
             subtitle: c.subtitle || (c.step && c.totalSteps
               ? 'Etapa ' + c.step + ' de ' + c.totalSteps
               : 'Ouça, monte e fale — poucos minutos por dia.'), demo: !!c.demo };
  }
  function flashcardData() {
    var f = safe(opts.getFlashcardOfDay, null) || {};
    return { word: f.word || f.front || f.english || 'negotiate',
             translation: f.translation || f.back || f.portuguese || 'negociar',
             example: f.example || 'Let’s negotiate the price.',
             image: f.image || '',
             lessonId: f.lessonId || null,
             demo: !(f.word || f.front || f.english) };
  }
  function savedPlacement() {
    try { return JSON.parse(window.localStorage.getItem('academy-placement') || 'null'); }
    catch (e) { return null; }
  }
  /* Cartão de capa: a imagem cobre o cartão inteiro e a escrita vai
     dentro, sobre um véu escuro embaixo (pedido de Josimar, 2026-12-18). */
  function trailCard(t) {
    return '<button type="button" class="ah-trail ah-cover" data-trail="' + esc(t.id) + '"' +
      ' aria-label="Trilha ' + esc(t.title) + ', ' + t.lessons.length + ' cenários">' +
      (t.image ? '<img class="ah-cover-img" src="' + esc(t.image) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
      '<span class="ah-cover-shade" aria-hidden="true"></span>' +
      '<span class="ah-cover-top"><span class="ah-trail-icon" aria-hidden="true">' + t.icon + '</span>' +
      '<span class="ah-count">' + t.lessons.length + ' cenários</span></span>' +
      '<span class="ah-cover-body"><span class="ah-cover-title">' + esc(t.title) + '</span>' +
      '<span class="ah-cover-desc">' + esc(t.desc) + '</span></span></button>';
  }
  function bindTrails(scope) {
    var cards = scope.querySelectorAll('[data-trail]');
    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener('click', function () { showTrails(card.getAttribute('data-trail')); });
    });
  }

  function showHome() {
    var el = ensureRoot();
    var cont = continueData(), flash = flashcardData(), prog = progressData(), saved = savedPlacement();
    var stats = '<span class="ah-stat">' + prog.percent + '% concluído</span>';
    if (prog.stars != null && isFinite(prog.stars)) stats += '<span class="ah-stat">⭐ ' + plural(prog.stars, 'estrela', 'estrelas') + '</span>';
    if (prog.streak != null && isFinite(prog.streak)) stats += '<span class="ah-stat">🔥 ' + plural(prog.streak, 'dia', 'dias') + ' de ofensiva</span>';
    if (prog.demo) stats += '<span class="ah-stat">comece pelo cenário 1</span>';

    el.innerHTML =
      '<div class="ah-greeting"><h2>Olá! Pronto para falar inglês hoje?</h2>' +
      '<p>Poucos minutos por dia, em situações reais — ouça, monte e fale.</p></div>' +
      '<div class="ah-grid">' +
        '<div class="ah-card ah-continue-card">' +
          '<img class="ah-continue-img" src="assets/abertura-nivel-' + esc(cont.level) + '.jpg" alt="" loading="lazy" ' +
            'data-fallback="' + esc(sceneImage(cont.n)) + '" onerror="if(this.dataset.fallback){this.src=this.dataset.fallback;this.dataset.fallback=\'\'}else{this.style.display=\'none\'}">' +
          '<span class="ah-badge">Nível ' + esc(cont.level) + '</span>' +
          '<h3 class="ah-continue-title">' + esc(cont.title) + '</h3>' +
          '<p class="ah-muted">' + esc(cont.subtitle) + '</p>' +
          '<div class="ah-row"><button type="button" class="ah-btn" data-act="continue">▶ Continuar de onde parei</button>' +
          '<button type="button" class="ah-btn ah-btn--ghost" data-act="placement">' +
          (saved ? 'Refazer teste de nível' : 'Descobrir meu nível') + '</button></div>' +
          (saved ? '<p class="ah-muted ah-small">Seu nível recomendado: <strong>' + esc(saved.level) +
            '</strong> • trilha: ' + esc(saved.trailTitle || '') + '</p>' : '') +
        '</div>' +
        '<button type="button" class="ah-card ah-flash" data-act="flash" aria-label="Flashcard do dia: toque para virar">' +
          '<h3>Flashcard do dia</h3>' +
          (flash.image ? '<img class="ah-flash-img" src="' + esc(flash.image) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '') +
          '<div class="ah-flash-word">' + esc(flash.word) + '</div>' +
          '<span class="ah-muted ah-flash-hint">toque para abrir o flashcard</span>' +
          '<span class="ah-flash-back"><strong>' + esc(flash.translation) + '</strong><br>' +
          '<span class="ah-muted">' + esc(flash.example) + '</span></span>' +
        '</button>' +
      '</div>' +
      '<div class="ah-card" style="margin-top:14px"><div class="ah-row ah-row--between">' +
        '<h3>Seu progresso</h3><span class="ah-muted">' + prog.done + ' de ' + prog.total + ' cenários</span></div>' +
        '<div class="ah-progress-track" role="progressbar" aria-valuenow="' + prog.percent +
        '" aria-valuemin="0" aria-valuemax="100"><div class="ah-progress-fill" style="width:' + prog.percent + '%"></div></div>' +
        '<div class="ah-stats">' + stats + '</div></div>' +
      '<div class="ah-section-head"><h3>Trilhas por assunto</h3>' +
      '<span class="ah-muted">além da ordem por nível — escolha seu objetivo</span>' +
      '<button type="button" class="ah-btn ah-btn--ghost ah-btn--small" data-act="trails">Ver todas as trilhas →</button></div>' +
      '<div class="ah-trails">' + TRAILS.map(trailCard).join('') + '</div>' +
      '<div class="ah-banner">1.028 frases <span>•</span> 65 cenários <span>•</span> tutor de IA <span>•</span> certificado com prova falada</div>';

    el.querySelector('[data-act="continue"]').addEventListener('click', function () { openLesson(cont.n); });
    el.querySelector('[data-act="placement"]').addEventListener('click', startPlacement);
    el.querySelector('[data-act="flash"]').addEventListener('click', showFlashcard);
    el.querySelector('[data-act="trails"]').addEventListener('click', function () { showTrails(); });
    bindTrails(el);
    setScreen('home');
  }

  /* Tela própria do flashcard do dia: cartão grande, virar, ouvir e praticar. */
  function showFlashcard() {
    var el = ensureRoot();
    var flash = flashcardData();
    el.innerHTML =
      screenBarHtml('← Voltar ao início', 'home') +
      '<div class="ah-greeting"><h2>Flashcard do dia</h2>' +
      '<p>Toque no cartão para ver a tradução. Depois ouça e repita em voz alta.</p></div>' +
      '<button type="button" class="ah-card ah-flash ah-flash--screen" data-act="flip" aria-label="Flashcard do dia: toque para virar">' +
        (flash.image ? '<img class="ah-flash-img ah-flash-img--screen" src="' + esc(flash.image) + '" alt="" onerror="this.style.display=\'none\'">' : '') +
        '<div class="ah-flash-word">' + esc(flash.word) + '</div>' +
        '<span class="ah-muted ah-flash-hint">toque para virar</span>' +
        '<span class="ah-flash-back"><strong>' + esc(flash.translation) + '</strong><br>' +
        '<span class="ah-muted">' + esc(flash.example) + '</span></span>' +
      '</button>' +
      '<div class="ah-row" style="margin-top:14px">' +
        '<button type="button" class="ah-btn" data-act="listen">🔊 Ouvir e repetir</button>' +
        (flash.lessonId ? '<button type="button" class="ah-btn ah-btn--yellow" data-act="lesson">Praticar na aula ' + esc(flash.lessonId) + ' →</button>' : '') +
      '</div>';
    Array.prototype.forEach.call(el.querySelectorAll('[data-act="home"]'), function (b) {
      b.addEventListener('click', showHome);
    });
    var card = el.querySelector('[data-act="flip"]');
    card.addEventListener('click', function () { card.classList.toggle('is-flipped'); });
    el.querySelector('[data-act="listen"]').addEventListener('click', function () {
      speak(flash.word + '. ' + flash.example);
    });
    var lessonBtn = el.querySelector('[data-act="lesson"]');
    if (lessonBtn) lessonBtn.addEventListener('click', function () { openLesson(flash.lessonId); });
    setScreen('flashcard');
  }

  function showTrails(trailId) {
    var el = ensureRoot();
    var trail = null, i;
    for (i = 0; i < TRAILS.length; i++) if (TRAILS[i].id === trailId) trail = TRAILS[i];

    if (!trail) {
      el.innerHTML =
        screenBarHtml('← Voltar ao início', 'home') +
        '<div class="ah-greeting"><h2>Trilhas por assunto</h2>' +
        '<p>Prática livre: entre em qualquer cenário, mesmo fora da ordem por nível.</p></div>' +
        '<div class="ah-trails">' + TRAILS.map(trailCard).join('') + '</div>' +
        '<p style="margin-top:16px"><button type="button" class="ah-btn ah-btn--ghost" data-act="home">← Voltar ao início</button></p>';
      bindTrails(el);
    } else {
      el.innerHTML =
        screenBarHtml('← Todas as trilhas', 'trails') +
        '<div class="ah-greeting"><h2>' + trail.icon + ' ' + esc(trail.title) + '</h2>' +
        '<p>' + esc(trail.desc) + ' • ' + trail.lessons.length + ' cenários, em prática livre.</p></div>' +
        '<div class="ah-notice">Você pode abrir qualquer cenário desta trilha, mesmo fora de ordem. ' +
        'O selo amarelo mostra o nível de cada um — se parecer difícil, volte um nível e avance no seu ritmo.</div>' +
        '<div class="ah-lessons">' + trail.lessons.map(function (n) {
          return '<button type="button" class="ah-lesson ah-cover" data-lesson="' + n + '"' +
            ' aria-label="Cenário ' + n + ': ' + esc(titleOf(n)) + ', nível ' + levelOfLesson(n) + '">' +
            '<img class="ah-cover-img" src="' + esc(sceneImage(n)) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' +
            '<span class="ah-cover-shade" aria-hidden="true"></span>' +
            '<span class="ah-cover-top"><span class="ah-lesson-num">' + n + '</span>' +
            '<span class="ah-level">Nível ' + levelOfLesson(n) + '</span></span>' +
            '<span class="ah-cover-body"><span class="ah-cover-title">' + esc(titleOf(n)) + '</span></span></button>';
        }).join('') + '</div>' +
        '<div class="ah-row" style="margin-top:16px">' +
        '<button type="button" class="ah-btn ah-btn--ghost" data-act="trails">← Todas as trilhas</button>' +
        '<button type="button" class="ah-btn ah-btn--ghost" data-act="home">Início</button></div>';
      Array.prototype.forEach.call(el.querySelectorAll('[data-lesson]'), function (b) {
        b.addEventListener('click', function () { openLesson(b.getAttribute('data-lesson')); });
      });
      Array.prototype.forEach.call(el.querySelectorAll('[data-act="trails"]'), function (b) {
        b.addEventListener('click', function () { showTrails(); });
      });
    }
    Array.prototype.forEach.call(el.querySelectorAll('[data-act="home"]'), function (b) {
      b.addEventListener('click', showHome);
    });
    setScreen(trail ? 'trail' : 'trails', trail ? trail.id : null);
  }

  function recommendedTrail(level) {
    if (level <= 2) return TRAILS[0];
    if (level <= 4) return TRAILS[1];
    if (level <= 6) return TRAILS[4];
    if (level <= 8) return TRAILS[6];
    return TRAILS[7];
  }

  function startPlacement() {
    var el = ensureRoot(), index = 0, score = 0;

    function renderQuestion() {
      var item = QUESTIONS[index];
      el.innerHTML =
        screenBarHtml('← Voltar ao início', 'home') +
        '<div class="ah-greeting"><h2>Teste de nivelamento</h2>' +
        '<p>Pergunta ' + (index + 1) + ' de ' + QUESTIONS.length + ' — sem pressa, é só para achar seu ponto de partida.</p></div>' +
        '<div class="ah-progress-track"><div class="ah-progress-fill" style="width:' +
          Math.round((index / QUESTIONS.length) * 100) + '%"></div></div>' +
        '<div class="ah-card"><p class="ah-quiz-q">' + esc(item.q) + '</p>' +
        '<div class="ah-options">' + item.options.map(function (op, i) {
          return '<button type="button" class="ah-option" data-i="' + i + '">' + esc(op) + '</button>';
        }).join('') + '</div></div>' +
        '<p style="margin-top:14px"><button type="button" class="ah-btn ah-btn--ghost" data-act="home">← Voltar ao início</button></p>';
      Array.prototype.forEach.call(el.querySelectorAll('[data-act="home"]'), function (b) {
        b.addEventListener('click', showHome);
      });
      Array.prototype.forEach.call(el.querySelectorAll('.ah-option'), function (b) {
        b.addEventListener('click', function () {
          var chosen = Number(b.getAttribute('data-i'));
          if (chosen === item.answer) score++;
          index++;
          if (index < QUESTIONS.length) renderQuestion(); else renderResult();
        });
      });
      setScreen('placement');
    }

    function renderResult() {
      var level = Math.max(1, Math.min(10, score)); /* 0–1 acerto → nível 1; 10 → nível 10 */
      var trail = recommendedTrail(level);
      var first = levelFirstMap()[level] || 1;
      var result = { level: level, score: score, total: QUESTIONS.length,
                     trailId: trail.id, trailTitle: trail.title,
                     firstLesson: first, date: new Date().toISOString() };
      try { window.localStorage.setItem('academy-placement', JSON.stringify(result)); } catch (e) {}
      el.innerHTML =
        screenBarHtml('← Voltar ao início', 'home') +
        '<div class="ah-greeting"><h2>Seu ponto de partida</h2>' +
        '<p>Você acertou ' + score + ' de ' + QUESTIONS.length + ' perguntas.</p></div>' +
        '<div class="ah-card"><span class="ah-badge">Nível recomendado</span>' +
        '<div class="ah-result-level">' + level + '<span class="ah-muted" style="font-size:1.2rem"> / 10</span></div>' +
        '<p>Comece pelo <strong>cenário ' + first + '</strong> (' + esc(titleOf(first)) + ') e experimente a trilha ' +
        '<strong>' + esc(trail.title) + '</strong>. Nada aqui é trava: a prática livre continua aberta em todas as trilhas.</p>' +
        '<div class="ah-row"><button type="button" class="ah-btn ah-btn--yellow" data-act="start">' +
        '▶ Começar no nível ' + level + '</button>' +
        '<button type="button" class="ah-btn ah-btn--ghost" data-act="trail">Ver a trilha recomendada</button>' +
        '<button type="button" class="ah-btn ah-btn--ghost" data-act="home">Início</button></div></div>';
      el.querySelector('[data-act="start"]').addEventListener('click', function () { openLesson(first); });
      el.querySelector('[data-act="trail"]').addEventListener('click', function () { showTrails(trail.id); });
      Array.prototype.forEach.call(el.querySelectorAll('[data-act="home"]'), function (b) {
        b.addEventListener('click', showHome);
      });
      setScreen('placement');
    }
    renderQuestion();
  }

  function init(options) {
    opts = options || {};
    ensureRoot();
    ensureLessonBar();
    ensureChromeNav();
    showHome();
    return window.AcademyHome;
  }

  window.AcademyHome = {
    init: init, showHome: showHome, showTrails: showTrails, startPlacement: startPlacement,
    showFlashcard: showFlashcard, showLesson: showLessonScreen,
    currentScreen: function () { return currentScreen; },
    trails: TRAILS, questions: QUESTIONS
  };
})();
