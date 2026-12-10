// ============================================================================
// 1. CONFIGURAÇÃO SUPABASE (PREENCHA COM AS CREDENCIAIS DO NOVO PROJETO)
// ============================================================================
const SUPABASE_URL = 'https://COLE-AQUI-A-URL-DO-NOVO-PROJETO.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ybmN1d3BoYXV3cHd4Ynh4cWdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTE3MTUsImV4cCI6MjExMjQ2NzcxNX0.3b14ZCu_fFlCK5fr1GCeEszSxFkViQWyyrcT0sgdGRs';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Cliente secundário sem sessão persistente (usado pelo Admin para cadastrar alunos sem deslogar)
const sbAdminHelper = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

let state = {
  user: null,
  profile: null,
  xp: 0,
  streak: 1,
  completedLessons: [],
  modules: [],
  currentModule: null,
  stepIndex: 0,
  allProfiles: [],
  adminFilter: 'all'
};

// Módulos padrão caso a pasta data/modules.json ainda não esteja carregada
const DEFAULT_MODULES = [
  {
    id: 'mod-1',
    level: 'Nível 1 • Iniciante',
    title: 'Cumprimentos e Apresentações',
    description: 'Frases essenciais para se apresentar, perguntar nomes e iniciar conversas naturais.',
    phrases: [
      { en: 'Hi, nice to meet you! My name is Josimar.', pt: 'Oi, prazer em conhecê-lo! Meu nome é Josimar.' },
      { en: 'Where are you from?', pt: 'De onde você é?' },
      { en: 'I am learning English every day.', pt: 'Estou aprendendo inglês todos os dias.' }
    ]
  },
  {
    id: 'mod-2',
    level: 'Nível 2 • Viagens',
    title: 'Aeroporto e Imigração',
    description: 'Responda com segurança às perguntas mais comuns na alfândega e no embarque.',
    phrases: [
      { en: 'Here is my passport and boarding pass.', pt: 'Aqui está meu passaporte e cartão de embarque.' },
      { en: 'I am staying here for two weeks.', pt: 'Vou ficar aqui por duas semanas.' },
      { en: 'Where is the baggage claim area?', pt: 'Onde fica a área de retirada de bagagem?' }
    ]
  },
  {
    id: 'mod-3',
    level: 'Nível 3 • Cotidiano',
    title: 'Restaurantes e Cafés',
    description: 'Faça pedidos, pergunte sobre o cardápio e peça a conta com naturalidade.',
    phrases: [
      { en: 'Could I see the menu, please?', pt: 'Eu poderia ver o cardápio, por favor?' },
      { en: 'I would like a cup of coffee without sugar.', pt: 'Eu gostaria de uma xícara de café sem açúcar.' },
      { en: 'Can we have the bill, please?', pt: 'Pode nos trazer a conta, por favor?' }
    ]
  }
];

// ============================================================================
// 2. ELEMENTOS DA INTERFACE
// ============================================================================
const authScreen = document.getElementById('auth-screen');
const appScreen = document.getElementById('app-screen');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authSubtitle = document.getElementById('auth-subtitle');
const authFeedback = document.getElementById('auth-feedback');

function showAuthFeedback(message, type = 'error') {
  authFeedback.textContent = message;
  authFeedback.className = `auth-feedback ${type}`;
  authFeedback.classList.remove('hidden');
}

function clearAuthFeedback() {
  authFeedback.classList.add('hidden');
  authFeedback.textContent = '';
}

// Alternar entre Entrar e Solicitar Cadastro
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

