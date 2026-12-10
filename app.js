// ==========================================
// 1. CONFIGURAÇÃO SUPABASE (PREENCHA SUAS CHAVES)
// ==========================================
const SUPABASE_URL = 'https://mrncuwphauwpwxbxxqga.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ybmN1d3BoYXV3cHd4Ynh4cWdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTE3MTUsImV4cCI6MjExMjQ2NzcxNX0.3b14ZCu_fFlCK5fr1GCeEszSxFkViQWyyrcT0sgdGRs';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let state = {
  user: null,
  xp: 0,
  streak: 1,
  completedLessons: [],
  currentModule: null,
  stepIndex: 0
};

let currentAudioPlayer = null;

// ==========================================
// 2. AUTENTICAÇÃO OBRIGATÓRIA (SOMENTE LOGIN)
// ==========================================
async function initAuth() {
  const { data } = await sb.auth.getSession();
  if (data.session?.user) {
    await unlockPlatform(data.session.user);
  }

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');
    const btn = document.getElementById('btn-login');

    errEl.classList.add('hidden');
    btn.disabled = true;
    btn.textContent = 'Verificando acesso...';

    const { data: authData, error } = await sb.auth.signInWithPassword({ email, password });

    btn.disabled = false;
    btn.textContent = 'Entrar na Plataforma';

    if (error) {
      errEl.textContent = 'E-mail ou senha inválidos. Verifique seu acesso de aluno.';
      errEl.classList.remove('hidden');
      return;
    }
    await unlockPlatform(authData.user);
  });

  document.getElementById('btn-logout').addEventListener('click', async () => {
    await sb.auth.signOut();
    location.reload();
  });
}

async function unlockPlatform(user) {
  state.user = user;
  document.getElementById('login-gate').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  const name = user.user_metadata?.full_name || user.email.split('@')[0];
  document.getElementById('user-greeting').textContent = `👋 Olá, ${name}`;

  await loadProgressFromCloud();
  renderModules();
  renderReviewList();
}

// ==========================================
// 3. SINCRONIZAÇÃO DE PROGRESSO NO SUPABASE
// ==========================================
async function loadProgressFromCloud() {
  const localKey = `ff_pro_${state.user.id}`;
  const localSaved = localStorage.getItem(localKey);
  if (localSaved) Object.assign(state, JSON.parse(localSaved));

  try {
    const { data } = await sb
      .from('user_progress')
      .select('xp, streak, completed_lessons')
      .eq('user_id', state.user.id)
      .maybeSingle();

    if (data) {
      state.xp = Math.max(state.xp, data.xp || 0);
      state.streak = Math.max(state.streak, data.streak || 1);
      state.completedLessons = Array.from(new Set([
        ...state.completedLessons,
        ...(data.completed_lessons || [])
      ]));
    }
  } catch (err) {
    console.warn('Usando cache local até tabela user_progress ser criada:', err.message);
  }
  updateStatsUI();
}

async function saveProgress() {
  const localKey = `ff_pro_${state.user.id}`;
  localStorage.setItem(localKey, JSON.stringify({
    xp: state.xp,
    streak: state.streak,
    completedLessons: state.completedLessons
  }));
  updateStatsUI();

  try {
    await sb.from('user_progress').upsert({
      user_id: state.user.id,
      xp: state.xp,
      streak: state.streak,
      completed_lessons: state.completedLessons,
      updated_at: new Date().toISOString()
    });
  } catch (err) {
    console.warn('Erro ao sincronizar nuvem:', err.message);
  }
}

function updateStatsUI() {
  const level = Math.floor(state.xp / 100) + 1;
  document.getElementById('sidebar-xp').textContent = `${state.xp} XP • Nível ${level}`;
  document.getElementById('stat-streak').textContent = state.streak;
  document.getElementById('stat-stars').textContent = state.completedLessons.length * 5;
}

