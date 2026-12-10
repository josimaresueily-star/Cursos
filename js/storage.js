// FalaFácil v13.4 — Persistência Local, Escudo de Ofensiva, Revisão Espaçada, Ranking e Notificações
const STORAGE_KEY = 'falafacil_state_v1';
const LEVEL_PREFIX = 'falafacil_level_data_';
const DATA_VERSION_KEY = 'falafacil_data_version';
const CURRENT_DATA_VERSION = '13.4';

const REVIEW_INTERVALS = [3, 7, 15, 30];

const STREAK_MILESTONES = [
  { days: 3, stars: 1 },
  { days: 7, stars: 2 },
  { days: 14, stars: 3 },
  { days: 21, stars: 3 },
  { days: 30, stars: 5 }
];

function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysISO(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function diffDaysISO(fromIso, toIso) {
  if (!fromIso || !toIso) return 0;
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

function getISOWeekKey(dateObj = new Date()) {
  const d = new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

// Tudo já vem ATIVADO por padrão; o aluno pode desativar qualquer recurso nos Ajustes se quiser
const DEFAULT_STATE = {
  streak: 0,
  lastStudyDate: null,
  todayMinutes: 0,
  dailyGoal: 15,
  accent: 'en-US',
  voiceGender: 'female',
  dialogueAudioEnabled: true,
  voiceFemale1: '',
  voiceFemale2: '',
  voiceMale1: '',
  voiceMale2: '',
  rate: 0.95,
  sfxEnabled: true,
  userName: '',
  completedLessons: {},
  completedCheckpoints: {},
  frequentErrors: [],
  favorites: [],
  micMutedUntil: 0,
  unlockAll: false,

  // Novos recursos v12.1 — TODOS ATIVADOS por padrão
  shieldEnabled: true,
  streakShields: 1,
  lastShieldGrantWeek: '',
  shieldUsedDate: null,

  bonusStars: 0,
  claimedStreakMilestones: [],

  spacedReviewEnabled: true,
  reviewSchedule: {},

  shareCardEnabled: true,

  rankingOptIn: true,
  weeklyWeekKey: '',
  weeklyStars: 0,

  notifEnabled: true,
  notifTimes: ['08:00', '20:00'],
  notifLastLocalShownKey: '',

  v12DefaultsApplied: true,
  v13IdsMigrated: true,
  seenUnlockedGuides: []
};

window.AppStorage = {
  REVIEW_INTERVALS,
  STREAK_MILESTONES,
  getTodayISO,
  addDaysISO,
  diffDaysISO,
  getISOWeekKey,

  getTotalStars(state) {
    const lessonStars = Object.values(state.completedLessons || {}).reduce((a, b) => a + Math.min(5, Number(b) || 0), 0);
    return lessonStars + (Number(state.bonusStars) || 0);
  },

  getNextStreakMilestone(streak) {
    const cur = Number(streak) || 0;
    for (const m of STREAK_MILESTONES) {
      if (cur < m.days) return m;
    }
    const nextMulti = Math.floor((cur - 30) / 7) * 7 + 37;
    return { days: nextMulti, stars: 2 };
  },

  ensureWeeklyCycle(state) {
    const week = getISOWeekKey();
    let changed = false;

    // Garante 1 escudo grátis toda segunda-feira
    if (state.lastShieldGrantWeek !== week) {
      state.lastShieldGrantWeek = week;
      if ((Number(state.streakShields) || 0) < 1) {
        state.streakShields = 1;
      }
      changed = true;
    }

    // Só zera weeklyStars se havia uma semana anterior diferente (não apaga ao migrar ou restaurar código!)
    if (!state.weeklyWeekKey) {
      state.weeklyWeekKey = week;
      changed = true;
    } else if (state.weeklyWeekKey !== week) {
      state.weeklyWeekKey = week;
      state.weeklyStars = 0;
      changed = true;
    }

    // Agenda revisão espaçada para cenários já concluídos com 5 estrelas
    if (!state.reviewSchedule || typeof state.reviewSchedule !== 'object') {
      state.reviewSchedule = {};
    }
    const today = getTodayISO();
    Object.entries(state.completedLessons || {}).forEach(([id, stars]) => {
      if (Number(stars) >= 5 && !state.reviewSchedule[id]) {
        state.reviewSchedule[id] = {
          stage: 0,
          nextReview: addDaysISO(today, REVIEW_INTERVALS[0]),
          lastReviewed: today
        };
        changed = true;
      }
    });

    return changed;
  },

  checkStreakShield(state) {
    if (state.shieldEnabled === false) return { saved: false, broken: false };
    const today = getTodayISO();
    if (!state.lastStudyDate || !state.streak) return { saved: false, broken: false };
    const gap = diffDaysISO(state.lastStudyDate, today);

    if (gap === 2 && (Number(state.streakShields) || 0) > 0) {
      state.streakShields = Math.max(0, Number(state.streakShields) - 1);
      state.lastStudyDate = addDaysISO(today, -1);
      state.shieldUsedDate = today;
      this.save(state);
      return { saved: true, broken: false };
    }
    if (gap >= 2) {
      return { saved: false, broken: true };
    }
    return { saved: false, broken: false };
  },

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          ...DEFAULT_STATE,
          lastShieldGrantWeek: getISOWeekKey(),
          weeklyWeekKey: getISOWeekKey()
        };
      }
      const savedObj = JSON.parse(raw);
      const parsed = { ...DEFAULT_STATE, ...savedObj };

      // Migração única da v12.0 -> v12.1: ativa os recursos novos por padrão (depois respeita se o usuário desativar)
      let changed = false;
      if (!savedObj.v12DefaultsApplied) {
        parsed.shieldEnabled = true;
        parsed.spacedReviewEnabled = true;
        parsed.shareCardEnabled = true;
        parsed.rankingOptIn = true;
        parsed.notifEnabled = true;
        if (!Array.isArray(parsed.notifTimes) || !parsed.notifTimes.length) {
          parsed.notifTimes = ['08:00', '20:00'];
        }
        parsed.v12DefaultsApplied = true;
        changed = true;
      }

      // Migração única v12.x -> v13.0: ajusta IDs após inserção dos 4 novos cenários (16, 20, 38, 45)
      if (!savedObj.v13IdsMigrated) {
        const mapOldId = (id) => {
          const n = Number(id);
          if (!Number.isFinite(n) || n <= 15) return n;
          if (n <= 18) return n + 1;
          if (n <= 35) return n + 2;
          if (n <= 41) return n + 3;
          return n + 4;
        };
        if (savedObj.completedLessons && Object.keys(savedObj.completedLessons).length) {
          const remapped = {};
          Object.entries(savedObj.completedLessons).forEach(([k, v]) => {
            remapped[String(mapOldId(k))] = v;
          });
          parsed.completedLessons = remapped;
        }
        if (savedObj.reviewSchedule && Object.keys(savedObj.reviewSchedule).length) {
          const remappedRev = {};
          Object.entries(savedObj.reviewSchedule).forEach(([k, v]) => {
            remappedRev[String(mapOldId(k))] = v;
          });
          parsed.reviewSchedule = remappedRev;
        }
        if (Array.isArray(savedObj.frequentErrors) && savedObj.frequentErrors.length) {
          parsed.frequentErrors = savedObj.frequentErrors.map((e) =>
            e && e.scenarioId ? { ...e, scenarioId: mapOldId(e.scenarioId) } : e
          );
        }
        parsed.v13IdsMigrated = true;
        changed = true;
      }
      if (!Array.isArray(parsed.seenUnlockedGuides)) {
        parsed.seenUnlockedGuides = [];
      }

      const today = getTodayISO();
      if (parsed.lastStudyDate && parsed.lastStudyDate !== today) {
        parsed.todayMinutes = 0;
      }
      if (this.ensureWeeklyCycle(parsed)) changed = true;
      if (changed) this.save(parsed, true);
      return parsed;
    } catch {
      return {
        ...DEFAULT_STATE,
        lastShieldGrantWeek: getISOWeekKey(),
        weeklyWeekKey: getISOWeekKey()
      };
    }
  },

  save(state, skipCloud = false) {
    try {
      const clean = { ...state };
      delete clean._lastStreakReward;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      if (!skipCloud && window.AppCloud && typeof window.AppCloud.scheduleAutoPush === 'function') {
        window.AppCloud.scheduleAutoPush(clean);
      }
    } catch (e) {
      console.warn('Erro ao salvar estado:', e);
    }
  },

  addWeeklyStars(state, amount) {
    const n = Number(amount) || 0;
    if (n <= 0) return;
    this.ensureWeeklyCycle(state);
    state.weeklyStars = (Number(state.weeklyStars) || 0) + n;
  },

  awardStreakMilestones(state) {
    if (!Array.isArray(state.claimedStreakMilestones)) state.claimedStreakMilestones = [];
    const streak = Number(state.streak) || 0;
    let totalAwarded = 0;

    for (const m of STREAK_MILESTONES) {
      if (streak >= m.days && !state.claimedStreakMilestones.includes(m.days)) {
        state.claimedStreakMilestones.push(m.days);
        totalAwarded += m.stars;
      }
    }

    if (streak >= 37) {
      for (let d = 37; d <= streak; d += 7) {
        if (!state.claimedStreakMilestones.includes(d)) {
          state.claimedStreakMilestones.push(d);
          totalAwarded += 2;
        }
      }
    }

    if (totalAwarded > 0) {
      state.bonusStars = (Number(state.bonusStars) || 0) + totalAwarded;
      this.addWeeklyStars(state, totalAwarded);
      state._lastStreakReward = { stars: totalAwarded, days: streak };
    } else {
      state._lastStreakReward = null;
    }
    return totalAwarded;
  },

  recordStudy(state, minutes = 5) {
    this.ensureWeeklyCycle(state);
    const today = getTodayISO();
    if (state.lastStudyDate !== today) {
      const gap = diffDaysISO(state.lastStudyDate, today);
      if (gap === 1) {
        state.streak = (Number(state.streak) || 0) + 1;
      } else if (gap === 2 && state.shieldEnabled !== false && (Number(state.streakShields) || 0) > 0 && state.streak > 0) {
        state.streakShields = Math.max(0, Number(state.streakShields) - 1);
        state.shieldUsedDate = today;
        state.streak = (Number(state.streak) || 0) + 1;
      } else {
        state.streak = 1;
      }
      state.lastStudyDate = today;
      state.todayMinutes = minutes;
    } else {
      state.todayMinutes += minutes;
    }
    this.awardStreakMilestones(state);
    this.save(state);
    return state;
  },

  scheduleScenarioReview(state, scenarioId) {
    if (!state.reviewSchedule) state.reviewSchedule = {};
    const key = String(scenarioId);
    const today = getTodayISO();
    if (!state.reviewSchedule[key]) {
      state.reviewSchedule[key] = {
        stage: 0,
        nextReview: addDaysISO(today, REVIEW_INTERVALS[0]),
        lastReviewed: today
      };
    }
  },

  updateScenarioReviewResult(state, scenarioId, passed) {
    if (!state.reviewSchedule) state.reviewSchedule = {};
    const key = String(scenarioId);
    const today = getTodayISO();
    const cur = state.reviewSchedule[key] || { stage: 0 };

    if (passed) {
      const nextStage = Math.min(REVIEW_INTERVALS.length, (Number(cur.stage) || 0) + 1);
      const nextDays = nextStage < REVIEW_INTERVALS.length ? REVIEW_INTERVALS[nextStage] : null;
      state.reviewSchedule[key] = {
        stage: nextStage,
        nextReview: nextDays ? addDaysISO(today, nextDays) : null,
        lastReviewed: today
      };
      return { mastered: nextStage >= REVIEW_INTERVALS.length, nextDays, stage: nextStage };
    } else {
      state.reviewSchedule[key] = {
        stage: 0,
        nextReview: addDaysISO(today, REVIEW_INTERVALS[0]),
        lastReviewed: today
      };
      return { mastered: false, nextDays: REVIEW_INTERVALS[0], stage: 0 };
    }
  },

  isScenarioDueForReview(state, scenarioId) {
    if (state.spacedReviewEnabled === false) return false;
    const entry = state.reviewSchedule && state.reviewSchedule[String(scenarioId)];
    if (!entry || !entry.nextReview || entry.stage >= REVIEW_INTERVALS.length) return false;
    return entry.nextReview <= getTodayISO();
  },

  getDaysUntilReview(state, scenarioId) {
    const entry = state.reviewSchedule && state.reviewSchedule[String(scenarioId)];
    if (!entry || !entry.nextReview || entry.stage >= REVIEW_INTERVALS.length) return null;
    return Math.max(0, diffDaysISO(getTodayISO(), entry.nextReview));
  },

  isScenarioMastered(state, scenarioId) {
    const entry = state.reviewSchedule && state.reviewSchedule[String(scenarioId)];
    return Boolean(entry && entry.stage >= REVIEW_INTERVALS.length);
  },

  recordErrorPhrase(state, phraseObj, meta = {}) {
    if (!phraseObj || !phraseObj.en) return;
    if (!Array.isArray(state.frequentErrors)) state.frequentErrors = [];
    const exists = state.frequentErrors.some((e) => e.en === phraseObj.en);
    if (!exists) {
      state.frequentErrors.unshift({
        en: phraseObj.en,
        pt: phraseObj.pt,
        tip: phraseObj.tip || '',
        category: meta.category || phraseObj.category || 'Revisão',
        level: meta.level || phraseObj.level || 1
      });
      if (state.frequentErrors.length > 40) state.frequentErrors.pop();
      this.save(state);
    }
  },

  removeErrorPhrase(state, enText) {
    if (!Array.isArray(state.frequentErrors)) return;
    state.frequentErrors = state.frequentErrors.filter((e) => e.en !== enText);
    this.save(state);
  },

  getLevelData(levelNum) {
    try {
      const raw = localStorage.getItem(LEVEL_PREFIX + levelNum);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveLevelData(levelNum, scenariosArray) {
    try {
      localStorage.setItem(LEVEL_PREFIX + levelNum, JSON.stringify(scenariosArray));
      return true;
    } catch (e) {
      console.warn('Erro ao salvar nível offline:', e);
      return false;
    }
  },

  isLevelDownloaded(levelNum) {
    return localStorage.getItem(LEVEL_PREFIX + levelNum) !== null;
  },

  getDataVersion() {
    return localStorage.getItem(DATA_VERSION_KEY) || '';
  },

  setDataVersion(ver = CURRENT_DATA_VERSION) {
    try {
      localStorage.setItem(DATA_VERSION_KEY, ver);
    } catch {}
  },

  needsDataRefresh() {
    return this.getDataVersion() !== CURRENT_DATA_VERSION;
  },

  exportBackupCode(state) {
    const clean = { ...state };
    delete clean._lastStreakReward;
    const json = JSON.stringify(clean);
    return btoa(unescape(encodeURIComponent(json)));
  },

  importBackupCode(code) {
    const trimmed = (code || '').trim();
    let parsed = null;
    if (trimmed.startsWith('{')) {
      parsed = JSON.parse(trimmed);
    } else {
      const json = decodeURIComponent(escape(atob(trimmed)));
      parsed = JSON.parse(json);
    }
    if (!parsed || typeof parsed !== 'object' || !('completedLessons' in parsed)) {
      throw new Error('Formato inválido');
    }
    const merged = {
      ...DEFAULT_STATE,
      ...parsed,
      weeklyWeekKey: parsed.weeklyWeekKey || getISOWeekKey(),
      v12DefaultsApplied: true
    };
    this.ensureWeeklyCycle(merged);
    this.save(merged);
    return merged;
  },

  reset() {
    localStorage.removeItem(STORAGE_KEY);
    return {
      ...DEFAULT_STATE,
      lastShieldGrantWeek: getISOWeekKey(),
      weeklyWeekKey: getISOWeekKey()
    };
  }
};
