// FalaFácil v12.1 — Sincronização na Nuvem com Supabase (Progresso, Ranking Semanal e Notificações)
(function () {
  const SESSION_KEY = 'falafacil_cloud_session_v1';
  let syncTimer = null;
  let lastSyncTime = null;
  let profileCache = null;

  function getConfig() {
    const cfg = window.SUPABASE_CONFIG || {};
    const url = (cfg.url || '').trim().replace(/\/+$/, '');
    const anonKey = (cfg.anonKey || '').trim();
    const valid = Boolean(
      url &&
      anonKey &&
      url.startsWith('https://') &&
      !url.includes('COLE_AQUI') &&
      !anonKey.includes('COLE_AQUI')
    );
    return { url, anonKey, valid };
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(sess) {
    try {
      if (!sess) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    } catch {}
  }

  function baseHeaders(anonKey, accessToken) {
    const h = {
      'apikey': anonKey,
      'Content-Type': 'application/json'
    };
    if (accessToken) {
      h['Authorization'] = 'Bearer ' + accessToken;
    } else if (anonKey && anonKey.startsWith('eyJ')) {
      h['Authorization'] = 'Bearer ' + anonKey;
    }
    return h;
  }

  async function refreshSessionIfNeeded() {
    const cfg = getConfig();
    if (!cfg.valid) return null;
    let sess = loadSession();
    if (!sess || !sess.access_token) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (sess.expires_at && nowSec < sess.expires_at - 60) {
      return sess;
    }
    if (!sess.refresh_token) return sess;

    try {
      const resp = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: baseHeaders(cfg.anonKey),
        body: JSON.stringify({ refresh_token: sess.refresh_token })
      });
      if (!resp.ok) return sess;
      const data = await resp.json();
      if (data.access_token) {
        const updated = {
          access_token: data.access_token,
          refresh_token: data.refresh_token || sess.refresh_token,
          expires_at: data.expires_at || (nowSec + (data.expires_in || 3600)),
          user: data.user || sess.user
        };
        saveSession(updated);
        return updated;
      }
    } catch {}
    return sess;
  }

  function mergeStates(localState, cloudState) {
    if (!cloudState || typeof cloudState !== 'object') return localState;
    const merged = { ...cloudState, ...localState };

    // Maior número de estrelas (0..5) de cada cenário
    const lessons = { ...(cloudState.completedLessons || {}) };
    Object.entries(localState.completedLessons || {}).forEach(([k, v]) => {
      lessons[k] = Math.max(Number(lessons[k] || 0), Number(v || 0));
    });
    merged.completedLessons = lessons;

    // Maior nota em cada Checkpoint
    const cps = { ...(cloudState.completedCheckpoints || {}) };
    Object.entries(localState.completedCheckpoints || {}).forEach(([k, v]) => {
      cps[k] = Math.max(Number(cps[k] || 0), Number(v || 0));
    });
    merged.completedCheckpoints = cps;

    // Revisão espaçada: mantém o estágio mais avançado
    const rev = { ...(cloudState.reviewSchedule || {}) };
    Object.entries(localState.reviewSchedule || {}).forEach(([k, v]) => {
      if (!v) return;
      if (!rev[k] || (Number(v.stage) || 0) >= (Number(rev[k].stage) || 0)) {
        rev[k] = v;
      }
    });
    merged.reviewSchedule = rev;

    // Favoritos e erros sem duplicar
    merged.favorites = Array.from(new Set([...(cloudState.favorites || []), ...(localState.favorites || [])]));
    const errMap = new Map();
    [...(cloudState.frequentErrors || []), ...(localState.frequentErrors || [])].forEach((item) => {
      if (item && item.en && !errMap.has(item.en)) errMap.set(item.en, item);
    });
    merged.frequentErrors = Array.from(errMap.values()).slice(0, 40);

    // Ofensiva e estrelas bônus
    merged.streak = Math.max(Number(localState.streak || 0), Number(cloudState.streak || 0));
    merged.bonusStars = Math.max(Number(localState.bonusStars || 0), Number(cloudState.bonusStars || 0));
    merged.claimedStreakMilestones = Array.from(new Set([
      ...(cloudState.claimedStreakMilestones || []),
      ...(localState.claimedStreakMilestones || [])
    ]));

    if (localState.lastStudyDate && cloudState.lastStudyDate) {
      merged.lastStudyDate = localState.lastStudyDate > cloudState.lastStudyDate
        ? localState.lastStudyDate
        : cloudState.lastStudyDate;
    } else {
      merged.lastStudyDate = localState.lastStudyDate || cloudState.lastStudyDate || null;
    }
    merged.todayMinutes = Math.max(Number(localState.todayMinutes || 0), Number(cloudState.todayMinutes || 0));

    // Estrelas semanais da mesma semana
    const curWeek = window.AppStorage ? window.AppStorage.getISOWeekKey() : '';
    const locW = localState.weeklyWeekKey === curWeek ? Number(localState.weeklyStars || 0) : 0;
    const cldW = cloudState.weeklyWeekKey === curWeek ? Number(cloudState.weeklyStars || 0) : 0;
    merged.weeklyWeekKey = curWeek;
    merged.weeklyStars = Math.max(locW, cldW);

    const localName = (localState.userName || '').trim();
    const cloudName = (cloudState.userName || '').trim();
    merged.userName = localName || cloudName || '';
    merged.v12DefaultsApplied = true;
    return merged;
  }

  window.AppCloud = {
    isConfigured() {
      return getConfig().valid;
    },

    getUser() {
      const s = loadSession();
      return s && s.user ? s.user : null;
    },

    getUserRole() {
      return String((profileCache && profileCache.role) || (this.getUser() && this.getUser().user_metadata && this.getUser().user_metadata.role) || '').toLowerCase();
    },

    async loadProfile() {
      const cfg = getConfig();
      const sess = await refreshSessionIfNeeded();
      if (!cfg.valid || !sess || !sess.user || !sess.user.id || !navigator.onLine) return profileCache;
      try {
        const resp = await fetch(${cfg.url}/rest/v1/profiles?id=eq.&select=role,status,approved,full_name, { headers: baseHeaders(cfg.anonKey, sess.access_token) });
        if (!resp.ok) return profileCache;
        const rows = await resp.json().catch(() => []);
        profileCache = Array.isArray(rows) && rows[0] ? rows[0] : profileCache;
        return profileCache;
      } catch { return profileCache; }
    },

    getUserName(localState) {
      const fromState = localState && localState.userName ? String(localState.userName).trim() : '';
      if (fromState) return fromState;
      const u = this.getUser();
      if (u && u.user_metadata && u.user_metadata.full_name) {
        return String(u.user_metadata.full_name).trim();
      }
      return '';
    },

    getLastSyncText() {
      return lastSyncTime || '';
    },

    async signUp(email, password, fullName = '') {
      const cfg = getConfig();
      if (!cfg.valid) throw new Error('Supabase ainda não configurado.');
      const payload = { email: email.trim(), password };
      if (fullName && fullName.trim()) {
        payload.data = { full_name: fullName.trim() };
      }
      const resp = await fetch(`${cfg.url}/auth/v1/signup`, {
        method: 'POST',
        headers: baseHeaders(cfg.anonKey),
        body: JSON.stringify(payload)
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data.msg || data.error_description || data.message || 'Erro ao criar conta.');
      }
      if (!data.access_token) {
        throw new Error('Conta criada! Desative "Confirm email" no Supabase ou confirme seu e-mail.');
      }
      const sess = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
        user: data.user
      };
      saveSession(sess);
      return sess.user;
    },

    async signIn(email, password) {
      const cfg = getConfig();
      if (!cfg.valid) throw new Error('Supabase ainda não configurado.');
      const resp = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: baseHeaders(cfg.anonKey),
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.access_token) {
        throw new Error(data.error_description || data.msg || 'E-mail ou senha incorretos.');
      }
      const sess = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (data.expires_in || 3600)),
        user: data.user
      };
      saveSession(sess);
      return sess.user;
    },

    async signOut() {
      const cfg = getConfig();
      const sess = loadSession();
      if (cfg.valid && sess && sess.access_token && navigator.onLine) {
        fetch(`${cfg.url}/auth/v1/logout`, {
          method: 'POST',
          headers: baseHeaders(cfg.anonKey, sess.access_token)
        }).catch(() => {});
      }
      saveSession(null);
      lastSyncTime = null;
    },

    async pullProgress() {
      const cfg = getConfig();
      if (!cfg.valid || !navigator.onLine) return null;
      const sess = await refreshSessionIfNeeded();
      if (!sess || !sess.user || !sess.user.id) return null;

      const resp = await fetch(
        `${cfg.url}/rest/v1/user_progress?user_id=eq.${encodeURIComponent(sess.user.id)}&select=state_json`,
        {
          method: 'GET',
          headers: baseHeaders(cfg.anonKey, sess.access_token)
        }
      );
      if (!resp.ok) return null;
      const rows = await resp.json().catch(() => []);
      if (Array.isArray(rows) && rows.length > 0 && rows[0].state_json) {
        return rows[0].state_json;
      }
      return null;
    },

    async pushProgress(stateObj) {
      const cfg = getConfig();
      if (!cfg.valid || !navigator.onLine) return false;
      const sess = await refreshSessionIfNeeded();
      if (!sess || !sess.user || !sess.user.id) return false;

      const cleanState = { ...stateObj };
      delete cleanState._lastStreakReward;

      const resp = await fetch(`${cfg.url}/rest/v1/user_progress?on_conflict=user_id`, {
        method: 'POST',
        headers: {
          ...baseHeaders(cfg.anonKey, sess.access_token),
          'Prefer': 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({
          user_id: sess.user.id,
          state_json: cleanState,
          updated_at: new Date().toISOString()
        })
      });
      if (resp.ok) {
        const now = new Date();
        lastSyncTime = now.toTimeString().slice(0, 5);
        if (cleanState.rankingOptIn !== false) {
          this.syncLeaderboard(cleanState).catch(() => {});
        }
        return true;
      }
      return false;
    },

    async syncLeaderboard(stateObj) {
      const cfg = getConfig();
      if (!cfg.valid || !navigator.onLine) return false;
      const sess = await refreshSessionIfNeeded();
      if (!sess || !sess.user || !sess.user.id) return false;

      const weekKey = stateObj.weeklyWeekKey || (window.AppStorage ? window.AppStorage.getISOWeekKey() : '');
      const fullName = this.getUserName(stateObj) || 'Aluno';
      const firstName = fullName.split(/\s+/)[0].slice(0, 18);

      const resp = await fetch(`${cfg.url}/rest/v1/weekly_leaderboard?on_conflict=user_id,week_key`, {
        method: 'POST',
        headers: {
          ...baseHeaders(cfg.anonKey, sess.access_token),
          'Prefer': 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({
          user_id: sess.user.id,
          week_key: weekKey,
          display_name: firstName,
          weekly_stars: Number(stateObj.weeklyStars) || 0,
          streak: Number(stateObj.streak) || 0,
          updated_at: new Date().toISOString()
        })
      });
      return resp.ok;
    },

    async removeFromLeaderboard(weekKey) {
      const cfg = getConfig();
      if (!cfg.valid || !navigator.onLine) return false;
      const sess = await refreshSessionIfNeeded();
      if (!sess || !sess.user || !sess.user.id) return false;
      const resp = await fetch(
        `${cfg.url}/rest/v1/weekly_leaderboard?user_id=eq.${encodeURIComponent(sess.user.id)}&week_key=eq.${encodeURIComponent(weekKey)}`,
        {
          method: 'DELETE',
          headers: baseHeaders(cfg.anonKey, sess.access_token)
        }
      );
      return resp.ok;
    },

    async fetchWeeklyLeaderboard(weekKey) {
      const cfg = getConfig();
      if (!cfg.valid || !navigator.onLine) return { ok: false, rows: [], reason: 'offline' };
      const sess = await refreshSessionIfNeeded();
      const token = sess ? sess.access_token : null;

      try {
        const resp = await fetch(
          `${cfg.url}/rest/v1/weekly_leaderboard?week_key=eq.${encodeURIComponent(weekKey)}&select=user_id,display_name,weekly_stars,streak&order=weekly_stars.desc,streak.desc&limit=15`,
          {
            method: 'GET',
            headers: baseHeaders(cfg.anonKey, token)
          }
        );
        if (!resp.ok) {
          return { ok: false, rows: [], reason: resp.status === 404 ? 'table_missing' : 'error' };
        }
        const rows = await resp.json().catch(() => []);
        return { ok: true, rows: Array.isArray(rows) ? rows : [] };
      } catch {
        return { ok: false, rows: [], reason: 'network' };
      }
    },

    async savePushPreferences(prefs) {
      const cfg = getConfig();
      if (!cfg.valid || !navigator.onLine) return false;
      const sess = await refreshSessionIfNeeded();
      if (!sess || !sess.user || !sess.user.id) return false;

      try {
        const resp = await fetch(`${cfg.url}/rest/v1/push_subscriptions?on_conflict=user_id`, {
          method: 'POST',
          headers: {
            ...baseHeaders(cfg.anonKey, sess.access_token),
            'Prefer': 'resolution=merge-duplicates,return=minimal'
          },
          body: JSON.stringify({
            user_id: sess.user.id,
            enabled: Boolean(prefs.enabled),
            times: prefs.times || ['08:00', '20:00'],
            timezone: prefs.timezone || 'Africa/Maputo',
            subscription_json: prefs.subscription_json || null,
            updated_at: new Date().toISOString()
          })
        });
        return resp.ok;
      } catch {
        return false;
      }
    },

    async syncNow(localState) {
      const cloudState = await this.pullProgress();
      const merged = mergeStates(localState, cloudState);
      const profile = await this.loadProfile();
      if (profile && profile.role) merged.userRole = String(profile.role).toLowerCase();
      if (profile && profile.status) merged.approvalStatus = profile.status;
      await this.pushProgress(merged);
      return merged;
    },

    scheduleAutoPush(stateObj) {
      if (!this.isConfigured() || !this.getUser() || !navigator.onLine) return;
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        this.pushProgress(stateObj).catch(() => {});
      }, 1200);
    }
  };
})();