// ==========================================
// 4. SISTEMA DE VOZES HÍBRIDO (MP3 DO APP + TTS)
// ==========================================
window.playPhraseAudio = function(audioPath, fallbackText, rate = 1.0) {
  if (currentAudioPlayer) {
    currentAudioPlayer.pause();
    currentAudioPlayer = null;
  }
  window.speechSynthesis.cancel();

  if (audioPath) {
    const audio = new Audio(audioPath);
    audio.playbackRate = rate;
    currentAudioPlayer = audio;
    audio.play().catch(() => {
      speakWithBrowserTTS(fallbackText, rate);
    });
  } else {
    speakWithBrowserTTS(fallbackText, rate);
  }
};

function speakWithBrowserTTS(text, rate = 1.0) {
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang.includes('en-US') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Aria')));
  if (preferred) utter.voice = preferred;
  window.speechSynthesis.speak(utter);
}

// ==========================================
// 5. NAVEGAÇÃO & SALA DE AULA
// ==========================================
function switchView(viewName) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.getElementById(`view-${viewName}`).classList.remove('hidden');

  document.querySelectorAll('.nav-btn[data-view]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
}

function renderModules() {
  const grid = document.getElementById('modules-grid');
  grid.innerHTML = window.COURSE_MODULES.map(mod => {
    const done = state.completedLessons.includes(mod.id);
    return `
      <div class="module-card">
        <div>
          <span class="module-tag">${mod.level}</span>
          <h3>${mod.title}</h3>
          <p class="muted" style="margin-top:8px;">${mod.description}</p>
        </div>
        <button class="btn-primary" onclick="startModule('${mod.id}')">
          ${done ? '✅ Revisar Aula' : '▶ Iniciar Aula Completa'}
        </button>
      </div>
    `;
  }).join('');
}

window.startModule = function(modId) {
  state.currentModule = window.COURSE_MODULES.find(m => m.id === modId);
  state.stepIndex = 0;
  switchView('classroom');
  renderLessonStep();
};

function renderLessonStep() {
  const mod = state.currentModule;
  const step = mod.steps[state.stepIndex];
  const pct = Math.round(((state.stepIndex) / mod.steps.length) * 100);
  const safeEn = step.en.replace(/'/g, "\'");
  const safeAudio = (step.audio || '').replace(/'/g, "\'");

  document.getElementById('lesson-title').textContent = `${mod.title} (${state.stepIndex + 1}/${mod.steps.length})`;
  document.getElementById('lesson-progress-fill').style.width = `${pct}%`;

  const stage = document.getElementById('lesson-stage');
  stage.innerHTML = `
    <div class="grammar-note">${step.grammarNote}</div>

    <div class="phrase-hero">
      <div class="phrase-en">${step.en}</div>
      <div class="phrase-pt">${step.pt}</div>
      <div class="phrase-actions">
        <button class="btn-secondary" onclick="playPhraseAudio('${safeAudio}', '${safeEn}', 1.0)">🔊 Ouvir Normal</button>
        <button class="btn-secondary" onclick="playPhraseAudio('${safeAudio}', '${safeEn}', 0.72)">🐢 Ouvir Devagar</button>
        <button class="btn-secondary" onclick="askAboutPhrase('${safeEn}')">💬 Perguntar ao Tutor</button>
      </div>
    </div>

    <div class="exercise-box">
      <label class="muted">${step.prompt}</label>
      <input type="text" id="answer-input" placeholder="Digite sua resposta em inglês..." autocomplete="off" />
      <div id="step-feedback" class="feedback-banner hidden"></div>
      <button class="btn-primary" id="btn-check-step" onclick="checkStepAnswer()">Verificar Resposta</button>
    </div>
  `;

  const ansInput = document.getElementById('answer-input');
  ansInput.focus();
  ansInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkStepAnswer();
  });
}

