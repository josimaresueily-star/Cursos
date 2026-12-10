// FalaFácil Academy — Controlador Unificado (Auth/Aprovação + Painel Admin + 65 Aulas + Flashcards + Áudio de Estúdio)
(function () {
  // =========================================================================
  // 1. CONFIGURAÇÃO SUPABASE (PROJETO ISOLADO: mrncuwphauwpwxbxxqga)
  // =========================================================================
  const SUPABASE_URL = 'https://mrncuwphauwpwxbxxqga.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ybmN1d3BoYXV3cHd4Ynh4cWdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTE3MTUsImV4cCI6MjExMjQ2NzcxNX0.3b14ZCu_fFlCK5fr1GCeEszSxFkViQWyyrcT0sgdGRs';

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const sbAdminHelper = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const LOCAL_PROGRESS_PREFIX = 'falafacil_academy_v2_';

  const DEFAULT_STATE = {
    streak: 1,
    lastStudyDate: null,
    todayMinutes: 0,
    accent: 'en-US',
    voiceGender: 'female',
    dialogueAudioEnabled: true,
    rate: 0.95,
    completedLessons: {},
    favorites: [],
    bonusStars: 0
  };

  let currentUser = null;
  let currentProfile = null;
  let state = { ...DEFAULT_STATE };
  let levelsCache = {};
  let allLessons = [];
  let activeLessonId = 1;
  let activeStage = 1;
  let searchFilter = '';
  let statusFilter = 'all';
  let hideDialoguePt = false;
  let roleplayMode = false;
  let roleplayAnswers = {};
  let builderProgress = {};
  let quizSelections = {};
  let currentAudio = null;
  let podcastAbort = false;
  let allProfiles = [];
  let adminFilter = 'all';

  // =========================================================================
  // 2. AUTENTICAÇÃO, CADASTRO E VERIFICAÇÃO DE APROVAÇÃO
  // =========================================================================
  const authScreen = document.getElementById('auth-screen');
  const appShell = document.getElementById('app-shell');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const authSubtitle = document.getElementById('auth-subtitle');
  const authFeedback = document.getElementById('auth-feedback');

  function showAuthFeedback(msg, type = 'error') {
    authFeedback.textContent = msg;
    authFeedback.className = `auth-feedback ${type}`;
    authFeedback.classList.remove('hidden');
  }

  function clearAuthFeedback() {
    authFeedback.classList.add('hidden');
    authFeedback.textContent = '';
  }

  tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    authSubtitle.textContent = 'Acesso exclusivo para alunos matriculados. Entre com seu e-mail e senha.';
    clearAuthFeedback();
  });

  tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    authSubtitle.textContent = 'Preencha seus dados abaixo. Após o envio, o administrador liberará seu acesso.';
    clearAuthFeedback();
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAuthFeedback();

    if (SUPABASE_ANON_KEY.includes('COLE-AQUI')) {
      showAuthFeedback('Configure a chave SUPABASE_ANON_KEY nas primeiras linhas do arquivo app.js.', 'error');
      return;
    }

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('btn-login');

    btn.disabled = true;
    btn.textContent = 'Verificando acesso...';

    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        showAuthFeedback('E-mail ou senha inválidos. Verifique seu acesso de aluno.', 'error');
        return;
      }
      await verifyProfileAndEnter(data.user);
    } catch {
      showAuthFeedback('Erro de conexão com o servidor. Verifique sua internet.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Entrar na Plataforma';
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAuthFeedback();

    const fullName = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const btn = document.getElementById('btn-register');

    btn.disabled = true;
    btn.textContent = 'Enviando solicitação...';

    try {
      const { error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });

      if (error) {
        showAuthFeedback(`Não foi possível cadastrar: ${error.message}`, 'error');
        return;
      }

      await sb.auth.signOut();
      registerForm.reset();
      showAuthFeedback(
        'Solicitação enviada com sucesso! Aguarde a aprovação do administrador para entrar.',
        'success'
      );
    } catch {
      showAuthFeedback('Falha ao conectar com o servidor de cadastro.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Enviar Solicitação de Acesso';
    }
  });

  async function verifyProfileAndEnter(user) {
    const { data: profile, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error || !profile) {
      await sb.auth.signOut();
      showAuthFeedback('Perfil de aluno não encontrado. Contate o administrador.', 'error');
      return;
    }

    if (!profile.approved && profile.role !== 'admin') {
      await sb.auth.signOut();
      showAuthFeedback(
        'Seu cadastro está aguardando aprovação do administrador. Tente novamente após a liberação.',
        'error'
      );
      return;
    }

    currentUser = user;
    currentProfile = profile;

    await loadUserProgress();
    await loadAllLevels();

    authScreen.classList.add('hidden');
    appShell.classList.remove('hidden');

    const isAdmin = profile.role === 'admin';
    const adminBtn = document.getElementById('btn-open-admin');
    if (adminBtn) adminBtn.classList.toggle('hidden', !isAdmin);

    const accLabel = document.getElementById('account-label');
    if (accLabel) {
      const firstName = (profile.full_name || user.email.split('@')[0]).split(' ')[0];
      accLabel.textContent = `👤 ${firstName} • Sair`;
    }

    updateTopAndSidebarStats();
    const firstIncomplete = allLessons.find(l => Number(state.completedLessons[l.id] || 0) < 5);
    selectLesson(firstIncomplete ? firstIncomplete.id : 1, 1);
  }

  document.getElementById('btn-logout').addEventListener('click', async () => {
    stopAudio();
    await sb.auth.signOut();
    currentUser = null;
    currentProfile = null;
    appShell.classList.add('hidden');
    authScreen.classList.remove('hidden');
    clearAuthFeedback();
  });

  // =========================================================================
  // 3. PERSISTÊNCIA DO PROGRESSO (SUPABASE + CACHE LOCAL POR UTILIZADOR)
  // =========================================================================
  function getLocalStorageKey() {
    return currentUser ? `${LOCAL_PROGRESS_PREFIX}${currentUser.id}` : `${LOCAL_PROGRESS_PREFIX}guest`;
  }

  async function loadUserProgress() {
    let localData = {};
    try {
      localData = JSON.parse(localStorage.getItem(getLocalStorageKey()) || '{}');
    } catch {}

    state = { ...DEFAULT_STATE, ...localData };

    if (!currentUser) return;
    const { data } = await sb
      .from('user_progress')
      .select('*')
      .eq('user_id', currentUser.id)
      .maybeSingle();

    if (data) {
      if (data.state_json && typeof data.state_json === 'object' && Object.keys(data.state_json).length > 0) {
        state = { ...state, ...data.state_json };
      }
      if (typeof data.streak === 'number' && data.streak > (state.streak || 0)) {
        state.streak = data.streak;
      }
      if (Array.isArray(data.completed_lessons)) {
        data.completed_lessons.forEach(id => {
          if (!state.completedLessons[id]) state.completedLessons[id] = 5;
        });
      }
    }
  }

  async function saveState() {
    try {
      localStorage.setItem(getLocalStorageKey(), JSON.stringify(state));
    } catch {}
    updateTopAndSidebarStats();

    if (!currentUser) return;
    const completedIds = Object.keys(state.completedLessons || {})
      .filter(id => Number(state.completedLessons[id]) >= 5)
      .map(Number);

    const totalStars = Object.values(state.completedLessons || {})
      .reduce((acc, v) => acc + Math.min(5, Number(v) || 0), 0);

    await sb.from('user_progress').upsert({
      user_id: currentUser.id,
      xp: totalStars * 10,
      streak: state.streak || 1,
      completed_lessons: completedIds,
      state_json: state,
      updated_at: new Date().toISOString()
    });
  }

  function getTodayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function recordStudyActivity() {
    const today = getTodayISO();
    if (state.lastStudyDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yIso = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      state.streak = state.lastStudyDate === yIso ? (state.streak || 0) + 1 : 1;
      state.lastStudyDate = today;
    }
  }

  // =========================================================================
  // 4. MOTOR HÍBRIDO DE ÁUDIO (MP3 ESTÚDIO ORIGINAL + NEURAL TTS)
  // =========================================================================
  function stopAudio() {
    podcastAbort = true;
    if (currentAudio) {
      try {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.src = '';
      } catch {}
      currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    document.querySelectorAll('.turn-card.speaking').forEach(el => el.classList.remove('speaking'));
  }

  function speakText(text, opts = {}) {
    if (!opts.keepPodcast) stopAudio();
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const lang = opts.lang || state.accent || 'en-US';
      const gender = opts.gender || state.voiceGender || 'female';
      utter.lang = lang;
      utter.rate = opts.rate || state.rate || 0.95;

      const voices = window.speechSynthesis.getVoices() || [];
      const enVoices = voices.filter(v => (v.lang || '').toLowerCase().startsWith(lang.slice(0, 2)));
      const sameAccent = enVoices.filter(v => (v.lang || '').toLowerCase().replace('_', '-') === lang.toLowerCase());
      const pool = sameAccent.length ? sameAccent : enVoices;

      const femaleHints = ['female', 'ava', 'jenny', 'aria', 'samantha', 'victoria', 'zira', 'sonia', 'libby', 'google us english'];
      const maleHints = ['male', 'andrew', 'guy', 'christopher', 'david', 'daniel', 'mark', 'george', 'ryan', 'google uk english male'];
      const hints = gender === 'male' ? maleHints : femaleHints;

      const matched = pool.find(v => hints.some(h => (v.name + ' ' + v.voiceURI).toLowerCase().includes(h)));
      if (matched) utter.voice = matched;
      else if (pool.length) {
        utter.voice = pool[0];
        utter.pitch = gender === 'male' ? 0.85 : 1.08;
      }

      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  function playStudioDialogue(turn, turnIndex, opts = {}) {
    if (!opts.keepPodcast) stopAudio();
    const cardEl = document.getElementById(`turn-card-${turnIndex}`);
    if (cardEl) cardEl.classList.add('speaking');

    const finish = () => {
      if (cardEl) cardEl.classList.remove('speaking');
    };

    return new Promise((resolve) => {
      const done = () => {
        finish();
        resolve();
      };

      const lang = state.accent || 'en-US';
      const isUser = Array.isArray(turn.options) && turn.options.length > 0;
      const gender = isUser ? (state.voiceGender || 'female') : (turn.speakerGender || 'female');
      const key = turn.audioKey;

      if (!key || lang !== 'en-US' || state.dialogueAudioEnabled === false) {
        speakText(turn.en, { gender, keepPodcast: true }).then(done);
        return;
      }

      const gTag = gender === 'male' ? 'm' : 'f';
      const candidates = isUser
        ? [`./audio/dialogues/${key}-usr-${gTag}.mp3`, `./audio/dialogues/${key}-usr.mp3`]
        : [`./audio/dialogues/${key}-npc.mp3`];

      const tryNext = (idx) => {
        if (idx >= candidates.length) {
          speakText(turn.en, { gender, keepPodcast: true }).then(done);
          return;
        }
        const audio = new Audio(candidates[idx]);
        audio.playbackRate = Number(state.rate) || 0.95;
        currentAudio = audio;
        audio.onended = () => {
          currentAudio = null;
          done();
        };
        audio.onerror = () => {
          currentAudio = null;
          tryNext(idx + 1);
        };
        audio.play().catch(() => {
          currentAudio = null;
          tryNext(idx + 1);
        });
      };

      tryNext(0);
    });
  }

  // =========================================================================
  // 5. CARREGAMENTO DOS 10 NÍVEIS (data/level-1.json .. level-10.json)
  // =========================================================================
  async function loadAllLevels() {
    if (allLessons.length > 0) return;
    const promises = [];
    for (let lvl = 1; lvl <= 10; lvl++) {
      promises.push(
        fetch(`./data/level-${lvl}.json`)
          .then(r => (r.ok ? r.json() : []))
          .then(data => { levelsCache[lvl] = Array.isArray(data) ? data : []; })
          .catch(() => { levelsCache[lvl] = []; })
      );
    }
    await Promise.all(promises);
    allLessons = [];
    for (let lvl = 1; lvl <= 10; lvl++) {
      (levelsCache[lvl] || []).forEach(item => allLessons.push(item));
    }
    allLessons.sort((a, b) => a.id - b.id);
  }

  function getLessonById(id) {
    return allLessons.find(l => l.id === Number(id)) || allLessons[0];
  }

  function getModuleForLevel(lvl) {
    return (window.MODULES_META || []).find(m => m.levels.includes(Number(lvl))) || window.MODULES_META[0];
  }

  // =========================================================================
  // 6. SIDEBAR & GRADE DO CURSO
  // =========================================================================
  function renderSidebar() {
    const nav = document.getElementById('curriculum-nav');
    if (!nav) return;

    const query = searchFilter.trim().toLowerCase();
    let html = '';

    (window.MODULES_META || []).forEach(mod => {
      let modHtml = '';
      mod.levels.forEach(lvl => {
        const lessons = (levelsCache[lvl] || []).filter(lesson => {
          const stars = Number(state.completedLessons[lesson.id] || 0);
          if (statusFilter === 'done' && stars < 5) return false;
          if (statusFilter === 'inprogress' && (stars === 0 || stars >= 5)) return false;
          if (!query) return true;
          const hay = [
            lesson.title,
            lesson.category,
            ...(lesson.keywords || []).map(k => `${k.en} ${k.pt}`),
            ...(lesson.phrases || []).map(p => `${p.en} ${p.pt}`)
          ].join(' ').toLowerCase();
          return hay.includes(query);
        });

        if (!lessons.length) return;
        const activeLesson = getLessonById(activeLessonId);
        const isOpen = (activeLesson && activeLesson.level === lvl) || query.length > 0;

        modHtml += `
          <div class="level-accordion">
            <button type="button" class="level-toggle" data-toggle-lvl="${lvl}">
              <span>${window.LEVELS_META[String(lvl)] || 'Nível ' + lvl}</span>
              <span>${isOpen ? '▾' : '▸'}</span>
            </button>
            <div class="level-lessons ${isOpen ? '' : 'hidden'}" id="lvl-list-${lvl}">
              ${lessons.map(l => {
                const stars = Number(state.completedLessons[l.id] || 0);
                const statusBadge = stars >= 5 ? '✅' : (stars > 0 ? `⭐${stars}` : '○');
                return `
                  <button type="button" class="lesson-nav-item ${l.id === activeLessonId ? 'active' : ''}" data-lesson-id="${l.id}">
                    <span>${l.emoji || '📘'}</span>
                    <span>${String(l.id).padStart(2, '0')}. ${l.title}</span>
                    <span class="lesson-nav-status">${statusBadge}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      });

      if (modHtml) {
        html += `
          <div class="module-group">
            <div class="module-header">${mod.label}</div>
            ${modHtml}
          </div>
        `;
      }
    });

    nav.innerHTML = html || '<p class="muted-xs" style="padding:12px;">Nenhuma aula encontrada. Verifique se a pasta data/ está no repositório.</p>';

    nav.querySelectorAll('[data-toggle-lvl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lvl = btn.getAttribute('data-toggle-lvl');
        const list = document.getElementById(`lvl-list-${lvl}`);
        if (list) list.classList.toggle('hidden');
      });
    });

    nav.querySelectorAll('[data-lesson-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectLesson(Number(btn.getAttribute('data-lesson-id')));
        closeMobileSidebar();
      });
    });
  }

  function updateTopAndSidebarStats() {
    const totalCount = allLessons.length || 65;
    const completedCount = Object.values(state.completedLessons || {}).filter(s => Number(s) >= 5).length;
    const totalStars = Object.values(state.completedLessons || {}).reduce((acc, v) => acc + Math.min(5, Number(v) || 0), 0);
    const pct = Math.round((completedCount / totalCount) * 100);

    document.getElementById('sidebar-pct').textContent = `${pct}%`;
    document.getElementById('sidebar-progress-fill').style.width = `${pct}%`;
    document.getElementById('stat-stars').textContent = totalStars;
    document.getElementById('stat-streak').textContent = state.streak || 1;
    document.getElementById('stat-lessons').textContent = completedCount;
    document.getElementById('fav-count').textContent = (state.favorites || []).length;
  }

  // =========================================================================
  // 7. NAVEGAÇÃO ENTRE AULAS E AS 7 ETAPAS PEDAGÓGICAS
  // =========================================================================
  function selectLesson(id, stage = 1) {
    stopAudio();
    const lesson = getLessonById(id);
    if (!lesson) {
      document.getElementById('stage-viewport').innerHTML = `
        <div class="card">
          <h2>⚠️ Arquivos de lições não encontrados</h2>
          <p class="muted-sm">Certifique-se de que a pasta <strong>data/</strong> (com os arquivos <code>level-1.json</code> até <code>level-10.json</code>) está na raiz do seu repositório GitHub.</p>
        </div>
      `;
      return;
    }

    activeLessonId = lesson.id;
    activeStage = stage;
    roleplayAnswers = {};
    quizSelections = {};

    const mod = getModuleForLevel(lesson.level);
    document.getElementById('topbar-breadcrumb').innerHTML = `
      <span>${mod.label}</span>
      <span>›</span>
      <span>Nível ${lesson.level} • ${lesson.category}</span>
    `;

    document.getElementById('lesson-badge').textContent =
      `MÓDULO ${lesson.level <= 2 ? 1 : lesson.level <= 6 ? 2 : 3} • NÍVEL ${lesson.level} • AULA ${String(lesson.id).padStart(2, '0')}`;
    document.getElementById('lesson-emoji').textContent = lesson.emoji || '📘';
    document.getElementById('lesson-title').textContent = lesson.title;
    document.getElementById('lesson-subtitle').textContent =
      `${(lesson.keywords || []).length} palavras-chave • ${(lesson.phrases || []).length} frases comentadas • ${(lesson.dialogue || []).length} turnos de diálogo em estúdio`;

    const stars = Math.min(5, Number(state.completedLessons[lesson.id] || 0));
    document.getElementById('lesson-stars-display').textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);

    renderSidebar();
    renderStageTabs();
    renderActiveStage();
    renderTutorPrompts(lesson);
  }

  function renderStageTabs() {
    document.querySelectorAll('.stage-tab').forEach(tab => {
      const st = Number(tab.getAttribute('data-stage'));
      tab.classList.toggle('active', st === activeStage);
    });

    document.getElementById('stage-indicator').textContent = `Etapa ${activeStage} de 7`;
    document.getElementById('btn-stage-prev').disabled = activeStage <= 1;

    const btnNext = document.getElementById('btn-stage-next');
    if (activeStage < 7) {
      btnNext.textContent = `Continuar para Etapa ${activeStage + 1} →`;
    } else {
      btnNext.textContent = activeLessonId < allLessons.length ? 'Ir para Próxima Aula →' : 'Concluir Curso 🎉';
    }
  }

  function renderActiveStage() {
    const lesson = getLessonById(activeLessonId);
    const viewport = document.getElementById('stage-viewport');
    if (!lesson || !viewport) return;

    if (activeStage === 1 && window.FlashcardsEngine) {
      window.FlashcardsEngine.renderStage(lesson, viewport, {
        speakText,
        playStudioDialogue,
        isFavorite: (word) => (state.favorites || []).some(f => f.en.toLowerCase() === word.toLowerCase()),
        toggleFavorite: (item) => {
          const idx = (state.favorites || []).findIndex(f => f.en.toLowerCase() === item.en.toLowerCase());
          if (idx >= 0) state.favorites.splice(idx, 1);
          else state.favorites.push(item);
          saveState();
        },
        goToNextStage: () => {
          activeStage = 2;
          renderStageTabs();
          renderActiveStage();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
    else if (activeStage === 2) renderStage1Masterclass(lesson, viewport);
    else if (activeStage === 3) renderStage2Vocabulary(lesson, viewport);
    else if (activeStage === 4) renderStage3Phrases(lesson, viewport);
    else if (activeStage === 5) renderStage4Dialogue(lesson, viewport);
    else if (activeStage === 6) renderStage5Builder(lesson, viewport);
    else if (activeStage === 7) renderStage6Evaluation(lesson, viewport);
  }

  function renderStage1Masterclass(lesson, container) {
    const mc = window.PedagogyEngine.buildLessonMasterclass(lesson);

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <h2>🎓 Visão Geral e Objetivo da Aula</h2>
          <span class="lesson-badge">${mc.register}</span>
        </div>
        <div class="callout">
          <div class="callout-title">🎯 O que você vai dominar nesta aula</div>
          <p>${mc.objective}</p>
        </div>
        ${mc.proTip ? `
          <div class="callout success">
            <div class="callout-title">💎 Segredo de Fluência (Pro Tip)</div>
            <p>${mc.proTip}</p>
          </div>
        ` : ''}
        <div class="callout cultural">
          <div class="callout-title">🌍 Etiqueta Cultural e Contexto Real</div>
          <p>${mc.culture}</p>
        </div>
      </div>

      <div class="card">
        <div class="card-header-row">
          <h2>🧠 Anatomia das Estruturas (Como o Nativo Pensa)</h2>
        </div>
        <div class="grid-2">
          ${mc.formulas.map(f => `
            <div class="formula-box">
              <div class="formula-pattern">${f.pattern}</div>
              <div class="formula-explain">${f.explain}</div>
            </div>
          `).join('')}
        </div>
      </div>

      ${(mc.pronNotes.length || mc.falseFriends.length) ? `
        <div class="card">
          <h2>🗣️ Alertas de Pronúncia & Pegadinhas desta Aula</h2>
          <div class="grid-2">
            ${mc.pronNotes.map(p => `
              <div class="callout pronunciation" style="margin-bottom:0;">
                <div class="callout-title">🔊 "${p.word}" → soa como <em>${p.read}</em></div>
                <p>${p.note}</p>
                <button type="button" class="btn-audio" style="margin-top:8px;" data-speak="${escapeAttr(p.word)}">▶ Ouvir pronúncia</button>
              </div>
            `).join('')}
            ${mc.falseFriends.map(ff => `
              <div class="callout cultural" style="margin-bottom:0;">
                <div class="callout-title">⚠️ Falso Cognato: "${ff.word}"</div>
                <p>${ff.warn}</p>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    bindSpeakButtons(container);
  }

  function renderStage2Vocabulary(lesson, container) {
    const keywords = lesson.keywords || [];
    const phrases = lesson.phrases || [];

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <div>
            <h2>🔑 Vocabulário Estratégico em Contexto</h2>
            <p class="muted-sm">Clique em cada palavra para ouvir e veja como ela é aplicada em frases reais.</p>
          </div>
          <button type="button" class="btn-audio" id="btn-play-all-vocab">▶ Ouvir todas</button>
        </div>

        <div class="grid-3">
          ${keywords.map(kw => {
            const word = kw.speak || kw.en;
            const example = phrases.find(p => p.en.toLowerCase().includes(kw.en.toLowerCase().split(' ')[0]));
            return `
              <div class="vocab-card">
                <div class="vocab-top">
                  <span style="font-size:24px;">${kw.emoji || '📌'}</span>
                  <button type="button" class="btn-audio" data-speak="${escapeAttr(word)}">🔊 Ouvir</button>
                </div>
                <div class="vocab-word">${kw.en}</div>
                <div class="vocab-pt">${kw.pt}</div>
                ${kw.note ? `<div class="vocab-note">🗣️ ${kw.note}</div>` : ''}
                ${example ? `
                  <div class="vocab-context">
                    <strong>Em contexto:</strong><br/>
                    "${example.en}"<br/>
                    <span class="muted-xs">${example.pt}</span>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    bindSpeakButtons(container);
    const btnAll = document.getElementById('btn-play-all-vocab');
    if (btnAll) {
      btnAll.addEventListener('click', async () => {
        stopAudio();
        podcastAbort = false;
        for (const kw of keywords) {
          if (podcastAbort) break;
          await speakText(kw.speak || kw.en, { keepPodcast: true });
          await waitMs(450);
        }
      });
    }
  }

  function renderStage3Phrases(lesson, container) {
    const phrases = lesson.phrases || [];

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <div>
            <h2>📖 Frases Comentadas & Treino de Pronúncia</h2>
            <p class="muted-sm">Ouça em velocidade normal ou lenta (0.75x), leia a explicação gramatical e teste sua voz no microfone.</p>
          </div>
        </div>

        ${phrases.map((p, idx) => {
          const isFav = (state.favorites || []).some(f => f.en === p.en);
          const notes = window.PedagogyEngine.explainPhraseGrammar(p, lesson);
          return `
            <div class="phrase-card">
              <div class="phrase-main-row">
                <div>
                  <div class="phrase-en">${p.emoji || '💬'} ${p.en}</div>
                  <div class="phrase-pt">${p.pt}</div>
                </div>
                <div class="phrase-actions">
                  <button type="button" class="btn-audio" data-speak="${escapeAttr(p.en)}">🔊 Normal</button>
                  <button type="button" class="btn-audio slow" data-speak-slow="${escapeAttr(p.en)}">🐢 0.75x</button>
                  <button type="button" class="btn-audio mic" data-mic-idx="${idx}">🎙️ Praticar Voz</button>
                  <button type="button" class="btn-fav ${isFav ? 'active' : ''}" data-fav-idx="${idx}" title="Salvar no Caderno de Revisão">
                    ${isFav ? '🔖 Salva' : '☆ Salvar'}
                  </button>
                </div>
              </div>
              <div class="phrase-pedagogy">
                ${notes.map(n => `<div>${n}</div>`).join('')}
              </div>
              <div class="speech-feedback hidden" id="mic-feedback-${idx}"></div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    bindSpeakButtons(container);

    container.querySelectorAll('[data-fav-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-fav-idx'));
        const phrase = phrases[idx];
        if (!phrase) return;
        const existsIdx = state.favorites.findIndex(f => f.en === phrase.en);
        if (existsIdx >= 0) {
          state.favorites.splice(existsIdx, 1);
        } else {
          state.favorites.push({ en: phrase.en, pt: phrase.pt, lessonId: lesson.id, lessonTitle: lesson.title });
        }
        saveState();
        renderStage3Phrases(lesson, container);
      });
    });

    container.querySelectorAll('[data-mic-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-mic-idx'));
        const phrase = phrases[idx];
        const fb = document.getElementById(`mic-feedback-${idx}`);
        if (!phrase || !fb) return;

        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
          fb.classList.remove('hidden');
          fb.innerHTML = '⚠️ Seu navegador não suporta reconhecimento de voz. Use Google Chrome ou Microsoft Edge.';
          return;
        }

        fb.classList.remove('hidden');
        fb.innerHTML = '🎙️ <strong>Ouvindo...</strong> Fale a frase em inglês agora.';

        const rec = new SpeechRec();
        rec.lang = state.accent || 'en-US';
        rec.interimResults = false;
        rec.onresult = (ev) => {
          const spoken = ev.results[0][0].transcript;
          const score = computeSimilarity(phrase.en, spoken);
          const color = score >= 80 ? '#047857' : score >= 50 ? '#b45309' : '#b91c1c';
          fb.innerHTML = `
            <span style="color:${color};">🎯 Precisão: <strong>${score}%</strong></span> •
            Você disse: <em>"${spoken}"</em>
          `;
        };
        rec.onerror = (ev) => {
          fb.innerHTML = `⚠️ Não foi possível captar o áudio (${ev.error}). Verifique a permissão do microfone.`;
        };
        rec.start();
      });
    });
  }

  function renderStage4Dialogue(lesson, container) {
    const dialogue = lesson.dialogue || [];

    container.innerHTML = `
      <div class="card">
        <div class="dialogue-toolbar">
          <div>
            <h2>🎬 Diálogo Real em Estúdio</h2>
            <p class="muted-sm">Reproduz os áudios originais MP3 de estúdio da lição. Alterne entre ouvir a cena completa ou fazer Roleplay.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-primary-sm" id="btn-play-dialogue-all">▶ Ouvir Diálogo Completo</button>
            <button type="button" class="btn-ghost-sm" id="btn-toggle-pt">${hideDialoguePt ? '👁️ Mostrar Tradução' : '🙈 Desafio Auditivo (Ocultar PT)'}</button>
            <button type="button" class="btn-ghost-sm" id="btn-toggle-roleplay">${roleplayMode ? '📖 Modo Leitura' : '🎭 Modo Roleplay Interativo'}</button>
          </div>
        </div>

        <div class="dialogue-bubbles">
          ${dialogue.map((turn, idx) => {
            const isUserTurn = Array.isArray(turn.options) && turn.options.length > 0;
            const correctOpt = isUserTurn ? turn.options.find(o => o.correct) : null;
            const displayEn = isUserTurn && correctOpt ? correctOpt.en : turn.en;
            const displayPt = isUserTurn && correctOpt && correctOpt.pt ? correctOpt.pt : turn.pt;
            const answered = roleplayAnswers[idx];

            return `
              <div class="turn-card ${isUserTurn ? 'user-turn' : ''}" id="turn-card-${idx}">
                <div class="turn-header">
                  <span class="speaker-tag">${isUserTurn ? '🧑 Você (Aluno)' : `🗣️ ${turn.speaker || 'Nativo'}`}</span>
                  <button type="button" class="btn-audio" data-play-turn="${idx}">🔊 Ouvir Áudio</button>
                </div>

                ${(!isUserTurn || !roleplayMode || answered === 'correct') ? `
                  <div class="turn-en">${displayEn}</div>
                  ${!hideDialoguePt && displayPt ? `<div class="turn-pt">${displayPt}</div>` : ''}
                ` : `
                  <div class="muted-sm" style="margin-bottom:6px;">Escolha a resposta natural para continuar o diálogo:</div>
                  <div class="roleplay-options">
                    ${turn.options.map((opt, oIdx) => `
                      <button type="button" class="option-btn" data-rp-turn="${idx}" data-rp-opt="${oIdx}">
                        ${opt.en}
                      </button>
                    `).join('')}
                  </div>
                `}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-play-turn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-play-turn'));
        const turn = dialogue[idx];
        if (!turn) return;
        const correctOpt = Array.isArray(turn.options) ? turn.options.find(o => o.correct) : null;
        const payload = correctOpt ? { ...turn, en: correctOpt.en } : turn;
        playStudioDialogue(payload, idx);
      });
    });

    container.querySelectorAll('[data-rp-turn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tIdx = Number(btn.getAttribute('data-rp-turn'));
        const oIdx = Number(btn.getAttribute('data-rp-opt'));
        const turn = dialogue[tIdx];
        const opt = turn && turn.options && turn.options[oIdx];
        if (!opt) return;

        if (opt.correct) {
          roleplayAnswers[tIdx] = 'correct';
          renderStage4Dialogue(lesson, container);
          playStudioDialogue({ ...turn, en: opt.en }, tIdx);
        } else {
          btn.classList.add('wrong');
          btn.textContent = `❌ ${opt.en} (Fora de contexto — tente a outra opção)`;
        }
      });
    });

    document.getElementById('btn-toggle-pt').addEventListener('click', () => {
      hideDialoguePt = !hideDialoguePt;
      renderStage4Dialogue(lesson, container);
    });

    document.getElementById('btn-toggle-roleplay').addEventListener('click', () => {
      roleplayMode = !roleplayMode;
      roleplayAnswers = {};
      renderStage4Dialogue(lesson, container);
    });

    document.getElementById('btn-play-dialogue-all').addEventListener('click', async () => {
      stopAudio();
      podcastAbort = false;
      for (let i = 0; i < dialogue.length; i++) {
        if (podcastAbort) break;
        const turn = dialogue[i];
        const correctOpt = Array.isArray(turn.options) ? turn.options.find(o => o.correct) : null;
        const payload = correctOpt ? { ...turn, en: correctOpt.en } : turn;
        await playStudioDialogue(payload, i, { keepPodcast: true });
        await waitMs(400);
      }
    });
  }

  function renderStage5Builder(lesson, container) {
    const builders = lesson.builder || [];
    if (!builders.length) {
      container.innerHTML = `<div class="card"><p>Esta aula não possui exercícios de blocos. Avance para a Avaliação Final!</p></div>`;
      return;
    }

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <div>
            <h2>🧩 Oficina de Construção de Frases</h2>
            <p class="muted-sm">Monte a estrutura correta em inglês clicando nos blocos abaixo (cuidado com os distratores).</p>
          </div>
        </div>

        ${builders.map((b, idx) => {
          const key = `${lesson.id}-${idx}`;
          if (!builderProgress[key]) {
            const targetParts = [b.variable, b.extra].filter(Boolean);
            const pool = shuffleArray([...targetParts, ...(b.distractors || [])]);
            builderProgress[key] = { selected: [], pool, solved: false };
          }
          const bp = builderProgress[key];
          const expectedFull = [b.fixed, b.variable, b.extra].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

          return `
            <div class="builder-box">
              <div style="font-weight:700; margin-bottom:4px;">🇧🇷 ${b.pt}</div>
              <div class="builder-dropzone">
                <span class="word-chip fixed">${b.fixed}</span>
                ${bp.selected.map((word, sIdx) => `
                  <button type="button" class="word-chip selected" data-b-remove="${idx}" data-s-idx="${sIdx}">${word}</button>
                `).join('')}
              </div>

              ${bp.solved ? `
                <div class="callout success" style="margin-bottom:0;">
                  <div class="callout-title">✅ Estrutura Perfeita: "${expectedFull}"</div>
                  <button type="button" class="btn-audio" style="margin-top:6px;" data-speak="${escapeAttr(expectedFull)}">🔊 Ouvir frase montada</button>
                </div>
              ` : `
                <div class="word-bank">
                  ${bp.pool.map((word, pIdx) => `
                    <button type="button" class="word-chip" data-b-add="${idx}" data-p-idx="${pIdx}">${word}</button>
                  `).join('')}
                </div>
                <div style="margin-top:10px; display:flex; gap:8px;">
                  <button type="button" class="btn-primary-sm" data-b-check="${idx}">Verificar Estrutura</button>
                  <button type="button" class="btn-ghost-sm" data-b-reset="${idx}">Limpar</button>
                </div>
                <div class="muted-xs" id="builder-msg-${idx}" style="margin-top:8px;"></div>
              `}
            </div>
          `;
        }).join('')}
      </div>
    `;

    bindSpeakButtons(container);

    container.querySelectorAll('[data-b-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b-add'));
        const pIdx = Number(btn.getAttribute('data-p-idx'));
        const bp = builderProgress[`${lesson.id}-${idx}`];
        const [word] = bp.pool.splice(pIdx, 1);
        if (word) bp.selected.push(word);
        renderStage5Builder(lesson, container);
      });
    });

    container.querySelectorAll('[data-b-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b-remove'));
        const sIdx = Number(btn.getAttribute('data-s-idx'));
        const bp = builderProgress[`${lesson.id}-${idx}`];
        const [word] = bp.selected.splice(sIdx, 1);
        if (word) bp.pool.push(word);
        renderStage5Builder(lesson, container);
      });
    });

    container.querySelectorAll('[data-b-reset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b-reset'));
        delete builderProgress[`${lesson.id}-${idx}`];
        renderStage5Builder(lesson, container);
      });
    });

    container.querySelectorAll('[data-b-check]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b-check'));
        const b = builders[idx];
        const bp = builderProgress[`${lesson.id}-${idx}`];
        const built = [b.fixed, ...bp.selected].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        const expected = [b.fixed, b.variable, b.extra].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        if (built.toLowerCase() === expected.toLowerCase()) {
          bp.solved = true;
          speakText(expected);
          renderStage5Builder(lesson, container);
        } else {
          const msg = document.getElementById(`builder-msg-${idx}`);
          if (msg) msg.innerHTML = '❌ Ordem incorreta ou palavra distratora selecionada. Clique nos blocos azuis para remover e tente novamente.';
        }
      });
    });
  }

  function renderStage6Evaluation(lesson, container) {
    const phrases = lesson.phrases || [];
    const sample = phrases.slice(0, 4);

    const questions = sample.map((p, idx) => {
      const others = phrases.filter((_, i) => i !== idx).map(x => x.pt);
      const distractors = shuffleArray(others).slice(0, 2);
      if (distractors.length < 2) distractors.push('Onde fica a saída de emergência?');
      const options = shuffleArray([
        { text: p.pt, correct: true },
        ...distractors.map(d => ({ text: d, correct: false }))
      ]);
      return { qIdx: idx, en: p.en, options };
    });

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <div>
            <h2>🏆 Avaliação Final da Aula ${String(lesson.id).padStart(2, '0')}</h2>
            <p class="muted-sm">Ouça e identifique o significado exato de cada expressão para conquistar suas 5 estrelas.</p>
          </div>
        </div>

        ${questions.map(q => {
          const chosen = quizSelections[q.qIdx];
          return `
            <div class="builder-box">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px;">
                <strong>${q.qIdx + 1}. O que significa: "${q.en}"?</strong>
                <button type="button" class="btn-audio" data-speak="${escapeAttr(q.en)}">🔊 Ouvir</button>
              </div>
              <div class="roleplay-options">
                ${q.options.map((opt, oIdx) => {
                  let cls = 'option-btn';
                  if (chosen !== undefined && chosen === oIdx) {
                    cls += opt.correct ? ' correct' : ' wrong';
                  }
                  return `
                    <button type="button" class="${cls}" data-quiz-q="${q.qIdx}" data-quiz-opt="${oIdx}" data-quiz-ok="${opt.correct ? '1' : '0'}">
                      ${opt.text}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}

        <div style="margin-top:18px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
          <button type="button" class="btn-primary" id="btn-finish-lesson">🎓 Concluir Aula e Registrar 5 Estrelas</button>
          <div id="lesson-complete-banner"></div>
        </div>
      </div>
    `;

    bindSpeakButtons(container);

    container.querySelectorAll('[data-quiz-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.getAttribute('data-quiz-q'));
        const oIdx = Number(btn.getAttribute('data-quiz-opt'));
        const ok = btn.getAttribute('data-quiz-ok') === '1';
        quizSelections[qIdx] = oIdx;
        btn.classList.add(ok ? 'correct' : 'wrong');
      });
    });

    document.getElementById('btn-finish-lesson').addEventListener('click', async () => {
      state.completedLessons[lesson.id] = 5;
      recordStudyActivity();
      await saveState();

      document.getElementById('lesson-stars-display').textContent = '★★★★★';
      renderSidebar();

      const banner = document.getElementById('lesson-complete-banner');
      if (banner) {
        banner.innerHTML = `<span style="color:#047857; font-weight:800;">🎉 Aula concluída com 5/5 estrelas! Progresso salvo na nuvem.</span>`;
      }
    });
  }

  // =========================================================================
  // 8. MODO ÁUDIO-AULA (PODCAST HANDS-FREE)
  // =========================================================================
  async function startPodcastMode() {
    const lesson = getLessonById(activeLessonId);
    if (!lesson) return;
    stopAudio();
    podcastAbort = false;

    const btn = document.getElementById('btn-podcast-mode');
    if (btn) btn.textContent = '⏹️ Parar Áudio-Aula';

    for (const p of (lesson.phrases || [])) {
      if (podcastAbort) break;
      await speakText(p.en, { keepPodcast: true });
      await waitMs(600);
    }

    for (let i = 0; i < (lesson.dialogue || []).length; i++) {
      if (podcastAbort) break;
      const turn = lesson.dialogue[i];
      const correctOpt = Array.isArray(turn.options) ? turn.options.find(o => o.correct) : null;
      await playStudioDialogue(correctOpt ? { ...turn, en: correctOpt.en } : turn, i, { keepPodcast: true });
      await waitMs(500);
    }

    if (btn) btn.textContent = '🎧 Modo Áudio-Aula';
  }

  // =========================================================================
  // 9. PAINEL ADMIN (APROVAR, BLOQUEAR E MATRICULAR ALUNOS)
  // =========================================================================
  async function openAdminModal() {
    document.getElementById('modal-admin').classList.remove('hidden');
    await loadAllProfiles();
  }

  async function loadAllProfiles() {
    const tbody = document.getElementById('admin-users-tbody');
    tbody.innerHTML = '<tr><td colspan="5">Carregando alunos...</td></tr>';

    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      tbody.innerHTML = `<tr><td colspan="5">Erro ao carregar: ${error.message}</td></tr>`;
      return;
    }

    allProfiles = data || [];
    renderAdminTable();
  }

  function renderAdminTable() {
    const tbody = document.getElementById('admin-users-tbody');
    let list = allProfiles;

    if (adminFilter === 'pending') {
      list = list.filter(p => !p.approved && p.role !== 'admin');
    } else if (adminFilter === 'approved') {
      list = list.filter(p => p.approved || p.role === 'admin');
    }

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="5">Nenhum aluno encontrado neste filtro.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(p => {
      const isAdminRow = p.role === 'admin';
      const isApproved = p.approved || isAdminRow;
      return `
        <tr>
          <td>${escapeHtml(p.full_name || 'Sem nome')}</td>
          <td>${escapeHtml(p.email)}</td>
          <td>${isAdminRow ? 'Administrador' : 'Aluno'}</td>
          <td>
            <span class="status-badge ${isApproved ? 'approved' : 'pending'}">
              ${isApproved ? 'Aprovado' : 'Pendente'}
            </span>
          </td>
          <td>
            ${
              isAdminRow
                ? '<span class="muted-xs">Conta Principal</span>'
                : isApproved
                  ? `<button type="button" class="btn-ghost-sm" data-toggle-approve="${p.id}" data-val="false">Bloquear</button>`
                  : `<button type="button" class="btn-primary-sm" data-toggle-approve="${p.id}" data-val="true">Aprovar Acesso</button>`
            }
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-toggle-approve]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const uid = btn.getAttribute('data-toggle-approve');
        const approved = btn.getAttribute('data-val') === 'true';
        const { error } = await sb.from('profiles').update({ approved }).eq('id', uid);
        if (error) {
          alert(`Erro ao atualizar status: ${error.message}`);
          return;
        }
        await loadAllProfiles();
      });
    });
  }

  document.querySelectorAll('[data-admin-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-admin-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      adminFilter = btn.getAttribute('data-admin-filter');
      renderAdminTable();
    });
  });

  document.getElementById('btn-refresh-users').addEventListener('click', loadAllProfiles);

  document.getElementById('admin-create-student-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fb = document.getElementById('admin-action-feedback');
    const btn = document.getElementById('btn-admin-create');
    const fullName = document.getElementById('admin-new-name').value.trim();
    const email = document.getElementById('admin-new-email').value.trim();
    const password = document.getElementById('admin-new-pass').value;

    btn.disabled = true;
    btn.textContent = 'Cadastrando...';
    fb.textContent = '';

    try {
      const { data, error } = await sbAdminHelper.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });

      if (error) {
        fb.style.color = '#dc2626';
        fb.textContent = `Erro ao cadastrar: ${error.message}`;
        return;
      }

      if (data && data.user) {
        await sb.from('profiles').update({ approved: true, full_name: fullName }).eq('id', data.user.id);
      }

      document.getElementById('admin-create-student-form').reset();
      fb.style.color = '#047857';
      fb.textContent = `✅ Aluno ${email} matriculado e aprovado com sucesso!`;
      await loadAllProfiles();
    } catch {
      fb.style.color = '#dc2626';
      fb.textContent = 'Falha ao cadastrar aluno.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Cadastrar e Aprovar';
    }
  });

  // =========================================================================
  // 10. BIBLIOTECA DE APÊNDICES (A-I) & CADERNO DE REVISÃO
  // =========================================================================
  function openGuidesModal() {
    const modal = document.getElementById('modal-guides');
    const listEl = document.getElementById('guides-list');
    const detailEl = document.getElementById('guides-detail');
    const guides = window.GUIDES_META || [];

    function renderGuideDetail(g) {
      listEl.querySelectorAll('.guide-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-gid') === g.id);
      });

      detailEl.innerHTML = `
        <h3>${g.icon} ${g.code}: ${g.title}</h3>
        <p class="muted-sm" style="margin-bottom:14px;">${g.intro || g.subtitle}</p>
        ${(g.sections || []).map(sec => `
          <h4 style="margin-top:12px;">${sec.title}</h4>
          <table class="data-table">
            <thead>
              <tr>${sec.headers.map(h => `<th>${h}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${sec.rows.map(row => `
                <tr>
                  ${row.map((cell, cIdx) => {
                    if (sec.speakCol === cIdx) {
                      return `<td><strong>${cell}</strong> <button type="button" class="btn-audio" style="padding:2px 7px; font-size:11px;" data-speak="${escapeAttr(cell)}">🔊</button></td>`;
                    }
                    return `<td>${cell}</td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        `).join('')}
        ${g.tips ? `
          <div class="callout">
            <div class="callout-title">${g.tips.title}</div>
            <ul style="padding-left:18px; font-size:13.5px;">
              ${g.tips.bullets.map(b => `<li>${b}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      `;
      bindSpeakButtons(detailEl);
    }

    listEl.innerHTML = guides.map(g => `
      <button type="button" class="guide-btn" data-gid="${g.id}">${g.icon} ${g.code} — ${g.title}</button>
    `).join('');

    listEl.querySelectorAll('.guide-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = guides.find(x => x.id === btn.getAttribute('data-gid'));
        if (g) renderGuideDetail(g);
      });
    });

    if (guides[0]) renderGuideDetail(guides[0]);
    modal.classList.remove('hidden');
  }

  function openNotebookModal() {
    const modal = document.getElementById('modal-notebook');
    const body = document.getElementById('notebook-body');
    const favs = state.favorites || [];

    if (!favs.length) {
      body.innerHTML = `<p class="muted-sm">Você ainda não salvou palavras ou frases favoritas. Clique em <strong>"☆ Salvar"</strong> nos Flashcards ou na Etapa 4 para montar seu caderno personalizado.</p>`;
    } else {
      body.innerHTML = favs.map((f, idx) => `
        <div class="phrase-card" style="padding:14px;">
          <div class="phrase-main-row">
            <div>
              <div class="phrase-en" style="font-size:16px;">${f.en}</div>
              <div class="phrase-pt">${f.pt}</div>
              <div class="muted-xs" style="margin-top:4px;">Aula ${f.lessonId}: ${f.lessonTitle}</div>
            </div>
            <div class="phrase-actions">
              <button type="button" class="btn-audio" data-speak="${escapeAttr(f.en)}">🔊 Ouvir</button>
              <button type="button" class="btn-ghost-sm" data-del-fav="${idx}">Remover</button>
            </div>
          </div>
        </div>
      `).join('');
      bindSpeakButtons(body);
      body.querySelectorAll('[data-del-fav]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.favorites.splice(Number(btn.getAttribute('data-del-fav')), 1);
          saveState();
          openNotebookModal();
        });
      });
    }
    modal.classList.remove('hidden');
  }

  // =========================================================================
  // 11. TUTOR IA CONTEXTUAL
  // =========================================================================
  function renderTutorPrompts(lesson) {
    const box = document.getElementById('tutor-quick-prompts');
    if (!box) return;
    const prompts = [
      `Explique a gramática de "${lesson.title}"`,
      `Quais são os erros comuns nessa situação?`,
      `Me dê 3 variações mais informais`
    ];
    box.innerHTML = prompts.map(p => `<button type="button" class="quick-chip">${p}</button>`).join('');
    box.querySelectorAll('.quick-chip').forEach(chip => {
      chip.addEventListener('click', () => handleTutorQuestion(chip.textContent));
    });
  }

  async function handleTutorQuestion(question) {
    const messages = document.getElementById('tutor-messages');
    const lesson = getLessonById(activeLessonId);
    if (!messages || !lesson) return;

    messages.innerHTML += `<div class="msg-user">${escapeHtml(question)}</div>`;
    const typingId = `typing-${Date.now()}`;
    messages.innerHTML += `<div class="msg-bot" id="${typingId}">Analisando a aula "${lesson.title}"...</div>`;
    messages.scrollTop = messages.scrollHeight;

    const mc = window.PedagogyEngine.buildLessonMasterclass(lesson);
    let reply = '';

    try {
      const { data, error } = await sb.functions.invoke('tutor-chat', {
        body: {
          message: question,
          lessonTitle: lesson.title,
          lessonCategory: lesson.category,
          lessonPhrases: (lesson.phrases || []).slice(0, 6).map(p => p.en)
        }
      });
      if (!error && data) {
        reply = data.reply || data.answer || data.message || '';
      }
    } catch {}

    if (!reply) {
      const samplePhrase = (lesson.phrases && lesson.phrases[0]) ? `"${lesson.phrases[0].en}" (${lesson.phrases[0].pt})` : '';
      reply = `Na aula <strong>${lesson.title}</strong> (${lesson.category}), o foco principal é: ${mc.objective}<br/><br/>` +
        `<strong>Estrutura-chave:</strong> ${mc.formulas[0]?.pattern} — ${mc.formulas[0]?.explain}<br/><br/>` +
        (samplePhrase ? `<strong>Exemplo modelo:</strong> ${samplePhrase}.` : '');
    }

    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.innerHTML = reply;
    messages.scrollTop = messages.scrollHeight;
  }

  // =========================================================================
  // 12. UTILITÁRIOS & INICIALIZAÇÃO
  // =========================================================================
  function bindSpeakButtons(root) {
    root.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', () => speakText(btn.getAttribute('data-speak')));
    });
    root.querySelectorAll('[data-speak-slow]').forEach(btn => {
      btn.addEventListener('click', () => speakText(btn.getAttribute('data-speak-slow'), { rate: 0.72 }));
    });
  }

  function computeSimilarity(target, spoken) {
    const clean = s => (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
    const t = clean(target);
    const s = clean(spoken);
    if (!t.length) return 0;
    let hits = 0;
    t.forEach(w => { if (s.includes(w)) hits++; });
    return Math.round((hits / t.length) * 100);
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function waitMs(ms) {
    return new Promise(r => setTimeout(r, ms));
  }

  function escapeAttr(str) {
    return String(str || '').replace(/"/g, '&quot;');
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('open');
  }

  async function init() {
    const selAccent = document.getElementById('select-accent');
    const selGender = document.getElementById('select-voice-gender');
    const selRate = document.getElementById('select-rate');

    selAccent.addEventListener('change', () => { state.accent = selAccent.value; saveState(); });
    selGender.addEventListener('change', () => { state.voiceGender = selGender.value; saveState(); });
    selRate.addEventListener('change', () => { state.rate = Number(selRate.value); saveState(); });

    document.querySelectorAll('.stage-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        activeStage = Number(tab.getAttribute('data-stage'));
        renderStageTabs();
        renderActiveStage();
      });
    });

    document.getElementById('btn-stage-prev').addEventListener('click', () => {
      if (activeStage > 1) {
        activeStage--;
        renderStageTabs();
        renderActiveStage();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.getElementById('btn-stage-next').addEventListener('click', () => {
      if (activeStage < 7) {
        activeStage++;
        renderStageTabs();
        renderActiveStage();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (activeLessonId < allLessons.length) {
        selectLesson(activeLessonId + 1, 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.getElementById('btn-prev-lesson').addEventListener('click', () => {
      if (activeLessonId > 1) selectLesson(activeLessonId - 1, 1);
    });

    document.getElementById('btn-next-lesson').addEventListener('click', () => {
      if (activeLessonId < allLessons.length) selectLesson(activeLessonId + 1, 1);
    });

    document.getElementById('btn-podcast-mode').addEventListener('click', () => {
      const btn = document.getElementById('btn-podcast-mode');
      if (btn.textContent.includes('Parar')) {
        stopAudio();
        btn.textContent = '🎧 Modo Áudio-Aula';
      } else {
        startPodcastMode();
      }
    });

    document.getElementById('course-search').addEventListener('input', (e) => {
      searchFilter = e.target.value;
      renderSidebar();
    });

    document.querySelectorAll('.pill[data-filter]').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.pill[data-filter]').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        statusFilter = pill.getAttribute('data-filter');
        renderSidebar();
      });
    });

    document.getElementById('btn-open-sidebar').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-backdrop').classList.add('open');
    });
    document.getElementById('btn-close-sidebar').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    document.getElementById('btn-open-guides').addEventListener('click', openGuidesModal);
    document.getElementById('btn-open-notebook').addEventListener('click', openNotebookModal);
    document.getElementById('btn-open-admin').addEventListener('click', openAdminModal);

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.getAttribute('data-close-modal')).classList.add('hidden');
      });
    });

    document.getElementById('btn-toggle-tutor').addEventListener('click', () => {
      document.getElementById('tutor-drawer').classList.toggle('hidden');
    });
    document.getElementById('btn-close-tutor').addEventListener('click', () => {
      document.getElementById('tutor-drawer').classList.add('hidden');
    });
    document.getElementById('tutor-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('tutor-input');
      const q = input.value.trim();
      if (!q) return;
      input.value = '';
      handleTutorQuestion(q);
    });

    // Restaura sessão ativa no Supabase se já estiver logado
    if (!SUPABASE_ANON_KEY.includes('COLE-AQUI')) {
      const { data } = await sb.auth.getSession();
      if (data && data.session && data.session.user) {
        await verifyProfileAndEnter(data.session.user);
      }
    }
  }

  init();
})();