// ============================================================================
// 3. LOGIN, CADASTRO E VERIFICAÇÃO DE APROVAÇÃO
// ============================================================================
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
    if (error) {
      showAuthFeedback('E-mail ou senha inválidos. Verifique seu acesso de aluno.', 'error');
      return;
    }

    await verifyProfileAndEnter(data.user);
  } catch (err) {
    showAuthFeedback('Erro de conexão com o servidor. Verifique sua internet ou configuração Supabase.', 'error');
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
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    });

    if (error) {
      showAuthFeedback(`Não foi possível cadastrar: ${error.message}`, 'error');
      return;
    }

    // Encerra sessão automática se o Supabase logar após signUp, pois precisa de aprovação
    await sb.auth.signOut();
    registerForm.reset();
    showAuthFeedback(
      'Solicitação enviada com sucesso! Aguarde a aprovação do administrador para entrar.',
      'success'
    );
  } catch (err) {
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

  // Bloqueia entrada se não estiver aprovado e não for admin
  if (!profile.approved && profile.role !== 'admin') {
    await sb.auth.signOut();
    showAuthFeedback(
      'Seu cadastro está aguardando aprovação do administrador. Tente novamente após a liberação.',
      'error'
    );
    return;
  }

  state.user = user;
  state.profile = profile;

  await loadUserProgress();
  await loadCourseModules();
  enterAppUI();
}

function enterAppUI() {
  authScreen.classList.add('hidden');
  appScreen.classList.remove('hidden');

  document.getElementById('stat-xp').textContent = state.xp;
  document.getElementById('stat-streak').textContent = state.streak;
  document.getElementById('completed-count').textContent = state.completedLessons.length;

  const isAdmin = state.profile && state.profile.role === 'admin';
  const roleBadge = document.getElementById('role-badge');
  const adminNavBtn = document.getElementById('btn-nav-admin');

  if (isAdmin) {
    roleBadge.classList.remove('hidden');
    adminNavBtn.classList.remove('hidden');
  } else {
    roleBadge.classList.add('hidden');
    adminNavBtn.classList.add('hidden');
  }

  renderModules();
}

document.getElementById('btn-logout').addEventListener('click', async () => {
  await sb.auth.signOut();
  state.user = null;
  state.profile = null;
  appScreen.classList.add('hidden');
  authScreen.classList.remove('hidden');
  clearAuthFeedback();
});

// ============================================================================
// 4. PROGRESSO DO ALUNO E MÓDULOS DE ESTUDO
// ============================================================================
async function loadUserProgress() {
  const { data } = await sb
    .from('user_progress')
    .select('*')
    .eq('user_id', state.user.id)
    .maybeSingle();

  if (data) {
    state.xp = data.xp || 0;
    state.streak = data.streak || 1;
    state.completedLessons = Array.isArray(data.completed_lessons) ? data.completed_lessons : [];
  }
}

async function saveUserProgress() {
  if (!state.user) return;
  await sb.from('user_progress').upsert({
    user_id: state.user.id,
    xp: state.xp,
    streak: state.streak,
    completed_lessons: state.completedLessons,
    updated_at: new Date().toISOString()
  });

  document.getElementById('stat-xp').textContent = state.xp;
  document.getElementById('completed-count').textContent = state.completedLessons.length;
}

async function loadCourseModules() {
  try {
    const res = await fetch('data/modules.json');
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json) && json.length > 0) {
        state.modules = json;
        return;
      }
    }
  } catch (_) {
    // Usa módulos padrão se data/modules.json não existir
  }
  state.modules = DEFAULT_MODULES;
}

function renderModules() {
  const grid = document.getElementById('modules-grid');
  grid.innerHTML = '';

  state.modules.forEach((mod) => {
    const isDone = state.completedLessons.includes(mod.id);
    const card = document.createElement('div');
    card.className = 'module-card';
    card.innerHTML = `
      <span class="module-tag">${mod.level || 'Módulo'} ${isDone ? '• ✓ Concluído' : ''}</span>
      <h3>${mod.title}</h3>
      <p>${mod.description || ''}</p>
    `;
    card.addEventListener('click', () => openModule(mod));
    grid.appendChild(card);
  });
}

function openModule(mod) {
  state.currentModule = mod;
  state.stepIndex = 0;
  document.getElementById('modules-grid').classList.add('hidden');
  document.getElementById('lesson-player').classList.remove('hidden');
  document.getElementById('lesson-title').textContent = mod.title;
  renderLessonStep();
}