window.checkStepAnswer = function() {
  const mod = state.currentModule;
  const step = mod.steps[state.stepIndex];
  const input = document.getElementById('answer-input').value.trim();
  const fb = document.getElementById('step-feedback');
  const btn = document.getElementById('btn-check-step');

  const clean = s => s.toLowerCase().replace(/[.,!?']/g, '').trim();
  const isRight = clean(input) === clean(step.en);

  fb.classList.remove('hidden', 'ok', 'err');
  if (isRight) {
    fb.classList.add('ok');
    fb.textContent = `🎉 Excelente! Resposta correta: "${step.en}"`;
    playPhraseAudio(step.audio, step.en, 1.0);
    state.xp += 20;
    saveProgress();

    btn.textContent = state.stepIndex + 1 < mod.steps.length ? 'Próxima Etapa →' : 'Concluir Módulo 🏆';
    btn.onclick = () => {
      if (state.stepIndex + 1 < mod.steps.length) {
        state.stepIndex++;
        renderLessonStep();
      } else {
        if (!state.completedLessons.includes(mod.id)) state.completedLessons.push(mod.id);
        saveProgress();
        renderModules();
        switchView('dashboard');
      }
    };
  } else {
    fb.classList.add('err');
    fb.textContent = 'Quase lá! Confira cada palavra ou peça ajuda ao Tutor no chat.';
  }
};

function renderReviewList() {
  const list = document.getElementById('review-list');
  const allPhrases = window.COURSE_MODULES.flatMap(m => m.steps);
  list.innerHTML = allPhrases.map(p => {
    const safeEn = p.en.replace(/'/g, "\'");
    const safeAudio = (p.audio || '').replace(/'/g, "\'");
    return `
      <div class="phrase-hero" style="margin-bottom:12px;">
        <div class="phrase-en" style="font-size:1.15rem;">${p.en}</div>
        <div class="phrase-pt">${p.pt}</div>
        <div class="phrase-actions">
          <button class="btn-secondary" onclick="playPhraseAudio('${safeAudio}', '${safeEn}', 1.0)">🔊 Ouvir</button>
          <button class="btn-secondary" onclick="askAboutPhrase('${safeEn}')">💬 Tirar dúvida</button>
        </div>
      </div>
    `;
  }).join('');
}

// ==========================================
// 6. CHAT TIRA-DÚVIDAS (SUPABASE EDGE FUNCTION)
// ==========================================
window.askAboutPhrase = function(phrase) {
  const chatPanel = document.getElementById('chat-panel');
  chatPanel.classList.add('open');
  const input = document.getElementById('chat-input');
  input.value = `Explique a estrutura e a pronúncia da frase: "${phrase}"`;
  input.focus();
};

function appendChatMessage(text, sender = 'bot') {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `msg ${sender}`;
  div.innerHTML = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

async function askTutorAPI(question) {
  const currentStep = state.currentModule?.steps?.[state.stepIndex];
  const lessonContext = currentStep
    ? `Módulo: ${state.currentModule.title} | Frase atual: "${currentStep.en}" (${currentStep.pt})`
    : 'Estudo geral de inglês';

  try {
    const { data, error } = await sb.functions.invoke('tutor-chat', {
      body: { question, context: lessonContext }
    });
    if (!error && data?.reply) {
      return data.reply;
    }
  } catch (err) {
    console.warn('Edge Function tutor-chat ainda não publicada, usando modo local.');
  }

  return `Sobre <b>${lessonContext}</b>: foque em praticar o bloco completo de sentido e ouvir o áudio em velocidade reduzida para captar as ligações entre as palavras. (Conecte a Edge Function <code>tutor-chat</code> no Supabase para respostas completas com IA!)`;
}

function bindEvents() {
  document.querySelectorAll('.nav-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.getElementById('btn-back-modules').addEventListener('click', () => switchView('dashboard'));

  document.getElementById('btn-open-chat-mobile').addEventListener('click', () => {
    document.getElementById('chat-panel').classList.add('open');
  });
  document.getElementById('btn-close-chat-mobile').addEventListener('click', () => {
    document.getElementById('chat-panel').classList.remove('open');
  });

  document.querySelectorAll('.chip-prompt').forEach(chip => {
    chip.addEventListener('click', () => {
      document.getElementById('chat-input').value = chip.dataset.prompt;
      document.getElementById('chat-form').dispatchEvent(new Event('submit'));
    });
  });

  document.getElementById('chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('btn-chat-send');
    const text = input.value.trim();
    if (!text) return;

    appendChatMessage(text, 'user');
    input.value = '';
    sendBtn.disabled = true;

    const typingMsg = appendChatMessage('Digitando explicação...', 'bot');
    const reply = await askTutorAPI(text);
    typingMsg.innerHTML = reply;
    sendBtn.disabled = false;
  });
}

initAuth();
bindEvents();
