// FalaFácil Academy v4.0 — Controlador Unificado (Cartas de Baralho + Trava de Aulas + Prova Oral com Microfone)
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

  const LOCAL_PROGRESS_PREFIX = 'falafacil_academy_v4_';

  const DEFAULT_STATE = {
    streak: 1,
    lastStudyDate: null,
    todayMinutes: 0,
    accent: 'en-US',
    voiceGender: 'female',
    dialogueAudioEnabled: true,
    rate: 0.95,
    completedLessons: {},
    passedExams: {},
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

  // Estados pedagógicos por aula
  let hideRepeatPt = false;
  let repeatProgress = {};
  let similarSelections = {};
  let hideDialoguePt = false;
  let roleplayMode = false;
  let roleplayAnswers = {};
  let balloonDrafts = {};
  let builderProgress = {};
  let writingAnswers = {};
  let finalExamCache = {};
  let freePracticeLessonId = null; // Etapa 3: pratica livre nas trilhas
  let activeExamRecognition = null;
  let recordingOralIdx = null;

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
    if (window.FalaFacilAcademy) window.FalaFacilAcademy.initHome();

    authScreen.classList.add('hidden');
    appShell.classList.remove('hidden');

    const isAdmin = isAdminUser();
    const adminBtn = document.getElementById('btn-open-admin');
    const adminBadge = document.getElementById('admin-mode-badge');
    if (adminBtn) adminBtn.classList.toggle('hidden', !isAdmin);
    if (adminBadge) adminBadge.classList.toggle('hidden', !isAdmin);

    const accLabel = document.getElementById('account-label');
    if (accLabel) {
      const firstName = (profile.full_name || user.email.split('@')[0]).split(' ')[0];
      accLabel.textContent = `👤 ${firstName} • Sair`;
    }

    hideLockToast();
    updateTopAndSidebarStats();
    const firstOpenPending = allLessons.find(l => isLessonUnlocked(l.id) && !isLessonPassed(l.id));
    selectLesson(firstOpenPending ? firstOpenPending.id : 1, 1);
    // Ao entrar, a primeira tela é o início; a aula abre no clique em Continuar.
    if (window.AcademyHome && window.AcademyHome.showHome) window.AcademyHome.showHome();
  }

  document.getElementById('btn-logout').addEventListener('click', async () => {
    stopAudio();
    stopExamRecognition();
    await sb.auth.signOut();
    currentUser = null;
    currentProfile = null;
    appShell.classList.add('hidden');
    authScreen.classList.remove('hidden');
    clearAuthFeedback();
  });

  // =========================================================================
  // 3. PERSISTÊNCIA DO PROGRESSO & TRAVA DE AULAS (ALUNO SÓ ABRE APÓS PROVA ≥ 80%; ADMIN LIVRE)
  // =========================================================================
  function getLocalStorageKey() {
    return currentUser ? `${LOCAL_PROGRESS_PREFIX}${currentUser.id}` : `${LOCAL_PROGRESS_PREFIX}guest`;
  }

  function isAdminUser() {
    return Boolean(currentProfile && currentProfile.role === 'admin');
  }

  function isLessonPassed(lessonId) {
    const id = Number(lessonId);
    const examScore = Number((state.passedExams && state.passedExams[id]) || 0);
    return examScore >= 80;
  }

  function isLessonUnlocked(lessonId) {
    const id = Number(lessonId);
    // Apenas o administrador pode abrir todas as lições livremente
    if (isAdminUser()) return true;
    // Para alunos, a Aula 1 é a inicial; as demais ficam trancadas até completar a prova anterior (≥ 80%)
    if (id <= 1) return true;
    if (freePracticeLessonId === id) return true; // trilha: pratica livre, sem destravar a ordem principal
    return isLessonPassed(id - 1);
  }

  function showLockToast(lockedLesson) {
    const banner = document.getElementById('lock-toast-banner');
    if (!banner || !lockedLesson) return;
    const prevId = Math.max(1, Number(lockedLesson.id) - 1);
    const prevLesson = getLessonById(prevId);

    banner.innerHTML = `
      <span>
        🔒 <strong>Aula ${String(lockedLesson.id).padStart(2, '0')} (${escapeHtml(lockedLesson.title)}) está trancada!</strong>
        Complete a Prova Final da <strong>Aula ${String(prevId).padStart(2, '0')} (${escapeHtml(prevLesson ? prevLesson.title : '')})</strong> com nota mínima de 80% para liberar.
      </span>
      <div style="display:flex; gap:8px; align-items:center;">
        <button type="button" class="btn-primary-sm" id="btn-toast-go-exam">Ir para Prova da Aula ${String(prevId).padStart(2, '0')} →</button>
        <button type="button" class="btn-ghost-sm" id="btn-toast-close">✕</button>
      </div>
    `;
    banner.classList.remove('hidden');

    const goExamBtn = document.getElementById('btn-toast-go-exam');
    if (goExamBtn) {
      goExamBtn.addEventListener('click', () => {
        hideLockToast();
        if (isLessonUnlocked(prevId)) {
          selectLesson(prevId, 7);
        } else {
          const nextPending = allLessons.find(l => isLessonUnlocked(l.id) && !isLessonPassed(l.id)) || getLessonById(1);
          if (nextPending) selectLesson(nextPending.id, 7);
        }
      });
    }
    const closeBtn = document.getElementById('btn-toast-close');
    if (closeBtn) closeBtn.addEventListener('click', hideLockToast);
  }

  function hideLockToast() {
    const banner = document.getElementById('lock-toast-banner');
    if (banner) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
    }
  }

  async function loadUserProgress() {
    let localData = {};
    try {
      localData = JSON.parse(localStorage.getItem(getLocalStorageKey()) || '{}');
    } catch {}

    state = {
      ...DEFAULT_STATE,
      ...localData,
      completedLessons: { ...(localData.completedLessons || {}) },
      passedExams: { ...(localData.passedExams || {}) }
    };

    if (!currentUser) return;
    const { data } = await sb
      .from('user_progress')
      .select('*')
      .eq('user_id', currentUser.id)
      .maybeSingle();

    if (data) {
      if (data.state_json && typeof data.state_json === 'object' && Object.keys(data.state_json).length > 0) {
        state = {
          ...state,
          ...data.state_json,
          completedLessons: { ...(state.completedLessons || {}), ...(data.state_json.completedLessons || {}) },
          passedExams: { ...(state.passedExams || {}), ...(data.state_json.passedExams || {}) }
        };
      }
      if (typeof data.streak === 'number' && data.streak > (state.streak || 0)) {
        state.streak = data.streak;
      }
      if (Array.isArray(data.completed_lessons)) {
        data.completed_lessons.forEach(id => {
          if (!state.completedLessons[id]) state.completedLessons[id] = 5;
          if (!state.passedExams[id]) state.passedExams[id] = 100;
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
    const completedIds = allLessons
      .filter(l => isLessonPassed(l.id))
      .map(l => Number(l.id));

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
  // 4. MOTOR HÍBRIDO DE ÁUDIO (MP3 ESTÚDIO NPC + USR + FALLBACK TTS)
  // =========================================================================
  function stopAudio() {
    podcastAbort = true;
    if (currentAudio) {
      try {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.onloadedmetadata = null;
        currentAudio.pause();
        currentAudio.removeAttribute('src');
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
      utter.rate = Number(opts.rate || state.rate || 0.95);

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

    const role = opts.role || 'npc';
    const cardEl = document.getElementById(`turn-card-${turnIndex}-${role}`) || document.getElementById(`turn-card-${turnIndex}`);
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
      const isUser = role === 'user';
      const gender = isUser ? (state.voiceGender || 'female') : (turn.speakerGender || 'female');
      const key = (turn.audioKey || '').trim();
      const spokenText = opts.textOverride || turn.en || '';
      const targetRate = Number(opts.rate || state.rate || 0.95);

      if (!key || lang === 'en-GB' || state.dialogueAudioEnabled === false) {
        speakText(spokenText, { gender, rate: targetRate, keepPodcast: true }).then(done);
        return;
      }

      const gTag = gender === 'male' ? 'm' : 'f';
      const altTag = gTag === 'm' ? 'f' : 'm';

      const candidates = isUser
        ? [
            `./audio/dialogues/${key}-usr-${gTag}.mp3`,
            `/audio/dialogues/${key}-usr-${gTag}.mp3`,
            `./audio/dialogues/${key}-usr-${altTag}.mp3`,
            `/audio/dialogues/${key}-usr-${altTag}.mp3`,
            `./audio/dialogues/${key}-usr.mp3`,
            `./audio/${key}-usr-${gTag}.mp3`
          ]
        : [
            `./audio/dialogues/${key}-npc.mp3`,
            `/audio/dialogues/${key}-npc.mp3`,
            `./audio/${key}-npc.mp3`,
            `/audio/${key}-npc.mp3`
          ];

      const tryNext = (idx) => {
        if (idx >= candidates.length) {
          speakText(spokenText, { gender, rate: targetRate, keepPodcast: true }).then(done);
          return;
        }

        const audio = new Audio();
        audio.preload = 'auto';
        currentAudio = audio;

        let settled = false;
        const failAndNext = () => {
          if (settled) return;
          settled = true;
          audio.onended = null;
          audio.onerror = null;
          audio.onloadedmetadata = null;
          if (currentAudio === audio) currentAudio = null;
          tryNext(idx + 1);
        };

        audio.onloadedmetadata = () => {
          try {
            audio.playbackRate = targetRate;
          } catch {}
        };

        audio.onended = () => {
          if (settled) return;
          settled = true;
          if (currentAudio === audio) currentAudio = null;
          done();
        };

        audio.onerror = failAndNext;
        audio.src = candidates[idx];

        try {
          audio.playbackRate = targetRate;
        } catch {}

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(failAndNext);
        }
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
  // 6. SIDEBAR & GRADE DO CURSO (AULAS TRANCADAS ATÉ PROVA; ADMIN LIVRE)
  // =========================================================================
  function renderSidebar() {
    const nav = document.getElementById('curriculum-nav');
    if (!nav) return;

    const query = searchFilter.trim().toLowerCase();
    const adminMode = isAdminUser();
    let html = '';

    (window.MODULES_META || []).forEach(mod => {
      let modHtml = '';
      mod.levels.forEach(lvl => {
        const lessons = (levelsCache[lvl] || []).filter(lesson => {
          const passed = isLessonPassed(lesson.id);
          const unlocked = isLessonUnlocked(lesson.id);
          if (statusFilter === 'done' && !passed) return false;
          if (statusFilter === 'inprogress' && !unlocked) return false;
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
                const unlocked = isLessonUnlocked(l.id);
                const passed = isLessonPassed(l.id);
                const examPct = state.passedExams && state.passedExams[l.id];
                let statusBadge = '🔒';
                if (passed) statusBadge = examPct ? `✅ ${examPct}%` : '✅';
                else if (adminMode) statusBadge = '🔓';
                else if (unlocked) statusBadge = '○';

                return `
                  <button
                    type="button"
                    class="lesson-nav-item ${l.id === activeLessonId ? 'active' : ''} ${!unlocked ? 'locked' : ''}"
                    data-lesson-id="${l.id}"
                    title="${unlocked ? `Abrir Aula ${String(l.id).padStart(2, '0')}` : 'Trancada — conclua a prova da aula anterior (≥80%)'}"
                  >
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

    nav.innerHTML = html || '<p class="muted-xs" style="padding:12px;">Nenhuma aula encontrada.</p>';

    nav.querySelectorAll('[data-toggle-lvl]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lvl = btn.getAttribute('data-toggle-lvl');
        const list = document.getElementById(`lvl-list-${lvl}`);
        if (list) list.classList.toggle('hidden');
      });
    });

    nav.querySelectorAll('[data-lesson-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = Number(btn.getAttribute('data-lesson-id'));
        const targetLesson = getLessonById(targetId);
        if (targetLesson && !isLessonUnlocked(targetLesson.id)) {
          showLockToast(targetLesson);
          closeMobileSidebar();
          return;
        }
        selectLesson(targetId);
        closeMobileSidebar();
      });
    });
  }

  function updateTopAndSidebarStats() {
    const totalCount = allLessons.length || 65;
    const completedCount = allLessons.filter(l => isLessonPassed(l.id)).length;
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
  // 7. NAVEGAÇÃO ENTRE AULAS E AS 7 ETAPAS
  // =========================================================================
  function selectLesson(id, stage = 1) {
    stopAudio();
    stopExamRecognition();
    const lesson = getLessonById(id);
    if (!lesson) {
      document.getElementById('stage-viewport').innerHTML = `
        <div class="card">
          <h2>⚠️ Arquivos de lições não encontrados</h2>
          <p class="muted-sm">Certifique-se de que a pasta <strong>data/</strong> está na raiz do repositório.</p>
        </div>
      `;
      return;
    }

    // Bloqueio rígido para alunos: apenas o admin pode abrir lições trancadas
    if (!isLessonUnlocked(lesson.id)) {
      showLockToast(lesson);
      const fallback = allLessons.find(l => isLessonUnlocked(l.id) && !isLessonPassed(l.id)) || getLessonById(1);
      if (fallback && fallback.id !== lesson.id && activeLessonId !== fallback.id) {
        selectLesson(fallback.id, 1);
      }
      return;
    }

    hideLockToast();
    activeLessonId = lesson.id;
    activeStage = stage;
    roleplayAnswers = {};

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
      `${(lesson.keywords || []).length} palavras-chave • ${(lesson.phrases || []).length} frases • ${(lesson.dialogue || []).length * 2} falas em estúdio`;

    const stars = Math.min(5, Number(state.completedLessons[lesson.id] || 0));
    document.getElementById('lesson-stars-display').textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);

    const nextBtn = document.getElementById('btn-next-lesson');
    if (nextBtn) {
      const nextId = lesson.id + 1;
      const canGoNext = nextId <= allLessons.length && isLessonUnlocked(nextId);
      nextBtn.disabled = !canGoNext;
      nextBtn.title = canGoNext
        ? 'Ir para próxima aula'
        : 'Trancada: atinja pelo menos 80% na Prova Final (Etapa 7) para liberar a próxima lição';
    }

    renderSidebar();
    renderStageTabs();
    renderActiveStage();
    renderTutorPrompts(lesson);
    // Navegação por telas: abrir aula troca para a tela da aula (sem rolar).
    if (window.AcademyHome && window.AcademyHome.showLesson) window.AcademyHome.showLesson();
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
      btnNext.disabled = false;
    } else {
      const nextId = activeLessonId + 1;
      const nextUnlocked = nextId <= allLessons.length && isLessonUnlocked(nextId);
      if (nextId > allLessons.length) {
        btnNext.textContent = 'Concluir Curso 🎉';
        btnNext.disabled = false;
      } else if (nextUnlocked) {
        btnNext.textContent = `Avançar para Aula ${String(nextId).padStart(2, '0')} (Liberada!) →`;
        btnNext.disabled = false;
      } else {
        btnNext.textContent = '🔒 Atinga 80% na Prova para Liberar';
        btnNext.disabled = true;
      }
    }
  }

  function renderActiveStage() {
    const lesson = getLessonById(activeLessonId);
    const viewport = document.getElementById('stage-viewport');
    if (!lesson || !viewport) return;

    if (!isLessonUnlocked(lesson.id)) {
      const prevId = Math.max(1, lesson.id - 1);
      const prevLesson = getLessonById(prevId);
      viewport.innerHTML = `
        <div class="card">
          <div class="callout danger" style="margin-bottom:0;">
            <div class="callout-title">🔒 Aula Trancada — Aula ${String(lesson.id).padStart(2, '0')}: ${escapeHtml(lesson.title)}</div>
            <p style="margin:8px 0 14px;">
              As aulas ficam trancadas para os alunos até completarem a <strong>Prova Final da Aula ${String(prevId).padStart(2, '0')} (${escapeHtml(prevLesson ? prevLesson.title : '')})</strong> com aproveitamento mínimo de <strong>80%</strong>. Apenas o administrador pode abrir lições antecipadamente.
            </p>
            <button type="button" class="btn-primary-sm" id="btn-go-prev-exam">
              Ir para Prova Final da Aula ${String(prevId).padStart(2, '0')} →
            </button>
          </div>
        </div>
      `;
      const goBtn = document.getElementById('btn-go-prev-exam');
      if (goBtn) goBtn.addEventListener('click', () => selectLesson(prevId, 7));
      return;
    }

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
    else if (activeStage === 2) renderStage2DiscoverAndGrammar(lesson, viewport);
    else if (activeStage === 3) renderStage3RepeatThreeRhythms(lesson, viewport);
    else if (activeStage === 4) renderStage4SimilarWords(lesson, viewport);
    else if (activeStage === 5) renderStage5SceneAndDialogue(lesson, viewport);
    else if (activeStage === 6) renderStage6WriteAndBuild(lesson, viewport);
    else if (activeStage === 7) renderStage7FinalExam(lesson, viewport);
  }

  // -------------------------------------------------------------------------
  // ETAPA 2: DESCUBRA (GRAMÁTICA + CULTURA + PALAVRAS-CHAVE ILUSTRADAS)
  // -------------------------------------------------------------------------
  function renderStage2DiscoverAndGrammar(lesson, container) {
    const mc = window.PedagogyEngine.buildLessonMasterclass(lesson);
    const keywords = lesson.keywords || [];
    const phrases = lesson.phrases || [];

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <h2>🎓 Etapa 2: Descubra — Objetivo & Contexto Cultural</h2>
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
          <div>
            <h2>🔑 Palavras-Chave da Apostila</h2>
            <p class="muted-sm">Associe cada termo ao significado, símbolo visual e aplicação real.</p>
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
                  <span style="font-size:26px;">${kw.emoji || '📌'}</span>
                  <button type="button" class="btn-audio" data-speak="${escapeAttr(word)}">🔊 Ouvir</button>
                </div>
                <div class="vocab-word">${kw.en}</div>
                <div class="vocab-pt">${kw.pt}</div>
                ${kw.note ? `<div class="vocab-note">🗣️ ${kw.note}</div>` : ''}
                ${example ? `
                  <div class="vocab-context">
                    <strong>Na frase:</strong> "${example.en}"<br/>
                    <span class="muted-xs">${example.pt}</span>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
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

  // -------------------------------------------------------------------------
  // ETAPA 3: REPITA (TREINO EM 3 RITMOS DA APOSTILA FALAFÁCIL)
  // -------------------------------------------------------------------------
  function renderStage3RepeatThreeRhythms(lesson, container) {
    const phrases = lesson.phrases || [];

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row" style="flex-wrap:wrap;">
          <div>
            <h2>🔁 Etapa 3: Repita — Método em 3 Ritmos da Apostila</h2>
            <p class="muted-sm">
              Como na apostila: ouça e repita cada frase <strong>1º devagar (0.75x)</strong>, <strong>2º em ritmo natural (1.0x)</strong> e <strong>3º sem consultar a tradução</strong>.
            </p>
          </div>
          <button type="button" class="btn-ghost-sm" id="btn-toggle-repeat-pt">
            ${hideRepeatPt ? '👁️ Mostrar Traduções' : '🙈 Ocultar Traduções (Modo 3º Ritmo)'}
          </button>
        </div>

        ${phrases.map((p, idx) => {
          const isFav = (state.favorites || []).some(f => f.en === p.en);
          const notes = window.PedagogyEngine.explainPhraseGrammar(p, lesson);
          const rKey = `${lesson.id}-${idx}`;
          const rp = repeatProgress[rKey] || { slow: false, normal: false, mic: false };

          return `
            <div class="phrase-card">
              <div class="phrase-main-row">
                <div>
                  <div class="phrase-en">${p.emoji || '💬'} ${p.en}${p.isNew ? ' <span class="badge-novo">✨ NOVO</span>' : ''}</div>
                  ${!hideRepeatPt ? `<div class="phrase-pt">${p.pt}</div>` : `<div class="muted-xs" style="margin-top:3px;">🙈 Tradução oculta — foque na compreensão direta em inglês</div>`}
                  <div class="rhythm-badges">
                    <span class="rhythm-step ${rp.slow ? 'done' : ''}">1º Devagar ${rp.slow ? '✓' : ''}</span>
                    <span class="rhythm-step ${rp.normal ? 'done' : ''}">2º Natural ${rp.normal ? '✓' : ''}</span>
                    <span class="rhythm-step ${rp.mic ? 'done' : ''}">3º Fala Ativa ${rp.mic ? '✓' : ''}</span>
                  </div>
                </div>
                <div class="phrase-actions">
                  <button type="button" class="btn-audio slow" data-rhythm-slow="${idx}">🐢 1. Devagar</button>
                  <button type="button" class="btn-audio" data-rhythm-normal="${idx}">🔊 2. Natural</button>
                  <button type="button" class="btn-audio mic" data-mic-idx="${idx}">🎙️ 3. Falar</button>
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

    document.getElementById('btn-toggle-repeat-pt').addEventListener('click', () => {
      hideRepeatPt = !hideRepeatPt;
      renderStage3RepeatThreeRhythms(lesson, container);
    });

    container.querySelectorAll('[data-rhythm-slow]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-rhythm-slow'));
        const rKey = `${lesson.id}-${idx}`;
        repeatProgress[rKey] = { ...(repeatProgress[rKey] || {}), slow: true };
        speakText(phrases[idx].en, { rate: 0.72 });
        renderStage3RepeatThreeRhythms(lesson, container);
      });
    });

    container.querySelectorAll('[data-rhythm-normal]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-rhythm-normal'));
        const rKey = `${lesson.id}-${idx}`;
        repeatProgress[rKey] = { ...(repeatProgress[rKey] || {}), normal: true };
        speakText(phrases[idx].en, { rate: 0.98 });
        renderStage3RepeatThreeRhythms(lesson, container);
      });
    });

    container.querySelectorAll('[data-fav-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-fav-idx'));
        const phrase = phrases[idx];
        if (!phrase) return;
        const existsIdx = state.favorites.findIndex(f => f.en === phrase.en);
        if (existsIdx >= 0) state.favorites.splice(existsIdx, 1);
        else state.favorites.push({ en: phrase.en, pt: phrase.pt, lessonId: lesson.id, lessonTitle: lesson.title });
        saveState();
        renderStage3RepeatThreeRhythms(lesson, container);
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
          if (score >= 70) {
            const rKey = `${lesson.id}-${idx}`;
            repeatProgress[rKey] = { ...(repeatProgress[rKey] || {}), mic: true };
          }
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

  // -------------------------------------------------------------------------
  // ETAPA 4: ESCOLHA — PALAVRAS PARECIDAS (PARTE 3 DA APOSTILA)
  // -------------------------------------------------------------------------
  const SIMILAR_WORD_GROUPS = {
    "meet": ["meat", "meet", "neat"],
    "live": ["leave", "life", "live"],
    "work": ["work", "walk", "word"],
    "number": ["member", "number", "remember"],
    "message": ["massage", "passage", "message"],
    "touch": ["touch", "teach", "torch"],
    "lost": ["last", "lost", "list"],
    "nearby": ["nearly", "nearby", "neatly"],
    "left": ["lift", "left", "leaf"],
    "foot": ["food", "foot", "fool"],
    "map": ["map", "nap", "mat"],
    "easiest": ["earliest", "easiest", "easter"],
    "straight": ["strange", "street", "straight"],
    "bridge": ["bridge", "fridge", "bright"],
    "corner": ["corder", "corner", "cornet"],
    "card": ["cart", "card", "care"],
    "receipt": ["recipe", "receive", "receipt"],
    "warm": ["warm", "warn", "worm"],
    "slower": ["lower", "slower", "shower"],
    "spell": ["smell", "shell", "spell"],
    "repeat": ["repair", "report", "repeat"],
    "aisle": ["isle", "aisle", "oil"],
    "change": ["chance", "charge", "change"],
    "bag": ["bag", "back", "beg"],
    "window": ["widow", "window", "windy"],
    "flight": ["light", "fight", "flight"],
    "gate": ["gate", "date", "late"],
    "seatbelt": ["seatbelt", "seatback", "seaport"],
    "baggage": ["package", "baggage", "bandage"],
    "mode": ["mood", "made", "mode"],
    "purpose": ["propose", "purpose", "purchase"],
    "vacation": ["vocation", "vacation", "location"],
    "line": ["lane", "line", "fine"],
    "alone": ["along", "alone", "aloud"],
    "staying": ["saying", "staying", "paying"],
    "currency": ["currently", "currency", "curiosity"],
    "fare": ["fair", "far", "fare"],
    "trunk": ["truck", "trunk", "track"],
    "off": ["of", "off", "out"],
    "password": ["passport", "password", "passerby"],
    "towels": ["towers", "towels", "tools"],
    "reservation": ["preservation", "reservation", "observation"],
    "discount": ["account", "discount", "amount"],
    "close": ["cloth", "close", "clothes"],
    "entrance": ["entrance", "enter", "instance"],
    "charge": ["change", "charge", "chase"],
    "signal": ["single", "signal", "singer"],
    "napkin": ["napkin", "pumpkin", "cabin"],
    "menu": ["mean", "menu", "venue"],
    "steak": ["stake", "steak", "stack"],
    "tap": ["top", "tap", "tip"],
    "few": ["view", "few", "flew"],
    "onions": ["unions", "onions", "opinions"],
    "check": ["cheek", "check", "chick"],
    "split": ["spit", "split", "spill"],
    "sauce": ["source", "sauce", "socks"],
    "meal": ["male", "meal", "mile"],
    "missing": ["missing", "mixing", "messing"],
    "browsing": ["browsing", "breathing", "breaking"],
    "size": ["side", "site", "size"],
    "stock": ["stuck", "stock", "stack"],
    "tight": ["light", "tight", "right"],
    "fits": ["fits", "hits", "sits"],
    "suits": ["shoots", "suits", "sweets"],
    "headache": ["headache", "heartache", "backache"],
    "prescribed": ["described", "prescribed", "subscribed"],
    "often": ["open", "often", "offer"],
    "cough": ["cough", "coffee", "cuff"],
    "through": ["through", "threw", "thorough"],
    "thought": ["thought", "taught", "though"],
    "schedule": ["schedule", "school", "scheme"],
    "foreign": ["foreign", "forest", "forget"],
    "honest": ["honest", "honor", "honey"]
  };

  function buildSimilarWordsExercises(lesson) {
    const phrases = lesson.phrases || [];
    const exercises = [];
    const usedPhrases = new Set();

    for (const p of phrases) {
      if (exercises.length >= 4) break;
      const words = p.en.match(/[A-Za-z]+/g) || [];
      for (const w of words) {
        const lower = w.toLowerCase();
        if (SIMILAR_WORD_GROUPS[lower] && !usedPhrases.has(p.en)) {
          usedPhrases.add(p.en);
          const regex = new RegExp(`\\b${w}\\b`);
          const gapped = p.en.replace(regex, '__________');
          exercises.push({
            gapped,
            fullEn: p.en,
            pt: p.pt,
            answer: w,
            options: SIMILAR_WORD_GROUPS[lower].map(opt =>
              w[0] === w[0].toUpperCase() ? opt[0].toUpperCase() + opt.slice(1) : opt
            )
          });
          break;
        }
      }
    }

    for (const p of phrases) {
      if (exercises.length >= 3) break;
      if (usedPhrases.has(p.en)) continue;
      const words = (p.en.match(/[A-Za-z']+/g) || []).filter(w => w.length >= 4);
      if (!words.length) continue;
      const target = words[Math.floor(words.length / 2)];
      usedPhrases.add(p.en);
      const regex = new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
      const gapped = p.en.replace(regex, '__________');
      const d1 = target.endsWith('ed') ? target.slice(0, -2) + 'ing' : (target.endsWith('ing') ? target.slice(0, -3) + 'ed' : target + 's');
      const d2 = target.length > 4 ? target.slice(0, -1) + (target.endsWith('e') ? 'a' : 'e') : target + 'ly';
      exercises.push({
        gapped,
        fullEn: p.en,
        pt: p.pt,
        answer: target,
        options: shuffleArray(Array.from(new Set([target, d1, d2])))
      });
    }

    return exercises;
  }

  function renderStage4SimilarWords(lesson, container) {
    const exercises = buildSimilarWordsExercises(lesson);

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <div>
            <h2>🎯 Etapa 4: Escolha — Prática Ativa de Palavras Parecidas</h2>
            <p class="muted-sm">
              Baseado na Parte 3 da apostila: escolha a palavra exata no contexto para evitar pegadinhas de som e grafia.
            </p>
          </div>
        </div>

        ${exercises.map((ex, idx) => {
          const key = `${lesson.id}-${idx}`;
          const chosen = similarSelections[key];
          return `
            <div class="builder-box">
              <div style="font-size:17px; font-weight:800; margin-bottom:4px;">
                ${idx + 1}. ${escapeHtml(ex.gapped)}
              </div>
              <div class="muted-sm" style="margin-bottom:10px;">🇧🇷 ${escapeHtml(ex.pt)}</div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                ${ex.options.map((opt, oIdx) => {
                  const isRight = opt.toLowerCase() === ex.answer.toLowerCase();
                  let cls = 'option-btn';
                  if (chosen !== undefined && chosen === oIdx) {
                    cls += isRight ? ' correct' : ' wrong';
                  }
                  return `
                    <button type="button" class="${cls}" style="min-width:130px; text-align:center;" data-sim-q="${idx}" data-sim-opt="${oIdx}">
                      ${escapeHtml(opt)}
                    </button>
                  `;
                }).join('')}
              </div>
              ${chosen !== undefined ? `
                <div style="margin-top:10px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px;">
                  <span style="font-size:13px; font-weight:700; color:${ex.options[chosen].toLowerCase() === ex.answer.toLowerCase() ? '#047857' : '#b91c1c'};">
                    ${ex.options[chosen].toLowerCase() === ex.answer.toLowerCase()
                      ? `✅ Correto! "${ex.fullEn}"`
                      : `❌ Atenção à grafia e ao som! A forma correta é "${ex.answer}".`}
                  </span>
                  <button type="button" class="btn-audio" data-speak="${escapeAttr(ex.fullEn)}">🔊 Ouvir frase</button>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    bindSpeakButtons(container);

    container.querySelectorAll('[data-sim-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.getAttribute('data-sim-q'));
        const oIdx = Number(btn.getAttribute('data-sim-opt'));
        similarSelections[`${lesson.id}-${qIdx}`] = oIdx;
        const ex = exercises[qIdx];
        if (ex && ex.options[oIdx].toLowerCase() === ex.answer.toLowerCase()) {
          speakText(ex.fullEn);
        }
        renderStage4SimilarWords(lesson, container);
      });
    });
  }

  // -------------------------------------------------------------------------
  // ETAPA 5: ENCENE — ILUSTRAÇÃO DA CENA + MINI-DIÁLOGO EM ESTÚDIO (DUPLA)
  // -------------------------------------------------------------------------
  function renderStage5SceneAndDialogue(lesson, container) {
    const dialogue = lesson.dialogue || [];
    const sceneUrl = lesson.scene || `./assets/scene-${String(lesson.id).padStart(2, '0')}.webp`;
    const draft = balloonDrafts[lesson.id] || { q: '', a: '' };

    container.innerHTML = `
      <div class="card">
        <div class="dialogue-toolbar">
          <div>
            <h2>🎬 Etapa 5: Encene — Ilustração da Cena & Diálogo em Estúdio</h2>
            <p class="muted-sm">Observe a cena da apostila, imagine as falas nos balões e ouça os áudios originais de estúdio dos dois personagens.</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn-primary-sm" id="btn-play-dialogue-all">▶ Ouvir Diálogo Completo</button>
            <button type="button" class="btn-ghost-sm" id="btn-toggle-pt">${hideDialoguePt ? '👁️ Mostrar Tradução' : '🙈 Ocultar Tradução'}</button>
            <button type="button" class="btn-ghost-sm" id="btn-toggle-roleplay">${roleplayMode ? '📖 Modo Leitura' : '🎭 Modo Roleplay'}</button>
          </div>
        </div>

        <div class="scene-visual-panel">
          <div class="scene-image-frame" id="scene-image-frame">
            <img
              src="${escapeAttr(sceneUrl)}"
              alt="Ilustração do cenário ${lesson.id}: ${escapeAttr(lesson.title)}"
              id="lesson-scene-img"
            />
            <div class="scene-caption-bar">
              <span>🖼️ Cena ${String(lesson.id).padStart(2, '0')} • ${escapeHtml(lesson.title)}</span>
              <span>Apostila Visual FalaFácil</span>
            </div>
          </div>

          <div class="scene-challenge-box">
            <h3>💭 Desafio Visual dos Balões (Apostila)</h3>
            <p class="muted-xs">
              Observe o local, as pessoas e a ação na ilustração. Antes de ler o diálogo abaixo, escreva ou diga em voz alta uma pergunta e uma resposta que combinam com esta cena:
            </p>
            <div class="balloon-input-group">
              <label for="balloon-q">🗣️ Balão 1 — Pergunta na cena (em inglês):</label>
              <input type="text" id="balloon-q" value="${escapeAttr(draft.q)}" placeholder="Ex: Excuse me, where is...?" />
            </div>
            <div class="balloon-input-group">
              <label for="balloon-a">💬 Balão 2 — Sua resposta (em inglês):</label>
              <input type="text" id="balloon-a" value="${escapeAttr(draft.a)}" placeholder="Ex: Sure, here you go!" />
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn-audio" id="btn-speak-balloons">🔊 Ouvir meus balões</button>
            </div>
          </div>
        </div>

        <div class="dialogue-bubbles">
          ${dialogue.map((turn, idx) => {
            const hasUserReply = Array.isArray(turn.options) && turn.options.length > 0;
            const correctOpt = hasUserReply ? turn.options.find(o => o.correct) : null;
            const answered = roleplayAnswers[idx];

            return `
              <div class="turn-card" id="turn-card-${idx}-npc">
                <div class="turn-header">
                  <span class="speaker-tag">🗣️ ${escapeHtml(turn.speaker || 'Personagem')}</span>
                  <button type="button" class="btn-audio" data-play-npc="${idx}">🔊 Ouvir Áudio</button>
                </div>
                <div class="turn-en">${escapeHtml(turn.en)}</div>
                ${!hideDialoguePt && turn.pt ? `<div class="turn-pt">${escapeHtml(turn.pt)}</div>` : ''}
              </div>

              ${hasUserReply && correctOpt ? `
                <div class="turn-card user-turn" id="turn-card-${idx}-user">
                  <div class="turn-header">
                    <span class="speaker-tag">💬 Você (Aluno)</span>
                    <button type="button" class="btn-audio" data-play-user="${idx}">🔊 Ouvir Sua Resposta</button>
                  </div>

                  ${(!roleplayMode || answered === 'correct') ? `
                    <div class="turn-en">${escapeHtml(correctOpt.en)}</div>
                    ${!hideDialoguePt && correctOpt.pt ? `<div class="turn-pt">${escapeHtml(correctOpt.pt)}</div>` : ''}
                  ` : `
                    <div class="muted-sm" style="margin-bottom:6px;">Escolha a resposta natural para continuar a cena:</div>
                    <div class="roleplay-options">
                      ${turn.options.map((opt, oIdx) => `
                        <button type="button" class="option-btn" data-rp-turn="${idx}" data-rp-opt="${oIdx}">
                          ${escapeHtml(opt.en)}
                        </button>
                      `).join('')}
                    </div>
                  `}
                </div>
              ` : ''}
            `;
          }).join('')}
        </div>
      </div>
    `;

    const sceneImg = document.getElementById('lesson-scene-img');
    if (sceneImg) {
      sceneImg.onerror = () => {
        const altPath = sceneUrl.startsWith('/') ? `.${sceneUrl}` : sceneUrl;
        if (sceneImg.src !== new URL(altPath, window.location.href).href && !sceneImg.dataset.retried) {
          sceneImg.dataset.retried = '1';
          sceneImg.src = altPath;
          return;
        }
        const frame = document.getElementById('scene-image-frame');
        if (frame) {
          frame.innerHTML = `
            <div class="scene-fallback-banner">
              <div style="font-size:44px; margin-bottom:8px;">${lesson.emoji || '🎬'}</div>
              <strong style="font-size:16px;">Cenário ${String(lesson.id).padStart(2, '0')}: ${escapeHtml(lesson.title)}</strong>
              <p style="font-size:12.5px; color:#cbd5e1; margin-top:6px;">
                Suba os arquivos <code>scene-01.webp</code> a <code>scene-56.webp</code> na pasta <code>assets/</code> do GitHub para exibir a ilustração completa da apostila aqui.
              </p>
            </div>
          `;
        }
      };
    }

    const bQ = document.getElementById('balloon-q');
    const bA = document.getElementById('balloon-a');
    if (bQ) bQ.addEventListener('input', () => {
      balloonDrafts[lesson.id] = { ...(balloonDrafts[lesson.id] || {}), q: bQ.value };
    });
    if (bA) bA.addEventListener('input', () => {
      balloonDrafts[lesson.id] = { ...(balloonDrafts[lesson.id] || {}), a: bA.value };
    });
    const btnSpeakBalloons = document.getElementById('btn-speak-balloons');
    if (btnSpeakBalloons) {
      btnSpeakBalloons.addEventListener('click', async () => {
        const text = [bQ && bQ.value.trim(), bA && bA.value.trim()].filter(Boolean).join('. ');
        if (text) await speakText(text);
      });
    }

    container.querySelectorAll('[data-play-npc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-play-npc'));
        const turn = dialogue[idx];
        if (turn) playStudioDialogue(turn, idx, { role: 'npc' });
      });
    });

    container.querySelectorAll('[data-play-user]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-play-user'));
        const turn = dialogue[idx];
        if (!turn) return;
        const correctOpt = Array.isArray(turn.options) ? turn.options.find(o => o.correct) : null;
        playStudioDialogue(turn, idx, {
          role: 'user',
          textOverride: correctOpt ? correctOpt.en : turn.en
        });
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
          renderStage5SceneAndDialogue(lesson, container);
          playStudioDialogue(turn, tIdx, { role: 'user', textOverride: opt.en });
        } else {
          btn.classList.add('wrong');
          btn.textContent = `❌ ${opt.en} (Fora de contexto — tente outra opção)`;
        }
      });
    });

    document.getElementById('btn-toggle-pt').addEventListener('click', () => {
      hideDialoguePt = !hideDialoguePt;
      renderStage5SceneAndDialogue(lesson, container);
    });

    document.getElementById('btn-toggle-roleplay').addEventListener('click', () => {
      roleplayMode = !roleplayMode;
      roleplayAnswers = {};
      renderStage5SceneAndDialogue(lesson, container);
    });

    document.getElementById('btn-play-dialogue-all').addEventListener('click', async () => {
      stopAudio();
      podcastAbort = false;
      for (let i = 0; i < dialogue.length; i++) {
        if (podcastAbort) break;
        const turn = dialogue[i];
        await playStudioDialogue(turn, i, { role: 'npc', keepPodcast: true });
        await waitMs(350);
        if (podcastAbort) break;
        const correctOpt = Array.isArray(turn.options) ? turn.options.find(o => o.correct) : null;
        if (correctOpt) {
          await playStudioDialogue(turn, i, { role: 'user', textOverride: correctOpt.en, keepPodcast: true });
          await waitMs(400);
        }
      }
    });
  }

  // -------------------------------------------------------------------------
  // ETAPA 6: ESCREVA & MONTE (PRÁTICA ESCRITA + OFICINA DE BLOCOS)
  // -------------------------------------------------------------------------
  function renderStage6WriteAndBuild(lesson, container) {
    const builders = lesson.builder || [];
    const dialogue = lesson.dialogue || [];

    const writingItems = dialogue.slice(0, 3).map((turn, idx) => {
      const words = (turn.en.match(/[A-Za-z']+/g) || []).filter(w => w.length >= 4);
      const target = words[words.length - 1] || 'hello';
      const regex = new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
      const gapped = turn.en.replace(regex, '________');
      return { idx, gapped, full: turn.en, pt: turn.pt, answer: target };
    });

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row">
          <div>
            <h2>✍️ Etapa 6: Escreva & Monte — Prática Ativa</h2>
            <p class="muted-sm">Complete as lacunas por escrito (como na Parte 5 da apostila) e monte as estruturas em blocos.</p>
          </div>
        </div>

        <h3 style="font-size:15px; margin-bottom:10px;">📝 Parte A — Prática Escrita (Complete em inglês)</h3>
        ${writingItems.map(item => {
          const wKey = `${lesson.id}-${item.idx}`;
          const savedVal = writingAnswers[wKey] || '';
          const isCorrect = savedVal.trim().toLowerCase() === item.answer.toLowerCase();
          return `
            <div class="builder-box">
              <div style="font-weight:700; margin-bottom:4px;">${item.idx + 1}. ${escapeHtml(item.gapped)}</div>
              <div class="muted-xs" style="margin-bottom:8px;">🇧🇷 ${escapeHtml(item.pt || '')}</div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <input type="text" class="writing-field" data-write-key="${wKey}" value="${escapeAttr(savedVal)}" placeholder="Digite a palavra que falta..." />
                <button type="button" class="btn-primary-sm" data-check-write="${item.idx}">Conferir</button>
                <button type="button" class="btn-audio" data-speak="${escapeAttr(item.full)}">🔊 Ouvir</button>
              </div>
              <div id="write-fb-${item.idx}" style="margin-top:8px; font-size:13px; font-weight:700;">
                ${savedVal ? (isCorrect ? `<span style="color:#047857;">✅ Perfeito! "${escapeHtml(item.full)}"</span>` : '') : ''}
              </div>
            </div>
          `;
        }).join('')}

        <h3 style="font-size:15px; margin:18px 0 10px;">🧩 Parte B — Oficina de Construção em Blocos</h3>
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
              <div style="font-weight:700; margin-bottom:4px;">🇧🇷 ${escapeHtml(b.pt)}</div>
              <div class="builder-dropzone">
                <span class="word-chip fixed">${escapeHtml(b.fixed)}</span>
                ${bp.selected.map((word, sIdx) => `
                  <button type="button" class="word-chip selected" data-b-remove="${idx}" data-s-idx="${sIdx}">${escapeHtml(word)}</button>
                `).join('')}
              </div>

              ${bp.solved ? `
                <div class="callout success" style="margin-bottom:0;">
                  <div class="callout-title">✅ Estrutura Perfeita: "${escapeHtml(expectedFull)}"</div>
                  <button type="button" class="btn-audio" style="margin-top:6px;" data-speak="${escapeAttr(expectedFull)}">🔊 Ouvir frase montada</button>
                </div>
              ` : `
                <div class="word-bank">
                  ${bp.pool.map((word, pIdx) => `
                    <button type="button" class="word-chip" data-b-add="${idx}" data-p-idx="${pIdx}">${escapeHtml(word)}</button>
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

    container.querySelectorAll('.writing-field').forEach(inp => {
      inp.addEventListener('input', () => {
        writingAnswers[inp.getAttribute('data-write-key')] = inp.value;
      });
    });

    container.querySelectorAll('[data-check-write]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-check-write'));
        const item = writingItems[idx];
        const wKey = `${lesson.id}-${idx}`;
        const val = (writingAnswers[wKey] || '').trim();
        const fb = document.getElementById(`write-fb-${idx}`);
        if (!fb || !item) return;
        if (val.toLowerCase() === item.answer.toLowerCase()) {
          fb.innerHTML = `<span style="color:#047857;">✅ Perfeito! "${escapeHtml(item.full)}"</span>`;
          speakText(item.full);
        } else {
          fb.innerHTML = `<span style="color:#b91c1c;">❌ Tente novamente (Dica: começa com "${item.answer[0]}..." e tem ${item.answer.length} letras).</span>`;
        }
      });
    });

    container.querySelectorAll('[data-b-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b-add'));
        const pIdx = Number(btn.getAttribute('data-p-idx'));
        const bp = builderProgress[`${lesson.id}-${idx}`];
        const [word] = bp.pool.splice(pIdx, 1);
        if (word) bp.selected.push(word);
        renderStage6WriteAndBuild(lesson, container);
      });
    });

    container.querySelectorAll('[data-b-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b-remove'));
        const sIdx = Number(btn.getAttribute('data-s-idx'));
        const bp = builderProgress[`${lesson.id}-${idx}`];
        const [word] = bp.selected.splice(sIdx, 1);
        if (word) bp.pool.push(word);
        renderStage6WriteAndBuild(lesson, container);
      });
    });

    container.querySelectorAll('[data-b-reset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-b-reset'));
        delete builderProgress[`${lesson.id}-${idx}`];
        renderStage6WriteAndBuild(lesson, container);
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
          renderStage6WriteAndBuild(lesson, container);
        } else {
          const msg = document.getElementById(`builder-msg-${idx}`);
          if (msg) msg.innerHTML = '❌ Ordem incorreta ou palavra distratora selecionada. Clique nos blocos azuis para remover.';
        }
      });
    });
  }

  // -------------------------------------------------------------------------
  // ETAPA 7: PROVA FINAL (COMPLETE + BLOCOS + OUÇA + CENA ORAL NO MICROFONE SEM TRADUÇÃO)
  // MÍNIMO DE 80% PARA LIBERAR A PRÓXIMA AULA
  // -------------------------------------------------------------------------
  function stopExamRecognition() {
    if (activeExamRecognition) {
      try {
        activeExamRecognition.onresult = null;
        activeExamRecognition.onerror = null;
        activeExamRecognition.onend = null;
        activeExamRecognition.stop();
      } catch {}
      activeExamRecognition = null;
    }
    recordingOralIdx = null;
  }

  function normalizeEnglishForSpeech(str) {
    return (str || '')
      .toLowerCase()
      .replace(/’/g, "'")
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\byou're\b/g, 'you are')
      .replace(/\bhe's\b/g, 'he is')
      .replace(/\bshe's\b/g, 'she is')
      .replace(/\bit's\b/g, 'it is')
      .replace(/\bwe're\b/g, 'we are')
      .replace(/\bthey're\b/g, 'they are')
      .replace(/\bi'd\b/g, 'i would')
      .replace(/\bi'll\b/g, 'i will')
      .replace(/\bi've\b/g, 'i have')
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bcan't\b/g, 'can not')
      .replace(/\bcannot\b/g, 'can not')
      .replace(/\bwon't\b/g, 'will not')
      .replace(/\bwouldn't\b/g, 'would not')
      .replace(/\bthat's\b/g, 'that is')
      .replace(/\bwhat's\b/g, 'what is')
      .replace(/\bwhere's\b/g, 'where is')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function computeOralExamScore(expectedList, spoken) {
    const spokenTokens = normalizeEnglishForSpeech(spoken).split(' ').filter(Boolean);
    if (!spokenTokens.length) return 0;

    let bestScore = 0;
    const filler = new Set(['a', 'an', 'the', 'to', 'please', 'um', 'uh', 'oh']);

    (expectedList || []).forEach(exp => {
      const expTokens = normalizeEnglishForSpeech(exp).split(' ').filter(Boolean);
      if (!expTokens.length) return;

      const contentExp = expTokens.filter(w => !filler.has(w));
      const targetPool = contentExp.length ? contentExp : expTokens;

      let hits = 0;
      targetPool.forEach(w => {
        if (spokenTokens.includes(w)) hits++;
      });

      const recall = hits / targetPool.length;
      const precision = Math.min(1, hits / Math.max(1, spokenTokens.filter(w => !filler.has(w)).length));
      const combined = Math.round(((recall * 0.75) + (precision * 0.25)) * 100);
      if (combined > bestScore) bestScore = combined;
    });

    return bestScore;
  }

  function splitSentenceIntoBlocks(sentence) {
    const clean = sentence.replace(/\s+/g, ' ').trim();
    const words = clean.split(' ');
    if (words.length <= 3) return words;
    const chunks = [];
    let i = 0;
    while (i < words.length) {
      const remaining = words.length - i;
      if (remaining === 3) {
        chunks.push(words.slice(i, i + 2).join(' '));
        chunks.push(words[i + 2]);
        break;
      } else if (remaining >= 2) {
        chunks.push(words.slice(i, i + 2).join(' '));
        i += 2;
      } else {
        chunks.push(words[i]);
        i += 1;
      }
    }
    return chunks;
  }

  function buildFinalExamForLesson(lesson, forceReset = false) {
    if (!forceReset && finalExamCache[lesson.id]) {
      return finalExamCache[lesson.id];
    }

    const phrases = shuffleArray((lesson.phrases || []).filter(p => !p.isNew)); // Etapa 1: novas = pratica extra
    const dialogue = lesson.dialogue || [];
    const keywords = lesson.keywords || [];
    const sceneUrl = lesson.scene || `./assets/scene-${String(lesson.id).padStart(2, '0')}.webp`;
    const distractorPool = [
      ...keywords.map(k => k.en),
      'passport', 'yesterday', 'tomorrow', 'subway', 'receipt', 'luggage', 'because', 'window'
    ];

    // PARTE 1: Complete a Frase (3 questões, sem tradução)
    const fillQuestions = [];
    for (let i = 0; i < phrases.length && fillQuestions.length < 3; i++) {
      const p = phrases[i];
      const tokens = (p.en.match(/[A-Za-z']+/g) || []).filter(w => w.length >= 3);
      if (!tokens.length) continue;
      const kwToken = tokens.find(t => keywords.some(k => k.en.toLowerCase().includes(t.toLowerCase())));
      const target = kwToken || tokens[tokens.length - 1];
      const regex = new RegExp(`\\b${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
      const gapped = p.en.replace(regex, '________');

      const simGroup = SIMILAR_WORD_GROUPS[target.toLowerCase()];
      let opts = simGroup
        ? simGroup.map(o => target[0] === target[0].toUpperCase() ? o[0].toUpperCase() + o.slice(1) : o)
        : [
            target,
            ...shuffleArray(distractorPool.filter(d => d.toLowerCase() !== target.toLowerCase())).slice(0, 2)
          ];
      opts = shuffleArray(Array.from(new Set(opts))).slice(0, 3);
      if (!opts.some(o => o.toLowerCase() === target.toLowerCase())) opts[0] = target;

      fillQuestions.push({
        gapped,
        fullEn: p.en,
        answer: target,
        options: shuffleArray(opts)
      });
    }

    // PARTE 2: Montagem de Blocos com Várias Frases Diferentes (3 frases, sem tradução)
    const blockSources = [];
    const usedSentences = new Set();

    (lesson.builder || []).forEach(b => {
      const full = [b.fixed, b.variable, b.extra].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      if (full && !usedSentences.has(full.toLowerCase())) {
        usedSentences.add(full.toLowerCase());
        const parts = splitSentenceIntoBlocks(full);
        blockSources.push({
          expected: full,
          parts,
          distractors: (b.distractors || []).slice(0, 2)
        });
      }
    });

    for (const p of phrases) {
      if (blockSources.length >= 3) break;
      const full = p.en.replace(/\s+/g, ' ').trim();
      if (usedSentences.has(full.toLowerCase())) continue;
      const parts = splitSentenceIntoBlocks(full);
      if (parts.length < 2) continue;
      usedSentences.add(full.toLowerCase());
      const extraDist = shuffleArray(distractorPool.filter(d => !full.toLowerCase().includes(d.toLowerCase()))).slice(0, 2);
      blockSources.push({
        expected: full,
        parts,
        distractors: extraDist
      });
    }

    const blockQuestions = blockSources.slice(0, 3).map((src, idx) => ({
      idx,
      expected: src.expected,
      parts: src.parts,
      initialPool: shuffleArray([...src.parts, ...src.distractors])
    }));

    // PARTE 3: Ouça e Responda — Múltipla Escolha (2 questões sem tradução)
    const listenQuestions = [];
    const shuffledTurns = shuffleArray(dialogue.map((t, originalIdx) => ({ turn: t, originalIdx })));

    for (let i = 0; i < shuffledTurns.length && listenQuestions.length < 2; i++) {
      const { turn, originalIdx } = shuffledTurns[i];
      const correctOpt = Array.isArray(turn.options) ? turn.options.find(o => o.correct) : null;
      const wrongOpts = Array.isArray(turn.options) ? turn.options.filter(o => !o.correct) : [];

      if (correctOpt) {
        const otherReplies = dialogue
          .filter((_, dIdx) => dIdx !== originalIdx)
          .map(d => (d.options && d.options.find(o => o.correct)?.en) || d.en)
          .filter(Boolean);

        const distractors = shuffleArray([
          ...wrongOpts.map(w => w.en),
          ...otherReplies
        ]).filter(txt => txt !== correctOpt.en).slice(0, 2);

        listenQuestions.push({
          idx: listenQuestions.length,
          turn,
          turnIndex: originalIdx,
          role: 'npc',
          promptText: turn.en,
          options: shuffleArray([
            { text: correctOpt.en, correct: true },
            ...distractors.map(d => ({ text: d, correct: false }))
          ])
        });
      }
    }

    // PARTE 4: CENA ORAL — OUÇA A PERGUNTA E RESPONDA COM ÁUDIO NO MICROFONE (SEM TRADUÇÃO)
    const oralSceneQuestions = [];
    const dialogueTurnsWithOptions = dialogue
      .map((t, originalIdx) => ({ turn: t, originalIdx }))
      .filter(item => Array.isArray(item.turn.options) && item.turn.options.some(o => o.correct));

    // Prioriza turnos com ponto de interrogação (?) ou os primeiros turnos da cena
    const questionTurnsFirst = [
      ...dialogueTurnsWithOptions.filter(item => (item.turn.en || '').includes('?')),
      ...dialogueTurnsWithOptions.filter(item => !(item.turn.en || '').includes('?'))
    ];

    for (let i = 0; i < questionTurnsFirst.length && oralSceneQuestions.length < 2; i++) {
      const { turn, originalIdx } = questionTurnsFirst[i];
      const correctOptions = (turn.options || []).filter(o => o.correct).map(o => o.en);
      oralSceneQuestions.push({
        idx: oralSceneQuestions.length,
        sceneUrl,
        turn,
        turnIndex: originalIdx,
        speaker: turn.speaker || 'Interlocutor',
        promptText: turn.en,
        expectedAnswers: correctOptions,
        modelAnswer: correctOptions[0] || ''
      });
    }

    // Garante pelo menos 1 cena oral mesmo se o diálogo não tiver opções
    if (oralSceneQuestions.length === 0 && phrases.length > 0) {
      const p = phrases[0];
      oralSceneQuestions.push({
        idx: 0,
        sceneUrl,
        turn: null,
        turnIndex: 0,
        speaker: 'Interlocutor',
        promptText: p.en,
        expectedAnswers: [p.en],
        modelAnswer: p.en
      });
    }

    const examObj = {
      fillQuestions,
      blockQuestions,
      listenQuestions,
      oralSceneQuestions,
      fillAnswers: {},
      blockState: blockQuestions.map(bq => ({
        selected: [],
        pool: [...bq.initialPool]
      })),
      listenAnswers: {},
      oralAnswers: {},
      oralScores: {},
      submitted: false,
      result: null
    };

    finalExamCache[lesson.id] = examObj;
    return examObj;
  }

  function renderStage7FinalExam(lesson, container) {
    const exam = buildFinalExamForLesson(lesson, false);
    const prevBest = Number((state.passedExams && state.passedExams[lesson.id]) || 0);
    const hasSpeechApi = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

    container.innerHTML = `
      <div class="card">
        <div class="card-header-row" style="flex-wrap:wrap;">
          <div>
            <h2>🏆 Etapa 7: Prova Final — Aula ${String(lesson.id).padStart(2, '0')}</h2>
            <p class="muted-sm">
              Avaliação completa <strong>sem tradutor</strong>. Atinga <strong>pelo menos 80%</strong> para destravar a próxima aula.
            </p>
          </div>
          ${prevBest > 0 ? `<span class="lesson-badge" style="background:#ecfdf5; color:#047857;">Melhor nota: ${prevBest}%</span>` : ''}
        </div>

        <!-- PARTE 1: COMPLETE A FRASE -->
        <div class="exam-section-title">
          <span>✍️ Parte 1 de 4 — Complete a Frase</span>
          <span>${exam.fillQuestions.length} questões</span>
        </div>
        ${exam.fillQuestions.map((q, qIdx) => {
          const chosen = exam.fillAnswers[qIdx];
          return `
            <div class="builder-box">
              <div style="font-size:16.5px; font-weight:800; margin-bottom:10px;">
                ${qIdx + 1}. ${escapeHtml(q.gapped)}
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                ${q.options.map((opt, oIdx) => {
                  const isSelected = chosen === oIdx;
                  const isCorrect = opt.toLowerCase() === q.answer.toLowerCase();
                  let cls = 'option-btn';
                  if (exam.submitted) {
                    if (isCorrect) cls += ' correct';
                    else if (isSelected) cls += ' wrong';
                  } else if (isSelected) {
                    cls += ' selected-neutral';
                  }
                  return `
                    <button type="button" class="${cls}" style="min-width:135px; text-align:center;" data-ex-fill-q="${qIdx}" data-ex-fill-opt="${oIdx}" ${exam.submitted ? 'disabled' : ''}>
                      ${escapeHtml(opt)}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}

        <!-- PARTE 2: MONTAGEM DE BLOCOS -->
        <div class="exam-section-title">
          <span>🧩 Parte 2 de 4 — Montagem de Blocos</span>
          <span>${exam.blockQuestions.length} frases</span>
        </div>
        ${exam.blockQuestions.map((bq, bIdx) => {
          const bs = exam.blockState[bIdx];
          const builtText = bs.selected.join(' ').replace(/\s+/g, ' ').trim();
          const isRight = builtText.toLowerCase() === bq.expected.toLowerCase();

          return `
            <div class="builder-box">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong>Frase ${bIdx + 1} de ${exam.blockQuestions.length} — Monte a frase correta em inglês:</strong>
                ${!exam.submitted ? `<button type="button" class="btn-ghost-sm" data-ex-blk-reset="${bIdx}">Limpar</button>` : ''}
              </div>

              <div class="builder-dropzone">
                ${bs.selected.length === 0 ? '<span class="muted-xs">Clique nos blocos abaixo na ordem correta...</span>' : ''}
                ${bs.selected.map((chunk, sIdx) => `
                  <button type="button" class="word-chip selected" data-ex-blk-rem="${bIdx}" data-s-idx="${sIdx}" ${exam.submitted ? 'disabled' : ''}>
                    ${escapeHtml(chunk)}
                  </button>
                `).join('')}
              </div>

              ${!exam.submitted ? `
                <div class="word-bank">
                  ${bs.pool.map((chunk, pIdx) => `
                    <button type="button" class="word-chip" data-ex-blk-add="${bIdx}" data-p-idx="${pIdx}">
                      ${escapeHtml(chunk)}
                    </button>
                  `).join('')}
                </div>
              ` : `
                <div style="margin-top:8px; font-size:13.5px; font-weight:700; color:${isRight ? '#047857' : '#b91c1c'};">
                  ${isRight
                    ? `✅ Correto! "${escapeHtml(bq.expected)}"`
                    : `❌ Resposta esperada: "${escapeHtml(bq.expected)}"`}
                </div>
              `}
            </div>
          `;
        }).join('')}

        <!-- PARTE 3: OUÇA E ESCOLHA (SEM TRADUTOR) -->
        <div class="exam-section-title">
          <span>🎧 Parte 3 de 4 — Ouça e Escolha (Sem Tradutor)</span>
          <span>${exam.listenQuestions.length} questões</span>
        </div>
        ${exam.listenQuestions.map((lq, lIdx) => {
          const chosen = exam.listenAnswers[lIdx];
          return `
            <div class="builder-box">
              <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
                <div>
                  <strong>${lIdx + 1}. Ouça o áudio e escolha a resposta adequada em inglês:</strong>
                  <div class="muted-xs">Compreensão auditiva direta (sem tradução).</div>
                </div>
                <button type="button" class="btn-primary-sm" data-ex-listen-play="${lIdx}">🔊 Ouvir Áudio</button>
              </div>

              <div class="roleplay-options">
                ${lq.options.map((opt, oIdx) => {
                  const isSelected = chosen === oIdx;
                  let cls = 'option-btn';
                  if (exam.submitted) {
                    if (opt.correct) cls += ' correct';
                    else if (isSelected) cls += ' wrong';
                  } else if (isSelected) {
                    cls += ' selected-neutral';
                  }
                  return `
                    <button type="button" class="${cls}" data-ex-listen-q="${lIdx}" data-ex-listen-opt="${oIdx}" ${exam.submitted ? 'disabled' : ''}>
                      ${escapeHtml(opt.text)}
                    </button>
                  `;
                }).join('')}
              </div>

              ${exam.submitted ? `
                <div class="muted-xs" style="margin-top:8px;">
                  📝 Áudio ouvido: <strong>"${escapeHtml(lq.promptText)}"</strong>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}

        <!-- PARTE 4: CENA ORAL — OUÇA A PERGUNTA E RESPONDA COM ÁUDIO NO MICROFONE (SEM TRADUÇÃO) -->
        <div class="exam-section-title">
          <span>🎙️ Parte 4 de 4 — Cena Oral: Ouça a Pergunta e Responda no Microfone (Sem Tradução)</span>
          <span>${exam.oralSceneQuestions.length} cenas</span>
        </div>

        ${exam.oralSceneQuestions.map((oq, oIdx) => {
          const spokenVal = exam.oralAnswers[oIdx] || '';
          const oralScore = exam.oralScores[oIdx] || 0;
          const isRecordingThis = recordingOralIdx === oIdx;

          return `
            <div class="builder-box">
              <div class="exam-oral-grid">
                <div class="exam-oral-scene-box" id="exam-oral-scene-box-${oIdx}">
                  <img
                    src="${escapeAttr(oq.sceneUrl)}"
                    alt="Cena oral ${oIdx + 1}"
                    class="exam-oral-scene-img"
                    data-oral-img-idx="${oIdx}"
                  />
                </div>

                <div class="exam-oral-controls">
                  <div>
                    <strong>Cena ${oIdx + 1} • ${escapeHtml(oq.speaker)} pergunta a você:</strong>
                    <div class="muted-xs">
                      Ouça a pergunta em inglês (sem tradução) e grave sua resposta falando no microfone.
                    </div>
                  </div>

                  <div class="exam-oral-buttons">
                    <button type="button" class="btn-primary-sm" data-ex-oral-play="${oIdx}">
                      🔊 Ouvir Pergunta
                    </button>
                    <button type="button" class="btn-audio slow" data-ex-oral-slow="${oIdx}">
                      🐢 Ouvir Devagar
                    </button>

                    ${!exam.submitted ? `
                      <button
                        type="button"
                        class="btn-mic-record ${isRecordingThis ? 'is-recording' : ''}"
                        data-ex-oral-mic="${oIdx}"
                      >
                        ${isRecordingThis ? '⏹️ Ouvindo... Clique para Parar' : (spokenVal ? '🔄 Gravar Novamente' : '🎙️ Responder com Microfone')}
                      </button>
                    ` : ''}
                  </div>

                  <div class="oral-transcript-box" id="exam-oral-transcript-${oIdx}">
                    ${spokenVal
                      ? `🗣️ <strong>Sua resposta gravada:</strong> "${escapeHtml(spokenVal)}"`
                      : (isRecordingThis
                          ? '🔴 <strong>Microfone ativo!</strong> Fale sua resposta em inglês agora...'
                          : '<span class="muted-xs">Nenhuma resposta gravada ainda. Clique em "🎙️ Responder com Microfone" e fale em inglês.</span>')}
                  </div>

                  ${(!hasSpeechApi && !exam.submitted) ? `
                    <div style="margin-top:4px;">
                      <div class="muted-xs" style="color:#b45309; margin-bottom:4px;">
                        ⚠️ Navegador sem suporte nativo a microfone (use Chrome ou Edge). Campo alternativo em inglês:
                      </div>
                      <input
                        type="text"
                        class="writing-field"
                        style="width:100%;"
                        data-ex-oral-fallback="${oIdx}"
                        value="${escapeAttr(spokenVal)}"
                        placeholder="Type your English response..."
                      />
                    </div>
                  ` : ''}

                  ${exam.submitted ? `
                    <div style="font-size:13.5px; font-weight:700; color:${oralScore >= 60 ? '#047857' : '#b91c1c'};">
                      ${oralScore >= 60
                        ? `✅ Resposta oral aprovada (${oralScore}% de correspondência)!`
                        : `❌ Precisão oral: ${oralScore}% (mínimo 60%).`}
                      <div class="muted-xs" style="margin-top:4px; color:var(--text-main);">
                        🔊 Pergunta ouvida: <strong>"${escapeHtml(oq.promptText)}"</strong><br/>
                        💬 Resposta esperada: <strong>"${escapeHtml(oq.modelAnswer)}"</strong>
                        <button type="button" class="btn-audio" style="padding:2px 8px; font-size:11.5px; margin-left:6px;" data-speak="${escapeAttr(oq.modelAnswer)}">🔊 Ouvir</button>
                      </div>
                    </div>
                  ` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}

        <!-- BOTÃO DE ENVIO / RESULTADO -->
        ${!exam.submitted ? `
          <div style="margin-top:20px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
            <span class="muted-sm">Meta mínima de aprovação: <strong>80%</strong></span>
            <button type="button" class="btn-primary" id="btn-submit-final-exam">
              ✅ Corrigir Prova Final e Verificar Liberação
            </button>
          </div>
        ` : `
          <div class="exam-score-card ${exam.result.passed ? 'passed' : 'failed'}">
            <h3 style="font-size:20px; margin-bottom:6px; color:${exam.result.passed ? '#065f46' : '#991b1b'};">
              ${exam.result.passed
                ? `🎉 Aprovado com ${exam.result.pct}% (${exam.result.hits}/${exam.result.total} acertos)!`
                : `⚠️ Nota: ${exam.result.pct}% (${exam.result.hits}/${exam.result.total} acertos) — Mínimo exigido: 80%`}
            </h3>
            <p style="font-size:14px; margin-bottom:14px;">
              ${exam.result.passed
                ? (lesson.id < allLessons.length
                    ? `Parabéns! A <strong>Aula ${String(lesson.id + 1).padStart(2, '0')}</strong> foi destravada no seu painel.`
                    : 'Parabéns! Você concluiu todas as 65 fases do FalaFácil Academy!')
                : 'Revise os itens marcados em vermelho acima e refaça a prova para destravar a próxima aula.'}
            </p>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn-secondary" id="btn-retry-final-exam">🔄 Refazer Prova (Embaralhar Questões)</button>
              ${exam.result.passed && lesson.id < allLessons.length ? `
                <button type="button" class="btn-primary" id="btn-advance-unlocked">
                  🚀 Ir para Próxima Aula Liberada (Aula ${String(lesson.id + 1).padStart(2, '0')}) →
                </button>
              ` : ''}
            </div>
          </div>
        `}
      </div>
    `;

    bindSpeakButtons(container);

    // Fallback visual das imagens da Parte 4
    container.querySelectorAll('.exam-oral-scene-img').forEach(img => {
      img.onerror = () => {
        const idx = img.getAttribute('data-oral-img-idx');
        const box = document.getElementById(`exam-oral-scene-box-${idx}`);
        if (box) {
          box.innerHTML = `
            <div class="exam-oral-scene-fallback">
              <div style="font-size:34px; margin-bottom:6px;">${lesson.emoji || '🎬'}</div>
              <strong style="font-size:13px;">Scene ${String(lesson.id).padStart(2, '0')}</strong>
              <span style="font-size:11px; color:#94a3b8;">Listen & Speak</span>
            </div>
          `;
        }
      };
    });

    // Bind Parte 1 (Complete a Frase)
    container.querySelectorAll('[data-ex-fill-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.getAttribute('data-ex-fill-q'));
        const oIdx = Number(btn.getAttribute('data-ex-fill-opt'));
        exam.fillAnswers[qIdx] = oIdx;
        renderStage7FinalExam(lesson, container);
      });
    });

    // Bind Parte 2 (Montagem de Blocos)
    container.querySelectorAll('[data-ex-blk-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bIdx = Number(btn.getAttribute('data-ex-blk-add'));
        const pIdx = Number(btn.getAttribute('data-p-idx'));
        const bs = exam.blockState[bIdx];
        const [chunk] = bs.pool.splice(pIdx, 1);
        if (chunk) bs.selected.push(chunk);
        renderStage7FinalExam(lesson, container);
      });
    });

    container.querySelectorAll('[data-ex-blk-rem]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bIdx = Number(btn.getAttribute('data-ex-blk-rem'));
        const sIdx = Number(btn.getAttribute('data-s-idx'));
        const bs = exam.blockState[bIdx];
        const [chunk] = bs.selected.splice(sIdx, 1);
        if (chunk) bs.pool.push(chunk);
        renderStage7FinalExam(lesson, container);
      });
    });

    container.querySelectorAll('[data-ex-blk-reset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const bIdx = Number(btn.getAttribute('data-ex-blk-reset'));
        exam.blockState[bIdx] = {
          selected: [],
          pool: shuffleArray([...exam.blockQuestions[bIdx].initialPool])
        };
        renderStage7FinalExam(lesson, container);
      });
    });

    // Bind Parte 3 (Ouça e Escolha)
    container.querySelectorAll('[data-ex-listen-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lIdx = Number(btn.getAttribute('data-ex-listen-play'));
        const lq = exam.listenQuestions[lIdx];
        if (!lq) return;
        if (lq.turn && lq.role === 'npc') {
          playStudioDialogue(lq.turn, lq.turnIndex, { role: 'npc' });
        } else {
          speakText(lq.promptText);
        }
      });
    });

    container.querySelectorAll('[data-ex-listen-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const lIdx = Number(btn.getAttribute('data-ex-listen-q'));
        const oIdx = Number(btn.getAttribute('data-ex-listen-opt'));
        exam.listenAnswers[lIdx] = oIdx;
        renderStage7FinalExam(lesson, container);
      });
    });

    // Bind Parte 4 (Cena Oral — Ouvir Pergunta e Responder com Áudio no Microfone)
    container.querySelectorAll('[data-ex-oral-play]').forEach(btn => {
      btn.addEventListener('click', () => {
        const oIdx = Number(btn.getAttribute('data-ex-oral-play'));
        const oq = exam.oralSceneQuestions[oIdx];
        if (!oq) return;
        if (oq.turn) {
          playStudioDialogue(oq.turn, oq.turnIndex, { role: 'npc' });
        } else {
          speakText(oq.promptText);
        }
      });
    });

    container.querySelectorAll('[data-ex-oral-slow]').forEach(btn => {
      btn.addEventListener('click', () => {
        const oIdx = Number(btn.getAttribute('data-ex-oral-slow'));
        const oq = exam.oralSceneQuestions[oIdx];
        if (!oq) return;
        if (oq.turn) {
          playStudioDialogue(oq.turn, oq.turnIndex, { role: 'npc', rate: 0.75 });
        } else {
          speakText(oq.promptText, { rate: 0.75 });
        }
      });
    });

    container.querySelectorAll('[data-ex-oral-fallback]').forEach(inp => {
      inp.addEventListener('input', () => {
        const oIdx = Number(inp.getAttribute('data-ex-oral-fallback'));
        exam.oralAnswers[oIdx] = inp.value;
      });
    });

    container.querySelectorAll('[data-ex-oral-mic]').forEach(btn => {
      btn.addEventListener('click', () => {
        const oIdx = Number(btn.getAttribute('data-ex-oral-mic'));
        const oq = exam.oralSceneQuestions[oIdx];
        if (!oq) return;

        // Se já estava gravando este item, para a gravação
        if (recordingOralIdx === oIdx) {
          stopExamRecognition();
          renderStage7FinalExam(lesson, container);
          return;
        }

        stopAudio();
        stopExamRecognition();

        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
          alert('Seu navegador não suporta reconhecimento de voz pelo microfone. Use Google Chrome ou Microsoft Edge.');
          return;
        }

        recordingOralIdx = oIdx;
        renderStage7FinalExam(lesson, container);

        const rec = new SpeechRec();
        activeExamRecognition = rec;
        rec.lang = state.accent || 'en-US';
        rec.interimResults = true;
        rec.maxAlternatives = 1;

        let capturedText = '';

        rec.onresult = (ev) => {
          let interim = '';
          let finalTranscript = '';
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            if (res.isFinal) finalTranscript += res[0].transcript;
            else interim += res[0].transcript;
          }
          capturedText = (finalTranscript || interim).trim();
          const box = document.getElementById(`exam-oral-transcript-${oIdx}`);
          if (box && capturedText) {
            box.innerHTML = `🎙️ <strong>Captando voz:</strong> "${escapeHtml(capturedText)}"`;
          }
          if (finalTranscript.trim()) {
            exam.oralAnswers[oIdx] = finalTranscript.trim();
          }
        };

        rec.onerror = (ev) => {
          recordingOralIdx = null;
          activeExamRecognition = null;
          renderStage7FinalExam(lesson, container);
          const box = document.getElementById(`exam-oral-transcript-${oIdx}`);
          if (box) {
            box.innerHTML = `<span style="color:#b91c1c;">⚠️ Erro no microfone (${escapeHtml(ev.error)}). Verifique a permissão de áudio do navegador e tente novamente.</span>`;
          }
        };

        rec.onend = () => {
          if (capturedText && !exam.oralAnswers[oIdx]) {
            exam.oralAnswers[oIdx] = capturedText;
          }
          recordingOralIdx = null;
          activeExamRecognition = null;
          renderStage7FinalExam(lesson, container);
        };

        try {
          rec.start();
        } catch {
          recordingOralIdx = null;
          activeExamRecognition = null;
        }
      });
    });

    // Submissão e Correção da Prova Final
    const submitBtn = document.getElementById('btn-submit-final-exam');
    if (submitBtn) {
      submitBtn.addEventListener('click', async () => {
        stopExamRecognition();
        let hits = 0;
        const total =
          exam.fillQuestions.length +
          exam.blockQuestions.length +
          exam.listenQuestions.length +
          exam.oralSceneQuestions.length;

        exam.fillQuestions.forEach((q, qIdx) => {
          const chosen = exam.fillAnswers[qIdx];
          if (chosen !== undefined && q.options[chosen].toLowerCase() === q.answer.toLowerCase()) {
            hits++;
          }
        });

        exam.blockQuestions.forEach((bq, bIdx) => {
          const built = exam.blockState[bIdx].selected.join(' ').replace(/\s+/g, ' ').trim();
          if (built.toLowerCase() === bq.expected.toLowerCase()) {
            hits++;
          }
        });

        exam.listenQuestions.forEach((lq, lIdx) => {
          const chosen = exam.listenAnswers[lIdx];
          if (chosen !== undefined && lq.options[chosen] && lq.options[chosen].correct) {
            hits++;
          }
        });

        exam.oralSceneQuestions.forEach((oq, oIdx) => {
          const spoken = exam.oralAnswers[oIdx] || '';
          const score = computeOralExamScore(oq.expectedAnswers, spoken);
          exam.oralScores[oIdx] = score;
          if (score >= 60) {
            hits++;
          }
        });

        const pct = total > 0 ? Math.round((hits / total) * 100) : 0;
        const passed = pct >= 80;

        exam.submitted = true;
        exam.result = { hits, total, pct, passed };

        if (passed && freePracticeLessonId === lesson.id && lesson.id > 1 && !isLessonPassed(lesson.id - 1)) {
          // Pratica livre (trilha): resultado vale como treino, nao destrava a ordem principal.
          exam.result = { hits, total, pct, passed, freePractice: true };
        } else if (passed) {
          const earnedStars = pct >= 90 ? 5 : 4;
          state.passedExams[lesson.id] = Math.max(Number(state.passedExams[lesson.id] || 0), pct);
          state.completedLessons[lesson.id] = Math.max(Number(state.completedLessons[lesson.id] || 0), earnedStars, 5);
          recordStudyActivity();
          await saveState();

          document.getElementById('lesson-stars-display').textContent = '★★★★★';
          renderSidebar();
          renderStageTabs();

          const nextBtn = document.getElementById('btn-next-lesson');
          if (nextBtn && lesson.id + 1 <= allLessons.length && isLessonUnlocked(lesson.id + 1)) {
            nextBtn.disabled = false;
          }
        }

        renderStage7FinalExam(lesson, container);
      });
    }

    const retryBtn = document.getElementById('btn-retry-final-exam');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        stopExamRecognition();
        buildFinalExamForLesson(lesson, true);
        renderStage7FinalExam(lesson, container);
      });
    }

    const advanceBtn = document.getElementById('btn-advance-unlocked');
    if (advanceBtn) {
      advanceBtn.addEventListener('click', () => {
        if (lesson.id < allLessons.length && isLessonUnlocked(lesson.id + 1)) {
          selectLesson(lesson.id + 1, 1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }
  }

  // =========================================================================
  // 8. MODO ÁUDIO-AULA (PODCAST HANDS-FREE COM ÁUDIO DE ESTÚDIO)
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
      await waitMs(550);
    }

    for (let i = 0; i < (lesson.dialogue || []).length; i++) {
      if (podcastAbort) break;
      const turn = lesson.dialogue[i];
      await playStudioDialogue(turn, i, { role: 'npc', keepPodcast: true });
      await waitMs(350);
      if (podcastAbort) break;
      const correctOpt = Array.isArray(turn.options) ? turn.options.find(o => o.correct) : null;
      if (correctOpt) {
        await playStudioDialogue(turn, i, { role: 'user', textOverride: correctOpt.en, keepPodcast: true });
        await waitMs(450);
      }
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
      body.innerHTML = `<p class="muted-sm">Você ainda não salvou palavras ou frases favoritas. Clique em <strong>"☆ Salvar"</strong> nos Flashcards ou na Etapa 3 para montar seu caderno personalizado.</p>`;
    } else {
      body.innerHTML = favs.map((f, idx) => `
        <div class="phrase-card" style="padding:14px;">
          <div class="phrase-main-row">
            <div>
              <div class="phrase-en" style="font-size:16px;">${escapeHtml(f.en)}</div>
              <div class="phrase-pt">${escapeHtml(f.pt)}</div>
              <div class="muted-xs" style="margin-top:4px;">Aula ${f.lessonId}: ${escapeHtml(f.lessonTitle)}</div>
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
    box.innerHTML = prompts.map(p => `<button type="button" class="quick-chip">${escapeHtml(p)}</button>`).join('');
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
    messages.innerHTML += `<div class="msg-bot" id="${typingId}">Analisando a aula "${escapeHtml(lesson.title)}"...</div>`;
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
      reply = `Na aula <strong>${escapeHtml(lesson.title)}</strong> (${escapeHtml(lesson.category)}), o foco principal é: ${mc.objective}<br/><br/>` +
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
      } else if (activeLessonId < allLessons.length && isLessonUnlocked(activeLessonId + 1)) {
        selectLesson(activeLessonId + 1, 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.getElementById('btn-prev-lesson').addEventListener('click', () => {
      if (activeLessonId > 1) selectLesson(activeLessonId - 1, 1);
    });

    document.getElementById('btn-next-lesson').addEventListener('click', () => {
      if (activeLessonId < allLessons.length && isLessonUnlocked(activeLessonId + 1)) {
        selectLesson(activeLessonId + 1, 1);
      }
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

    const { data: { session } } = await sb.auth.getSession();
    if (session && session.user) {
      await verifyProfileAndEnter(session.user);
    }
  }

  // Etapas 2-3: API para academy-home.js (tela inicial, trilhas, nivelamento)
  window.FalaFacilAcademy = {
    openLesson(id) { freePracticeLessonId = null; selectLesson(Number(id), 1); },
    openLessonFree(id) { freePracticeLessonId = Number(id); selectLesson(Number(id), 1); },
    lessonsMeta() { return allLessons.map(l => ({ n: l.id, title: l.title, level: l.level })); },
    progress() {
      const done = allLessons.filter(l => isLessonPassed(l.id)).length;
      const stars = Object.values(state.completedLessons || {}).reduce((a, b) => a + Number(b || 0), 0) + Number(state.bonusStars || 0);
      return { done, total: allLessons.length || 65, percent: Math.round(done / (allLessons.length || 65) * 100), stars, streak: state.streak || 1 };
    },
    continueLesson() {
      const next = allLessons.find(l => isLessonUnlocked(l.id) && !isLessonPassed(l.id)) || allLessons[0];
      return next ? { n: next.id, title: next.title, level: next.level } : null;
    },
    flashcardOfDay() {
      const slugify = (w) => String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      const pool = allLessons.flatMap(l => (l.keywords || []).map(k => ({ word: k.en, translation: k.pt, example: (l.phrases[0] || {}).en || '', image: 'assets/images/flashcards/' + slugify(k.en) + '.jpg', lessonId: l.id })));
      if (!pool.length) return null;
      const day = Math.floor(Date.now() / 86400000);
      return pool[day % pool.length];
    },
    initHome() {
      if (!window.AcademyHome || !allLessons.length) return;
      window.AcademyHome.init({
        openLesson: (n) => window.FalaFacilAcademy.openLessonFree(n),
        getProgress: () => window.FalaFacilAcademy.progress(),
        getContinueLesson: () => window.FalaFacilAcademy.continueLesson(),
        getFlashcardOfDay: () => window.FalaFacilAcademy.flashcardOfDay(),
        lessonsMeta: window.FalaFacilAcademy.lessonsMeta(),
        levelFirstLesson: {1:1,2:9,3:17,4:27,5:34,6:43,7:49,8:54,9:57,10:62}
      });
    }
  };

  init();
})();