function renderLessonStep() {
  const mod = state.currentModule;
  const phrases = mod.phrases || [];
  const item = phrases[state.stepIndex];

  if (!item) return;

  document.getElementById('lesson-step-counter').textContent = `${state.stepIndex + 1} / ${phrases.length}`;
  document.getElementById('phrase-en').textContent = item.en;
  document.getElementById('phrase-pt').textContent = item.pt;

  const btnNext = document.getElementById('btn-next-step');
  btnNext.textContent = state.stepIndex < phrases.length - 1 ? 'Próxima Frase →' : 'Concluir Lição (+20 XP) ✓';
}

document.getElementById('btn-play-audio').addEventListener('click', () => {
  const text = document.getElementById('phrase-en').textContent;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  }
});

document.getElementById('btn-next-step').addEventListener('click', async () => {
  const mod = state.currentModule;
  const phrases = mod.phrases || [];

  if (state.stepIndex < phrases.length - 1) {
    state.stepIndex += 1;
    renderLessonStep();
  } else {
    state.xp += 20;
    if (!state.completedLessons.includes(mod.id)) {
      state.completedLessons.push(mod.id);
    }
    await saveUserProgress();
    document.getElementById('lesson-player').classList.add('hidden');
    document.getElementById('modules-grid').classList.remove('hidden');
    renderModules();
  }
});

document.getElementById('btn-back-modules').addEventListener('click', () => {
  document.getElementById('lesson-player').classList.add('hidden');
  document.getElementById('modules-grid').classList.remove('hidden');
});

// ============================================================================
// 5. NAVEGAÇÃO ENTRE ABAS (AULAS, TUTOR IA, PAINEL ADMIN)
// ============================================================================
const navButtons = {
  courses: document.getElementById('btn-nav-courses'),
  tutor: document.getElementById('btn-nav-tutor'),
  admin: document.getElementById('btn-nav-admin')
};

const views = {
  courses: document.getElementById('view-courses'),
  tutor: document.getElementById('view-tutor'),
  admin: document.getElementById('view-admin')
};

function switchView(viewName) {
  Object.keys(views).forEach((key) => {
    views[key].classList.toggle('hidden', key !== viewName);
    navButtons[key].classList.toggle('active', key === viewName);
  });

  if (viewName === 'admin') {
    loadAllProfiles();
  }
}

navButtons.courses.addEventListener('click', () => switchView('courses'));
navButtons.tutor.addEventListener('click', () => switchView('tutor'));
navButtons.admin.addEventListener('click', () => switchView('admin'));

// ============================================================================
// 6. TUTOR IA (EDGE FUNCTION tutor-chat)
// ============================================================================
document.getElementById('chat-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  if (!message) return;

  appendChatMessage(message, 'user');
  input.value = '';

  try {
    const { data, error } = await sb.functions.invoke('tutor-chat', {
      body: { message }
    });

    if (error) {
      appendChatMessage('O Tutor IA ainda não foi ativado no Supabase Edge Functions.', 'bot');
      return;
    }

    appendChatMessage(data?.reply || 'Resposta recebida do tutor.', 'bot');
  } catch (_) {
    appendChatMessage('Não foi possível conectar ao Tutor IA no momento.', 'bot');
  }
});

function appendChatMessage(text, sender) {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `msg ${sender}`;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// ============================================================================
// 7. PAINEL ADMIN: LISTAR, APROVAR, BLOQUEAR E MATRICULAR ALUNOS
// ============================================================================
async function loadAllProfiles() {
  const tbody = document.getElementById('admin-users-tbody');
  tbody.innerHTML = '<tr><td colspan="5" class="muted center">Carregando alunos...</td></tr>';

  const { data, error } = await sb
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="center">Erro ao carregar: ${error.message}</td></tr>`;
    return;
  }

  state.allProfiles = data || [];
  renderAdminTable();
}

function renderAdminTable() {
  const tbody = document.getElementById('admin-users-tbody');
  let list = state.allProfiles;

  if (state.adminFilter === 'pending') {
    list = list.filter((p) => !p.approved && p.role !== 'admin');
  } else if (state.adminFilter === 'approved') {
    list = list.filter((p) => p.approved || p.role === 'admin');
  }

  if (list.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="muted center">Nenhum aluno encontrado neste filtro.</td></tr>';
    return;
  }

  tbody.innerHTML = '';
  list.forEach((p) => {
    const tr = document.createElement('tr');
    const isAdminRow = p.role === 'admin';
    const isApproved = p.approved || isAdminRow;

    tr.innerHTML = `
      <td>${p.full_name || 'Sem nome'}</td>
      <td>${p.email}</td>
      <td>${isAdminRow ? 'Administrador' : 'Aluno'}</td>
      <td>
        <span class="status-pill ${isApproved ? 'approved' : 'pending'}">
          ${isApproved ? 'Aprovado' : 'Pendente'}
        </span>
      </td>
      <td>
        ${
          isAdminRow
            ? '<span class="muted">Conta Principal</span>'
            : isApproved
            ? `<button type="button" class="btn-block" data-id="${p.id}" data-approve="false">Bloquear</button>`
            : `<button type="button" class="btn-approve" data-id="${p.id}" data-approve="true">Aprovar Acesso</button>`
        }
      </td>
    `;

    const actionBtn = tr.querySelector('button');
    if (actionBtn) {
      actionBtn.addEventListener('click', async () => {
        const userId = actionBtn.getAttribute('data-id');
        const newStatus = actionBtn.getAttribute('data-approve') === 'true';
        await toggleStudentApproval(userId, newStatus);
      });
    }

    tbody.appendChild(tr);
  });
}

async function toggleStudentApproval(userId, approved) {
  const { error } = await sb
    .from('profiles')
    .update({ approved })
    .eq('id', userId);

  if (error) {
    alert(`Erro ao atualizar status: ${error.message}`);
    return;
  }

  await loadAllProfiles();
}

// Filtros do Painel Admin
document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.adminFilter = btn.getAttribute('data-filter');
    renderAdminTable();
  });
});

document.getElementById('btn-refresh-users').addEventListener('click', loadAllProfiles);

// Admin matricula um novo aluno diretamente pelo site
document.getElementById('admin-create-student-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('admin-action-feedback');
  const btn = document.getElementById('btn-admin-create');

  const fullName = document.getElementById('admin-new-name').value.trim();
  const email = document.getElementById('admin-new-email').value.trim();
  const password = document.getElementById('admin-new-pass').value;

  btn.disabled = true;
  btn.textContent = 'Cadastrando...';
  feedback.classList.add('hidden');

  try {
    const { data, error } = await sbAdminHelper.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });

    if (error) {
      feedback.textContent = `Erro ao cadastrar aluno: ${error.message}`;
      feedback.style.color = '#f87171';
      feedback.classList.remove('hidden');
      return;
    }

    // Marca imediatamente como aprovado usando a sessão autenticada do Admin
    if (data && data.user) {
      await sb.from('profiles').update({ approved: true, full_name: fullName }).eq('id', data.user.id);
    }

    document.getElementById('admin-create-student-form').reset();
    feedback.textContent = `Aluno ${email} cadastrado e aprovado com sucesso!`;
    feedback.style.color = '#4ade80';
    feedback.classList.remove('hidden');
    await loadAllProfiles();
  } catch (err) {
    feedback.textContent = 'Falha ao criar conta do aluno.';
    feedback.style.color = '#f87171';
    feedback.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Cadastrar e Aprovar';
  }
});

// ============================================================================
// 8. RESTAURAR SESSÃO AO RECARREGAR A PÁGINA
// ============================================================================
(async function initSession() {
  const { data } = await sb.auth.getSession();
  if (data && data.session && data.session.user) {
    await verifyProfileAndEnter(data.session.user);
  }
})();
