// FalaFácil v9 — 3 Módulos, 7 Níveis, 35 Cenários, Palavras-Chave, Checkpoints, Mãos Livres, Backup e Sem Travamento
(function () {
  let state = window.AppStorage.load();
  let currentModule = 'iniciante';
  let currentLevel = 1;
  let loadedScenarios = [];
  let allPhrases = [];
  let shadowIndex = 0;
  let writeIndex = 0;
  let playlistRunning = false;
  let handsFreeRunning = false;
  let handsFreePaused = false;
  let handsFreeIdx = 0;
  let handsFreeList = [];
  let handsFreeDelay = 3000;
  let handsFreeTimer = null;
  let quickListenAnswer = null;
  let hideDialoguePt = false;
  let authBubbleDismissed = false;
  let homeAuthMode = 'signup';

  function assetUrl(path) {
    const value = String(path || '');
    if (!value) return '';
    if (value.startsWith('./') || value.startsWith('http://') || value.startsWith('https://') || value.startsWith('data:')) return value;
    return value.replace(/^\//, './');
  }

  function isAdminUser() {
    const cloudRole = window.AppCloud && typeof window.AppCloud.getUserRole === 'function'
      ? window.AppCloud.getUserRole()
      : '';
    const metadataRole = window.AppCloud && window.AppCloud.getUser() && window.AppCloud.getUser().user_metadata
      ? window.AppCloud.getUser().user_metadata.role
      : '';
    return String(state.userRole || cloudRole || metadataRole || '').toLowerCase() === 'admin';
  }

  // Estado da Lição ou Checkpoint Ativo
  let lesson = null;

  const PHASE_INFO = {
    1: { emoji: '🔑', title: 'Palavras Aprendidas' },
    2: { emoji: '📖', title: 'Frases Prontas' },
    3: { emoji: '🧩', title: 'Montagem de Frases' },
    4: { emoji: '💬', title: 'Mini-Diálogo' },
    5: { emoji: '⚡', title: 'Exercício Final' }
  };

  function sfxCoin() {
    if (window.AppSfx) window.AppSfx.playCoin();
  }
  function sfxShower() {
    if (window.AppSfx) window.AppSfx.playCoinShower();
  }
  function sfxJackpot() {
    if (window.AppSfx) window.AppSfx.playJackpot();
  }
  function sfxError() {
    if (window.AppSfx) window.AppSfx.playError();
  }

  // ==================== CARTÃO COMPARTILHÁVEL ESTILO CARTA COLECIONÁVEL + TROFÉU + QR CODE (v13.3) ====================
  const FALAFACIL_QR_URL = 'https://falafacil-cqt.pages.dev';
  const FALAFACIL_CARD_TEMPLATE_URL = './assets/card-template.webp';
  const FALAFACIL_QR_MATRIX = ["11111110001110100001001111111", "10000010100101000101001000001", "10111010001100010011001011101", "10111010011111001010001011101", "10111010101011001011101011101", "10000010001110111101001000001", "11111110101010101010101111111", "00000000010010010111100000000", "10101010010010001100000010010", "10010000011011011100111001001", "00101011011010111100011110111", "11001100101111101111011100010", "11101011100010110100011001011", "11010100000100110100111001001", "01001111011001000000001011011", "10000001110110010110000011010", "00000111000100001100111001011", "01011001000011011110111001101", "10111010000100111110001110011", "01101001000101101111101101010", "10010010011000111111111110000", "00000000101100110001100010111", "11111110010011001101101011011", "10000010001000001101100011001", "10111010110010000100111110010", "10111010011010001101000110100", "10111010101001000001000111001", "10000010010000111101111110010", "11111110110110101101111110011"];

  const LEVEL_CARD_META = {
    '1': { title: 'NÍVEL 1 — Sobrevivente', scene: './assets/scene-01.webp', bias: 0.45 },
    '2': { title: 'NÍVEL 2 — Viajante', scene: './assets/scene-09.webp', bias: 0.46 },
    '3': { title: 'NÍVEL 3 — Explorador Urbano', scene: './assets/scene-17.webp', bias: 0.46 },
    '4': { title: 'NÍVEL 4 — Comunicador', scene: './assets/scene-27.webp', bias: 0.56 },
    '5': { title: 'NÍVEL 5 — Profissional', scene: './assets/scene-34.webp', bias: 0.40 },
    '6': { title: 'NÍVEL 6 — Cidadão Global', scene: './assets/scene-43.webp', bias: 0.52 },
    '7': { title: 'NÍVEL 7 — Phrasal Verbs', scene: './assets/scene-49.webp', bias: 0.36 },
    '8': { title: 'NÍVEL 8 — Fala Natural', scene: './assets/scene-54.webp', bias: 0.56 },
    '9': { title: 'NÍVEL 9 — Estrategista Global', scene: './assets/scene-38.webp', bias: 0.62 },
    '10': { title: 'NÍVEL 10 — Fluência Real', scene: './assets/scene-46.webp', bias: 0.58 },
    'progresso': { title: 'FALAFÁCIL — Meu Progresso', scene: './assets/scene-05.webp', bias: 0.54 }
  };

  function drawCardRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loadShareAssetImage(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url + '?v=13.4';
    });
  }

  function fitCardFont(ctx, text, maxW, maxFontSize, minFontSize = 16, weight = '900') {
    let size = maxFontSize;
    while (size > minFontSize) {
      ctx.font = `${weight} ${size}px system-ui, -apple-system, Segoe UI, sans-serif`;
      if (ctx.measureText(text).width <= maxW) break;
      size -= 2;
    }
    ctx.font = `${weight} ${size}px system-ui, -apple-system, Segoe UI, sans-serif`;
    return size;
  }

  function drawOutlinedText(ctx, text, x, y, fillColor, strokeColor, lineWidth) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fillColor;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawCurvedRibbonName(ctx, rawName, cx = 722, baseY = 486, archPx = 13, maxW = 192) {
    const txt = ((rawName || '').trim() || 'ALUNO').toUpperCase();
    ctx.save();
    fitCardFont(ctx, txt, maxW, 34, 16, '900');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const chars = Array.from(txt);
    const widths = chars.map((ch) => Math.max(8, ctx.measureText(ch).width + 1));
    const totalW = widths.reduce((a, b) => a + b, 0);
    let curX = cx - totalW / 2;

    chars.forEach((ch, idx) => {
      const cw = widths[idx];
      const charCx = curX + cw / 2;
      const t = (charCx - cx) / 105;
      const charY = baseY + archPx * (t * t);
      const angleRad = (t * 10.5 * Math.PI) / 180;

      ctx.save();
      ctx.translate(charCx, charY);
      ctx.rotate(angleRad);
      drawOutlinedText(ctx, ch, 0, 0, '#ffffff', '#0b0e14', 6);
      ctx.restore();

      curX += cw;
    });
    ctx.restore();
  }

  function parseStat1Percent(stat1Value, fallbackPct) {
    if (typeof fallbackPct === 'number' && Number.isFinite(fallbackPct)) {
      return Math.max(0.08, Math.min(1, fallbackPct));
    }
    const str = String(stat1Value || '');
    const pctMatch = str.match(/(\d+(?:\.\d+)?)\s*%/);
    if (pctMatch) return Math.max(0.08, Math.min(1, Number(pctMatch[1]) / 100));
    const fracMatch = str.match(/(\d+)\s*\/\s*(\d+)/);
    if (fracMatch && Number(fracMatch[2]) > 0) {
      return Math.max(0.08, Math.min(1, Number(fracMatch[1]) / Number(fracMatch[2])));
    }
    return 0.85;
  }

  function buildShareCardCanvas(opts, templateImg, sceneImg) {
    const W = 928;
    const H = 1152;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const ink = '#0b0e14';

    ctx.clearRect(0, 0, W, H);

    const key = String(opts.levelNum || 'progresso');
    const meta = LEVEL_CARD_META[key] || LEVEL_CARD_META.progresso;
    const headerTitle = opts.cardTitle || meta.title;
    const starText = typeof opts.levelNum === 'number' ? String(opts.levelNum) : '★';
    const studentName = (opts.userName || '').trim() || 'Aluno';

    // 1. Base dourada estilo carta colecionável + troféu clássico (template limpo com cantos transparentes)
    if (templateImg && templateImg.width && templateImg.height) {
      ctx.drawImage(templateImg, 0, 0, W, H);
    } else {
      // Fallback caso o template ainda não esteja em cache
      drawCardRoundedRect(ctx, 3, 3, W - 6, H - 6, 26);
      ctx.fillStyle = '#f6c636';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = ink;
      ctx.stroke();

      drawCardRoundedRect(ctx, 22, 22, W - 44, H - 44, 18);
      ctx.fillStyle = '#28323b';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#2570d0';
      ctx.fillRect(24, 664, W - 48, 86);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 44px system-ui, -apple-system, Segoe UI, sans-serif';
      drawOutlinedText(ctx, 'PROGRESSO GERAL', W / 2, 707, '#ffffff', ink, 7);

      drawCardRoundedRect(ctx, 604, 780, 258, 265, 18);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = ink;
      ctx.stroke();
    }

    // 2. Título no cabeçalho superior (ex.: "NÍVEL 3 — Explorador Urbano")
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fitCardFont(ctx, headerTitle, 730, 46, 24, '900');
    drawOutlinedText(ctx, headerTitle, 464, 126, '#ffffff', ink, 8);

    // 3. Cena em quadrinhos do nível no quadro dourado à esquerda (x: 89, y: 230, w: 454, h: 388)
    const sx = 89;
    const sy = 230;
    const sw = 454;
    const sh = 388;
    ctx.save();
    drawCardRoundedRect(ctx, sx, sy, sw, sh, 16);
    ctx.clip();
    if (sceneImg && sceneImg.width && sceneImg.height) {
      const scaleS = Math.max(sw / sceneImg.width, sh / sceneImg.height);
      const drawW = sceneImg.width * scaleS;
      const drawH = sceneImg.height * scaleS;
      const dx = sx + (sw - drawW) / 2;
      const bias = typeof meta.bias === 'number' ? meta.bias : 0.5;
      const dy = sy - Math.max(0, (drawH - sh) * bias);
      ctx.drawImage(sceneImg, dx, dy, drawW, drawH);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx, sy, sw, sh);
      ctx.font = '120px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillText(opts.medalIcon || '🏆', sx + sw / 2, sy + sh / 2);
    }
    ctx.restore();

    drawCardRoundedRect(ctx, sx, sy, sw, sh, 16);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.stroke();

    // 4. Número do nível (ou ★) centralizado na estrela do troféu
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${starText.length === 1 ? 42 : 34}px system-ui, -apple-system, Segoe UI, sans-serif`;
    drawOutlinedText(ctx, starText, 720, 334, '#0b0e14', '#fef08a', 5);

    // 5. Nome do aluno curvado na faixa vermelha do troféu
    drawCurvedRibbonName(ctx, studentName, 722, 486, 13, 192);

    // 6. 3 Barras de estatísticas empilhadas à esquerda (abaixo de "PROGRESSO GERAL")
    const bx = 76;
    const bw = 500;
    const bh = 76;
    const bgap = 18;
    const by0 = 782;

    const s1Pct = parseStat1Percent(opts.stat1Value, opts.stat1Pct);
    const streakDays = Number(opts.streak) || 0;
    const totalStars = Number(opts.totalStars) || 0;
    const maxStars = (window.TOTAL_SCENARIOS || 65) * 5;

    const bars = [
      { label: `${opts.stat1Label || 'PRECISÃO'}: ${opts.stat1Value || '100%'}`, pct: s1Pct, fill: '#27c462' },
      { label: `OFENSIVA: ${streakDays} dias`, pct: Math.min(1, Math.max(0.28, streakDays / 30)), fill: '#ec6226' },
      { label: `ESTRELAS: ${totalStars}`, pct: Math.min(1, Math.max(0.28, totalStars / maxStars)), fill: '#a855d4' }
    ];

    bars.forEach((bar, idx) => {
      const y = by0 + idx * (bh + bgap);

      // Sombra sutil
      drawCardRoundedRect(ctx, bx + 4, y + 4, bw, bh, 22);
      ctx.fillStyle = 'rgba(11, 14, 20, 0.58)';
      ctx.fill();

      // Trilha escura + preenchimento proporcional recortado na pílula
      ctx.save();
      drawCardRoundedRect(ctx, bx, y, bw, bh, 22);
      ctx.clip();
      ctx.fillStyle = '#303c4a';
      ctx.fillRect(bx, y, bw, bh);

      const fillW = Math.max(44, Math.round(bw * bar.pct));
      ctx.fillStyle = bar.fill;
      ctx.fillRect(bx, y, fillW, bh);

      // Brilho suave no topo da barra colorida
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(bx, y, fillW, 12);
      ctx.restore();

      // Contorno preto nítido
      drawCardRoundedRect(ctx, bx, y, bw, bh, 22);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.stroke();

      // Texto alinhado à esquerda com contorno escuro
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      fitCardFont(ctx, bar.label, bw - 44, 34, 20, '900');
      drawOutlinedText(ctx, bar.label, bx + 22, y + bh / 2 + 1, '#ffffff', ink, 6);
    });

    // 7. QR Code real e escaneável (https://falafacil-cqt.pages.dev) no quadro branco inferior direito
    const N = FALAFACIL_QR_MATRIX.length;
    const modPx = 7;
    const qpx = N * modPx;
    const ox = 604 + Math.floor((258 - qpx) / 2);
    const oy = 780 + Math.floor((265 - qpx) / 2);

    ctx.fillStyle = ink;
    for (let r = 0; r < N; r++) {
      const row = FALAFACIL_QR_MATRIX[r];
      for (let c = 0; c < N; c++) {
        if (row[c] === '1') {
          ctx.fillRect(ox + c * modPx, oy + r * modPx, modPx, modPx);
        }
      }
    }

    return canvas;
  }

  async function openAchievementShareCard(opts) {
    const modal = document.getElementById('share-modal');
    const imgEl = document.getElementById('share-card-preview');
    const statusEl = document.getElementById('share-card-status');
    const btnShare = document.getElementById('btn-share-native');
    const btnDownload = document.getElementById('btn-share-download');
    const btnClose = document.getElementById('btn-close-share');
    if (!modal || !imgEl) return;

    const sceneKey = String(opts.levelNum || 'progresso');
    const meta = LEVEL_CARD_META[sceneKey] || LEVEL_CARD_META.progresso;
    const sceneUrl = opts.sceneUrl || meta.scene;

    const [templateImg, sceneImg] = await Promise.all([
      loadShareAssetImage(FALAFACIL_CARD_TEMPLATE_URL),
      loadShareAssetImage(sceneUrl)
    ]);

    const canvas = buildShareCardCanvas(opts, templateImg, sceneImg);
    const dataUrl = canvas.toDataURL('image/png');
    imgEl.src = dataUrl;
    if (statusEl) statusEl.textContent = '';
    modal.classList.remove('hidden');

    const fileName = `falafacil-conquista-${opts.levelNum || 'progresso'}.png`;

    btnDownload.onclick = () => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (statusEl) {
        statusEl.style.color = '#86efac';
        statusEl.textContent = '✅ Imagem PNG salva no aparelho!';
      }
    };

    btnShare.onclick = async () => {
      const shareText = opts.shareText || `🏆 Conquista no FalaFácil! ⭐ ${opts.totalStars || 0} estrelas • 🔥 ${opts.streak || 0} dias seguidos! Pratique em ${FALAFACIL_QR_URL}`;
      try {
        const blob = await new Promise((resolve) => {
          if (canvas.toBlob) canvas.toBlob(resolve, 'image/png');
          else resolve(null);
        });
        if (blob && typeof File === 'function') {
          const file = new File([blob], fileName, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ title: 'Conquista no FalaFácil', text: shareText, files: [file] });
            if (statusEl) {
              statusEl.style.color = '#86efac';
              statusEl.textContent = '✅ Cartão compartilhado!';
            }
            return;
          }
        }
        if (navigator.share) {
          await navigator.share({ title: 'Conquista no FalaFácil', text: shareText });
          if (statusEl) {
            statusEl.style.color = '#86efac';
            statusEl.textContent = '✅ Compartilhado! Toque em Baixar PNG se quiser enviar a imagem.';
          }
          return;
        }
        btnDownload.click();
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        btnDownload.click();
      }
    };

    btnClose.onclick = () => modal.classList.add('hidden');
  }

  function openProgressOrLatestMedalCard() {
    let bestLvl = null;
    let bestScore = 0;
    for (let lvl = window.TOTAL_LEVELS; lvl >= 1; lvl--) {
      const sc = (state.completedCheckpoints && state.completedCheckpoints[lvl]) || 0;
      if (sc >= 75) {
        bestLvl = lvl;
        bestScore = sc;
        break;
      }
    }
    const userName = window.AppCloud ? window.AppCloud.getUserName(state) : state.userName;
    const totalStars = window.AppStorage.getTotalStars(state);
    if (bestLvl) {
      const m = window.MEDALS_META[bestLvl];
      openAchievementShareCard({
        medalIcon: m.icon,
        stat1Label: 'PRECISÃO',
        stat1Value: `${bestScore}%`,
        stat1Pct: bestScore / 100,
        levelNum: bestLvl,
        streak: state.streak,
        totalStars,
        userName,
        shareText: `🏆 Conquistei o Troféu Nível ${bestLvl} (${m.name}) com ${bestScore}% de acerto no FalaFácil! 🔥 ${FALAFACIL_QR_URL}`
      });
    } else {
      const completed = Object.values(state.completedLessons || {}).filter((v) => v >= 5).length;
      openAchievementShareCard({
        medalIcon: '🏆',
        stat1Label: 'CENÁRIOS',
        stat1Value: `${completed}/${window.TOTAL_SCENARIOS}`,
        stat1Pct: completed / window.TOTAL_SCENARIOS,
        levelNum: 'progresso',
        streak: state.streak,
        totalStars,
        userName,
        shareText: `🚀 Já conquistei ⭐ ${totalStars} estrelas e 🔥 ${state.streak} dias seguidos estudando inglês no FalaFácil! ${FALAFACIL_QR_URL}`
      });
    }
  }

  // ==================== NOTIFICAÇÕES DIÁRIAS EMBUTIDAS ====================
  function notifUrlBase64ToUint8(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
  }

  async function fireDeviceNotification(title, body) {
    if (!('Notification' in window)) return { ok: false, reason: 'Este navegador não suporta notificações.' };
    if (Notification.permission !== 'granted') return { ok: false, reason: 'Permissão de notificação ainda não autorizada.' };

    const opts = {
      body,
      icon: './assets/icon-192.png',
      badge: './assets/icon-192.png',
      vibrate: [140, 60, 140],
      tag: 'falafacil-daily-reminder',
      renotify: true,
      data: { url: '/' }
    };

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, opts);
          return { ok: true };
        }
      }
    } catch {}

    try {
      new Notification(title, opts);
      return { ok: true };
    } catch {
      return { ok: false, reason: 'Ative as notificações do FalaFácil nas configurações do Android.' };
    }
  }

  async function requestAndSyncNotifications(silentIfDenied = false) {
    if (!('Notification' in window)) return { ok: false, perm: 'unsupported' };
    let perm = Notification.permission;
    if (perm === 'default') {
      try {
        perm = await Notification.requestPermission();
      } catch {
        perm = 'denied';
      }
    }
    if (perm !== 'granted') {
      if (!silentIfDenied) showToast('⚠️ Permissão de notificação bloqueada nas configurações do Android.');
      return { ok: false, perm };
    }

    // Salva preferências no Supabase se logado
    if (window.AppCloud && window.AppCloud.isConfigured() && window.AppCloud.getUser()) {
      let subJson = null;
      const vapid = (window.SUPABASE_CONFIG && window.SUPABASE_CONFIG.vapidPublicKey || '').trim();
      if (state.notifEnabled !== false && vapid && 'serviceWorker' in navigator && 'PushManager' in window) {
        try {
          const reg = await navigator.serviceWorker.ready;
          let sub = await reg.pushManager.getSubscription();
          if (!sub) {
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: notifUrlBase64ToUint8(vapid)
            });
          }
          subJson = sub.toJSON ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
        } catch {}
      }
      await window.AppCloud.savePushPreferences({
        enabled: state.notifEnabled !== false,
        times: Array.isArray(state.notifTimes) ? state.notifTimes : ['08:00', '20:00'],
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Maputo',
        subscription_json: subJson
      });
    }
    return { ok: true, perm };
  }

  function renderHomeNotifPrompt() {
    const btn = document.getElementById('btn-home-notif-auth');
    if (!btn) return;
    const supported = 'Notification' in window;
    if (state.notifEnabled !== false && supported && Notification.permission === 'default') {
      const times = (state.notifTimes || ['08:00', '20:00']).filter(Boolean).join(' e ');
      btn.textContent = `🔔 Toque para autorizar lembretes diários (${times})`;
      btn.classList.remove('hidden');
    } else {
      btn.classList.add('hidden');
    }
  }

  function checkDueDailyReminder() {
    if (state.notifEnabled === false) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const today = window.AppStorage.getTodayISO();
    if (state.lastStudyDate === today && state.todayMinutes > 0) return;

    const times = Array.isArray(state.notifTimes) ? state.notifTimes.filter(Boolean) : ['08:00', '20:00'];
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    for (const t of times) {
      const parts = String(t).split(':');
      if (parts.length !== 2) continue;
      const targetMins = Number(parts[0]) * 60 + Number(parts[1]);
      const slotKey = `${today}_${t}`;
      if (nowMins >= targetMins && nowMins <= targetMins + 90 && state.notifLastLocalShownKey !== slotKey) {
        state.notifLastLocalShownKey = slotKey;
        window.AppStorage.save(state, true);
        const name = state.userName ? `${state.userName}, ` : '';
        const msg = state.streak > 0
          ? `${name}faltam poucos minutos para proteger sua ofensiva de 🔥 ${state.streak} dias!`
          : `${name}reserve 5 minutos hoje para conquistar mais estrelas no FalaFácil!`;
        fireDeviceNotification('⏰ Hora do seu inglês no FalaFácil!', msg);
        break;
      }
    }
  }

  function notifyStreakBonusIfAny() {
    if (state._lastStreakReward && state._lastStreakReward.stars > 0) {
      const rw = state._lastStreakReward;
      state._lastStreakReward = null;
      setTimeout(() => {
        showToast(`🔥 ${rw.days} dias seguidos! Você ganhou +${rw.stars} ⭐ bônus!`);
      }, 650);
    }
  }

  function getDueReviewScenarios() {
    if (state.spacedReviewEnabled === false) return [];
    return loadedScenarios.filter(
      (s) => (state.completedLessons[s.id] || 0) >= 5 && window.AppStorage.isScenarioDueForReview(state, s.id)
    );
  }

  function renderDueReviewsBanner() {
    const btn = document.getElementById('btn-due-reviews');
    if (!btn) return;
    const due = getDueReviewScenarios();
    if (!due.length) {
      btn.classList.add('hidden');
      return;
    }
    btn.classList.remove('hidden');
    btn.textContent = due.length === 1
      ? `🧠 1 revisão pronta hoje: ${due[0].title} • 1 min`
      : `🧠 ${due.length} revisões prontas hoje • 1 min`;
  }


  function rebuildLoadedData() {
    loadedScenarios = [];
    for (let lvl = 1; lvl <= window.TOTAL_LEVELS; lvl++) {
      const data = window.AppStorage.getLevelData(lvl);
      if (Array.isArray(data)) loadedScenarios.push(...data);
    }
    allPhrases = [];
    loadedScenarios.forEach((s) => {
      s.phrases.forEach((p) => {
        allPhrases.push({ ...p, scenarioId: s.id, level: s.level, category: s.category });
      });
    });
  }

  async function downloadLevel(levelNum, silent = false, force = false) {
    if (!force && window.AppStorage.isLevelDownloaded(levelNum)) {
      rebuildLoadedData();
      return true;
    }
    try {
      const resp = await fetch(`/data/level-${levelNum}.json?v=13.4`, { cache: 'no-store' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      window.AppStorage.saveLevelData(levelNum, data);
      rebuildLoadedData();
      if (!silent) showToast(`✅ Nível ${levelNum} baixado para uso offline!`);
      renderTopBar();
      renderTrail();
      renderPhrasebook();
      if (allPhrases.length && !quickListenAnswer) {
        renderShadowCard();
        loadQuickListening();
        loadQuickWriting();
      }
      return true;
    } catch (err) {
      if (!silent) showToast(`⚠️ Sem conexão para baixar o Nível ${levelNum}.`);
      return false;
    }
  }

  async function init() {
    rebuildLoadedData();

    const shieldRes = window.AppStorage.checkStreakShield(state);
    if (shieldRes && shieldRes.saved) {
      setTimeout(() => {
        showToast(`🛡️ Seu Escudo de Ofensiva salvou sua sequência de 🔥 ${state.streak} dias!`);
      }, 800);
    }

    bindNavigation();
    bindModuleTabs();
    bindHomeAuthBubble();
    bindRankingModal();
    bindPractice();
    bindPhrasebook();
    bindSettings();
    bindLessonModal();
    bindGuidesAndSceneModals();
    updateGuidesNavBadge();

    // Baixa automaticamente apenas o Nível 1 na primeira vez
    if (!window.AppStorage.isLevelDownloaded(1)) {
      await downloadLevel(1, true, true);
      window.AppStorage.setDataVersion();
    } else if (navigator.onLine && window.AppStorage.needsDataRefresh()) {
      // Atualiza silenciosamente os níveis já baixados quando há nova versão (sem perder o progresso)
      let allOk = true;
      for (let lvl = 1; lvl <= window.TOTAL_LEVELS; lvl++) {
        if (window.AppStorage.isLevelDownloaded(lvl)) {
          const ok = await downloadLevel(lvl, true, true);
          if (!ok) allOk = false;
        }
      }
      if (allOk) window.AppStorage.setDataVersion();
    }

    renderTopBar();
    renderTrail();
    if (allPhrases.length) {
      renderShadowCard();
      loadQuickListening();
      loadQuickWriting();
    }
    renderErrorsList();
    renderPhrasebook();
    renderSettings();

    checkDueDailyReminder();
    setInterval(checkDueDailyReminder, 60000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkDueDailyReminder();
        renderHomeNotifPrompt();
      }
    });

    // Sincroniza silenciosamente com o Supabase se já houver login ativo
    if (window.AppCloud && window.AppCloud.isConfigured() && window.AppCloud.getUser() && navigator.onLine) {
      window.AppCloud.syncNow(state)
        .then((merged) => {
          state = merged;
          const resolvedName = window.AppCloud.getUserName(state);
          if (resolvedName && !state.userName) state.userName = resolvedName;
          window.AppStorage.save(state, true);
          renderTopBar();
          renderTrail();
          renderSettings();
        })
        .catch(() => {});
    }
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function isMicMuted() {
    return state.micMutedUntil && Date.now() < state.micMutedUntil;
  }

  function isLevelUnlocked(levelNum) {
    if (isAdminUser() || state.unlockAll || levelNum <= 1) return true;
    // Para desbloquear o nível N, precisa ter concluído o Checkpoint do nível N-1
    return Boolean(state.completedCheckpoints && state.completedCheckpoints[levelNum - 1]);
  }

  function getLevelOfScenario(scenarioId) {
    if (window.LEVEL_RANGES) {
      for (let lvl = 1; lvl <= window.TOTAL_LEVELS; lvl++) {
        const r = window.LEVEL_RANGES[String(lvl)];
        if (r && scenarioId >= r.firstId && scenarioId <= r.lastId) return lvl;
      }
    }
    return 1;
  }

  function isScenarioUnlocked(scenarioId) {
    if (isAdminUser() || state.unlockAll || scenarioId <= 1) return true;
    const lvl = getLevelOfScenario(scenarioId);
    if (!isLevelUnlocked(lvl)) return false;
    const range = window.LEVEL_RANGES[String(lvl)];
    if (range && scenarioId === range.firstId) return true;
    return (state.completedLessons[scenarioId - 1] || 0) >= 5;
  }

  function isCheckpointUnlocked(levelNum) {
    if (state.unlockAll) return true;
    const range = window.LEVEL_RANGES[String(levelNum)];
    if (!range) return false;
    return (state.completedLessons[range.lastId] || 0) >= 5;
  }

  function getPronunciationHints(enText) {
    if (!window.PRONUNCIATION_GUIDE || !enText) return '';
    const lower = enText.toLowerCase();
    const matches = [];
    window.PRONUNCIATION_GUIDE.forEach((g) => {
      const re = new RegExp('\\b' + g.word + '\\b', 'i');
      if (re.test(lower)) {
        matches.push(`<strong>${g.word}</strong> → <em>${g.read}</em> (${g.note})`);
      }
    });
    if (!matches.length) return '';
    return `<div class="pron-pill-box">🗣️ Como se lê: ${matches.join(' • ')}</div>`;
  }

  function showToast(msg) {
    const existing = document.querySelector('.lock-toast');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.className = 'lock-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function normalizeText(str) {
    return (str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[—–]/g, ' ')
      .replace(/[.,!?;:'"’`-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function makeHint(en) {
    return en
      .split(' ')
      .map((w) => (w.length <= 2 ? w : w[0] + '_'.repeat(Math.min(w.length - 1, 5))))
      .join(' ');
  }

  function getDistractor(item) {
    if (item.distractor && item.distractor.trim()) return item.distractor;
    const candidates = allPhrases.filter((p) => p.pt !== item.pt);
    if (!candidates.length) return 'Outra opção';
    return candidates[Math.floor(Math.random() * candidates.length)].pt;
  }

  function getKeywordDistractor(kwItem, pool) {
    const others = pool.filter((k) => k.pt !== kwItem.pt);
    if (others.length) return others[Math.floor(Math.random() * others.length)].pt;
    return 'Outro significado';
  }

  function detectFalseFriend(enText) {
    if (!window.FALSE_FRIENDS) return null;
    const lower = (enText || '').toLowerCase();
    for (const ff of window.FALSE_FRIENDS) {
      const re = new RegExp('\\b' + ff.word + '\\b', 'i');
      if (re.test(lower)) return ff.warn;
    }
    return null;
  }

  function splitIntoChunks(sentence) {
    const words = sentence.trim().split(/\s+/);
    if (words.length <= 5) return words;
    const targetBlocks = words.length <= 8 ? 4 : 5;
    const chunks = [];
    const baseSize = Math.floor(words.length / targetBlocks);
    let rem = words.length % targetBlocks;
    let idx = 0;
    for (let i = 0; i < targetBlocks; i++) {
      const size = baseSize + (rem > 0 ? 1 : 0);
      rem--;
      chunks.push(words.slice(idx, idx + size).join(' '));
      idx += size;
    }
    return chunks;
  }

  function createFinalPracticeQueue(scenario) {
    const methods = isMicMuted()
      ? ['writing', 'blocks', 'listening']
      : ['shadowing', 'writing', 'blocks', 'listening'];
    const queue = [];
    const phrases = shuffle(scenario.phrases);

    phrases.forEach((phrase, idx) => {
      const method = methods[idx % methods.length];
      queue.push({ phrase, method, isReview: false, isRetry: false });
    });

    const matchCount = Math.max(1, Math.min(3, Math.floor(phrases.length / 4)));
    for (let m = 0; m < matchCount; m++) {
      const slice = shuffle(scenario.phrases).slice(0, Math.min(4, scenario.phrases.length));
      queue.push({ method: 'match', phrases: slice, isReview: false, isRetry: false });
    }

    if (phrases.length < 8) {
      shuffle(scenario.phrases).forEach((phrase) => {
        const prevEntry = queue.find((q) => q.phrase && q.phrase.en === phrase.en);
        const otherMethods = methods.filter((m) => !prevEntry || m !== prevEntry.method);
        const chosenMethod = otherMethods[Math.floor(Math.random() * otherMethods.length)];
        queue.push({ phrase, method: chosenMethod, isReview: false, isRetry: false });
      });
    }

    const completedIds = Object.keys(state.completedLessons)
      .map(Number)
      .filter((id) => id !== scenario.id);

    const prevScenarios = loadedScenarios.filter(
      (s) => s.id !== scenario.id && (completedIds.includes(s.id) || s.id < scenario.id)
    );

    if (prevScenarios.length > 0) {
      const reviewPool = [];
      prevScenarios.forEach((ps) => {
        ps.phrases.forEach((p) => reviewPool.push({ phrase: p, fromTitle: ps.title }));
      });
      shuffle(reviewPool)
        .slice(0, Math.min(3, reviewPool.length))
        .forEach((rev, i) => {
          queue.push({
            phrase: rev.phrase,
            method: methods[(i + 1) % methods.length],
            isReview: true,
            isRetry: false,
            reviewFrom: rev.fromTitle
          });
        });
    }

    if (Array.isArray(scenario.quiz) && scenario.quiz.length) {
      scenario.quiz.forEach((q) => {
        queue.push({ method: 'quiz', quiz: q, isReview: false, isRetry: false });
      });
    }

    return shuffle(queue);
  }

  /* ==================== TOP BAR & NAV ==================== */
  function renderTopBar() {
    const completedCount = Object.values(state.completedLessons).filter((v) => v >= 5).length;
    const pct = Math.round((completedCount / window.TOTAL_SCENARIOS) * 100);
    document.getElementById('mastery-pct').textContent = pct + '%';
    document.getElementById('streak-count').textContent = state.streak;
    const heroStreakEl = document.getElementById('hero-streak');
    if (heroStreakEl) heroStreakEl.textContent = state.streak;

    const shieldMini = document.getElementById('shield-mini');
    if (shieldMini) {
      if (state.shieldEnabled === false) {
        shieldMini.classList.add('hidden');
      } else {
        shieldMini.classList.remove('hidden');
        const shields = Number(state.streakShields) || 0;
        shieldMini.textContent = `🛡️${shields}`;
        shieldMini.classList.toggle('empty', shields <= 0);
      }
    }

    const goal = Number(state.dailyGoal) || 15;
    const mins = Math.min(state.todayMinutes, goal);
    document.getElementById('goal-label').textContent = `${state.todayMinutes} / ${goal} min`;
    document.getElementById('goal-fill').style.width = `${Math.round((mins / goal) * 100)}%`;
  }

  function stopAllAudioModes() {
    window.AppSpeech.stop();
    playlistRunning = false;
    handsFreeRunning = false;
    clearTimeout(handsFreeTimer);
    const playBtn = document.getElementById('btn-playlist');
    const hfBtn = document.getElementById('btn-handsfree');
    const hfBanner = document.getElementById('handsfree-banner');
    if (playBtn) playBtn.textContent = '▶ EN';
    if (hfBtn) hfBtn.textContent = '🎧 Mãos Livres';
    if (hfBanner) hfBanner.classList.add('hidden');
  }

  function bindNavigation() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAllAudioModes();
        closeHomeRankingBubble();
        const view = btn.dataset.view;
        document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
        document.getElementById('view-' + view).classList.add('active');
        if (view === 'practice') renderErrorsList();
        if (view === 'phrasebook') renderPhrasebook();
        if (view === 'guides') renderGuides();
        if (view === 'settings') renderSettings();
      });
    });
  }

  /* ==================== TAB 1: MÓDULOS, NÍVEIS E TRILHA ==================== */
  function bindModuleTabs() {
    const qwBtn = document.getElementById('btn-quick-workout');
    if (qwBtn) {
      qwBtn.addEventListener('click', startQuickWorkout);
    }
    const dueBtn = document.getElementById('btn-due-reviews');
    if (dueBtn) {
      dueBtn.addEventListener('click', () => {
        const due = getDueReviewScenarios();
        if (due.length) startSpacedReview(due[0]);
      });
    }
    const homeNotifBtn = document.getElementById('btn-home-notif-auth');
    if (homeNotifBtn) {
      homeNotifBtn.addEventListener('click', async () => {
        const res = await requestAndSyncNotifications(false);
        renderHomeNotifPrompt();
        if (res.ok) {
          sfxCoin();
          await fireDeviceNotification('🔔 Lembretes ativados no FalaFácil!', 'Você receberá avisos nos horários configurados.');
          showToast('✅ Notificações diárias autorizadas!');
        }
      });
    }
    const rankBtn = document.getElementById('btn-open-ranking');
    if (rankBtn) {
      rankBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleHomeRankingBubble();
      });
    }
    const homeRankClose = document.getElementById('btn-home-ranking-close');
    if (homeRankClose) {
      homeRankClose.addEventListener('click', closeHomeRankingBubble);
    }
    const homeRankRefresh = document.getElementById('btn-home-ranking-refresh');
    if (homeRankRefresh) {
      homeRankRefresh.addEventListener('click', () => loadHomeRankingBubble());
    }
    const homeRankFull = document.getElementById('btn-home-ranking-full');
    if (homeRankFull) {
      homeRankFull.addEventListener('click', () => {
        closeHomeRankingBubble();
        openRankingModal();
      });
    }
    document.addEventListener('click', (e) => {
      const bubble = document.getElementById('home-ranking-bubble');
      const btn = document.getElementById('btn-open-ranking');
      if (!bubble || bubble.classList.contains('hidden')) return;
      if (!bubble.contains(e.target) && (!btn || !btn.contains(e.target))) {
        closeHomeRankingBubble();
      }
    });
    const streakInfoBtn = document.getElementById('btn-streak-info');
    if (streakInfoBtn) {
      streakInfoBtn.addEventListener('click', () => {
        const shields = state.shieldEnabled === false ? 'Desativado' : `${Number(state.streakShields) || 0} ativo`;
        const nextM = window.AppStorage.getNextStreakMilestone(state.streak);
        const left = Math.max(1, nextM.days - (Number(state.streak) || 0));
        showToast(`🔥 ${state.streak}d • 🛡️ Escudo: ${shields} • Faltam ${left}d para +${nextM.stars}⭐`);
      });
    }
    document.querySelectorAll('.module-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const modId = pill.dataset.module;
        const mod = window.MODULES_META.find((m) => m.id === modId);
        if (!mod) return;
        currentModule = modId;
        if (!mod.levels.includes(currentLevel)) {
          currentLevel = mod.levels[0];
        }
        document.querySelectorAll('.module-pill').forEach((p) => p.classList.toggle('active', p.dataset.module === currentModule));
        renderTrail();
      });
    });
  }

  function renderHomeAuthAndGreeting() {
    const bubble = document.getElementById('home-auth-bubble');
    const greeting = document.getElementById('home-greeting');
    const isConfigured = window.AppCloud && window.AppCloud.isConfigured();
    const user = isConfigured ? window.AppCloud.getUser() : null;

    if (bubble) {
      if (isConfigured && !user && !authBubbleDismissed) {
        bubble.classList.remove('hidden');
      } else {
        bubble.classList.add('hidden');
      }
    }

    if (greeting) {
      const displayName = window.AppCloud ? window.AppCloud.getUserName(state) : (state.userName || '');
      if (displayName) {
        greeting.classList.remove('hidden');
        greeting.innerHTML = `
          <span>👋 Olá, ${displayName}!</span>
          ${user ? '<span class="home-greeting-cloud">☁️ Salvo na nuvem</span>' : ''}
        `;
      } else if (user) {
        greeting.classList.remove('hidden');
        greeting.innerHTML = `
          <span>👋 Olá!</span>
          <span class="home-greeting-cloud">☁️ Salvo na nuvem</span>
        `;
      } else {
        greeting.classList.add('hidden');
      }
    }
  }

  function bindHomeAuthBubble() {
    const tabs = document.querySelectorAll('.home-auth-tab');
    const nameInput = document.getElementById('home-auth-name');
    const emailInput = document.getElementById('home-auth-email');
    const passInput = document.getElementById('home-auth-password');
    const submitBtn = document.getElementById('btn-home-auth-submit');
    const skipBtn = document.getElementById('btn-home-auth-skip');
    const msgEl = document.getElementById('home-auth-msg');

    function updateModeUI() {
      tabs.forEach((t) => t.classList.toggle('active', t.dataset.authMode === homeAuthMode));
      if (nameInput) nameInput.classList.toggle('hidden', homeAuthMode !== 'signup');
      if (passInput) {
        passInput.placeholder = homeAuthMode === 'signup'
          ? 'Crie uma senha (mín. 6 caracteres)...'
          : 'Sua senha...';
      }
      if (submitBtn) {
        submitBtn.textContent = homeAuthMode === 'signup'
          ? 'Criar conta e salvar'
          : 'Entrar na minha conta';
      }
      if (msgEl) msgEl.textContent = '';
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        homeAuthMode = tab.dataset.authMode;
        updateModeUI();
      });
    });

    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        authBubbleDismissed = true;
        renderHomeAuthAndGreeting();
      });
    }

    async function submitHomeAuth() {
      const name = nameInput ? (nameInput.value || '').trim() : '';
      const email = emailInput ? (emailInput.value || '').trim() : '';
      const pass = passInput ? (passInput.value || '') : '';

      if (homeAuthMode === 'signup' && !name) {
        msgEl.style.color = '#fca5a5';
        msgEl.textContent = 'Digite seu nome para aparecer no aplicativo.';
        return;
      }
      if (!email || pass.length < 6) {
        msgEl.style.color = '#fca5a5';
        msgEl.textContent = 'Informe um e-mail válido e senha de pelo menos 6 caracteres.';
        return;
      }

      submitBtn.disabled = true;
      msgEl.style.color = '#fde68a';
      msgEl.textContent = homeAuthMode === 'signup' ? 'Criando sua conta...' : 'Entrando...';

      try {
        if (homeAuthMode === 'signup') {
          await window.AppCloud.signUp(email, pass, name);
          state.userName = name;
        } else {
          await window.AppCloud.signIn(email, pass);
        }

        if (passInput) passInput.value = '';
        msgEl.textContent = 'Sincronizando seu progresso...';
        state = await window.AppCloud.syncNow(state);
        const resolvedName = window.AppCloud.getUserName(state);
        if (resolvedName) state.userName = resolvedName;
        window.AppStorage.save(state, true);

        sfxShower();
        showToast(state.userName ? `🎉 Bem-vindo(a), ${state.userName}!` : '✅ Conta conectada na nuvem!');
        renderTopBar();
        renderTrail();
        renderSettings();
      } catch (err) {
        msgEl.style.color = '#fca5a5';
        msgEl.textContent = '❌ ' + (err.message || 'Erro ao conectar.');
      } finally {
        submitBtn.disabled = false;
      }
    }

    if (submitBtn) submitBtn.addEventListener('click', submitHomeAuth);
    if (passInput) {
      passInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submitHomeAuth();
      });
    }
    updateModeUI();
  }

  function renderLevelTabs() {
    const mod = window.MODULES_META.find((m) => m.id === currentModule) || window.MODULES_META[0];
    const container = document.getElementById('level-tabs');
    container.innerHTML = '';

    mod.levels.forEach((lvl) => {
      const unlocked = isLevelUnlocked(lvl);
      const btn = document.createElement('button');
      btn.className = 'level-pill' + (lvl === currentLevel ? ' active' : '') + (!unlocked ? ' locked' : '');
      btn.textContent = unlocked ? `Nível ${lvl}` : `🔒 Nível ${lvl}`;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          showToast(`Conclua o 🏆 Checkpoint do Nível ${lvl - 1} para liberar o Nível ${lvl}!`);
          return;
        }
        currentLevel = lvl;
        renderTrail();
      });
      container.appendChild(btn);
    });
  }

  function renderTrail() {
    renderHomeAuthAndGreeting();
    renderDueReviewsBanner();
    renderHomeNotifPrompt();
    renderLevelTabs();
    document.getElementById('level-subtitle').textContent = window.LEVELS_META[currentLevel];
    const container = document.getElementById('trail-container');
    container.innerHTML = '';
    container.classList.remove('has-bubbles');

    const offlineBar = document.getElementById('level-offline-bar');
    const levelUnlocked = isAdminUser() || isLevelUnlocked(currentLevel);

    if (!levelUnlocked) {
      offlineBar.innerHTML = '';
      const lockCard = document.createElement('div');
      lockCard.className = 'download-level-card';
      lockCard.style.borderColor = 'var(--border)';
      lockCard.innerHTML = `
        <div style="font-size:2.6rem;margin-bottom:10px;">🔒</div>
        <h3 style="margin-bottom:6px;">Nível ${currentLevel} Bloqueado</h3>
        <p class="muted">Conclua o <strong>🏆 Checkpoint do Nível ${currentLevel - 1}</strong> (com 80%+) para desbloquear este nível.</p>
      `;
      container.appendChild(lockCard);
      return;
    }

    const isDownloaded = window.AppStorage.isLevelDownloaded(currentLevel);
    if (!isDownloaded) {
      offlineBar.innerHTML = '';
      const dlCard = document.createElement('div');
      dlCard.className = 'download-level-card';
      dlCard.innerHTML = `
        <div style="font-size:2.6rem;margin-bottom:10px;">⬇️</div>
        <h3 style="margin-bottom:6px;">Nível ${currentLevel} pronto para baixar</h3>
        <p class="muted" style="margin-bottom:16px;">Baixe apenas este nível (~25 KB) para estudar todas as lições offline.</p>
        <button class="btn-primary" id="btn-dl-current-level" style="width:100%;">⬇️ Baixar Nível ${currentLevel} Offline</button>
      `;
      dlCard.querySelector('#btn-dl-current-level').addEventListener('click', async (e) => {
        e.target.disabled = true;
        e.target.textContent = 'Baixando...';
        const ok = await downloadLevel(currentLevel, false);
        if (!ok) {
          e.target.disabled = false;
          e.target.textContent = `⬇️ Tentar baixar Nível ${currentLevel}`;
        }
      });
      container.appendChild(dlCard);
      return;
    }

    offlineBar.innerHTML = `<span class="offline-pill-ok">✅ Nível ${currentLevel} salvo offline</span>`;
    container.classList.add('has-bubbles');

    const items = loadedScenarios.filter((s) => s.level === currentLevel);
    let activeBubbleEl = null;
    let completedInLevel = 0;

    items.forEach((s, idx) => {
      const stars = Math.min(5, state.completedLessons[s.id] || 0);
      const unlocked = isScenarioUnlocked(s.id);
      const isCompleted = stars >= 5;
      const isInProgress = unlocked && stars > 0 && stars < 5;
      const isCurrent = unlocked && !isCompleted;
      if (isCompleted) completedInLevel++;

      const sideClass = idx % 2 === 0 ? 'bubble-left' : 'bubble-right';
      const stateClass = !unlocked ? 'locked' : isCompleted ? 'completed' : 'current';

      const card = document.createElement('div');
      card.className = `lesson-bubble-card ${sideClass} ${stateClass}`;

      let starsHtml = '';
      for (let i = 1; i <= 5; i++) {
        starsHtml += `<span class="${i <= stars ? '' : 'star-off'}">⭐</span>`;
      }

      let actionsHtml = '';
      if (!unlocked) {
        actionsHtml = `<button class="btn-bubble-locked">🔒 Bloqueado</button>`;
      } else if (isCompleted) {
        const isDue = window.AppStorage.isScenarioDueForReview(state, s.id);
        actionsHtml = `
          <button class="btn-bubble-repeat">Repetir</button>
          <button class="btn-bubble-practice" data-review-mode="${isDue ? '1' : '0'}" title="${isDue ? 'Fazer revisão espaçada de 1 min' : 'Ir direto para o Exercício Final'}">${isDue ? '🔄 Revisar' : '⚡ Prática'}</button>
        `;
      } else if (isInProgress) {
        const nextPhase = stars + 1;
        actionsHtml = `
          <button class="btn-bubble-start" data-resume-step="${nextPhase}">Continuar (${nextPhase}/5)</button>
          <button class="btn-bubble-restart" title="Recomeçar da Fase 1">↺</button>
        `;
      } else {
        actionsHtml = `
          <button class="btn-bubble-start" data-resume-step="1">Começar</button>
          ${state.unlockAll ? '<button class="btn-bubble-practice" style="flex:0 0 auto;padding:10px 14px;" title="Ir direto para o Exercício Final">⚡</button>' : ''}
        `;
      }

      const revEnabled = state.spacedReviewEnabled !== false;
      const reviewDue = isCompleted && revEnabled && window.AppStorage.isScenarioDueForReview(state, s.id);
      const reviewMastered = isCompleted && revEnabled && window.AppStorage.isScenarioMastered(state, s.id);
      const daysUntil = isCompleted && revEnabled && !reviewDue && !reviewMastered
        ? window.AppStorage.getDaysUntilReview(state, s.id)
        : null;
      const reviewBadgeHtml = reviewDue
        ? '<span class="review-due-badge">🔄 Revisar hoje</span>'
        : reviewMastered
          ? '<span class="review-mastered-badge">🧠 Fixado</span>'
          : (daysUntil !== null ? `<span class="review-soon-badge">🧠 Revisão em ${daysUntil}d</span>` : '');

      card.innerHTML = `
        <div class="bubble-meta">
          ${!unlocked ? '<span>🔒</span>' : ''}
          <span>Cenário ${s.id} • ${s.phrases.length} frases</span>
          ${reviewBadgeHtml}
        </div>
        <div class="bubble-title-row">
          ${unlocked ? `<span class="bubble-emoji">${s.emoji}</span>` : ''}
          <h3 class="bubble-title">${s.title}</h3>
        </div>
        ${unlocked ? `<div class="bubble-stars">${starsHtml}</div>` : ''}
        <div class="bubble-actions">${actionsHtml}</div>
      `;

      if (unlocked) {
        const startBtn = card.querySelector('.btn-bubble-start');
        if (startBtn) {
          const targetStep = Number(startBtn.dataset.resumeStep) || 1;
          startBtn.addEventListener('click', () => startLesson(s, targetStep));
        }
        const repeatBtn = card.querySelector('.btn-bubble-repeat');
        if (repeatBtn) repeatBtn.addEventListener('click', () => startLesson(s, 1));
        const restartBtn = card.querySelector('.btn-bubble-restart');
        if (restartBtn) restartBtn.addEventListener('click', () => startLesson(s, 1));
        const quickBtn = card.querySelector('.btn-bubble-practice');
        if (quickBtn) {
          quickBtn.addEventListener('click', () => {
            if (quickBtn.dataset.reviewMode === '1') startSpacedReview(s);
            else startLesson(s, 5);
          });
        }
        if (isCurrent && !activeBubbleEl) activeBubbleEl = card;
      } else {
        card.querySelector('.btn-bubble-locked').addEventListener('click', () => {
          showToast(`Conclua as 5 fases do Cenário ${s.id - 1} para desbloquear!`);
        });
      }
      container.appendChild(card);
    });

    // Rola suavemente para a lição ativa caso o aluno já tenha avançado neste nível
    if (activeBubbleEl && completedInLevel >= 2) {
      setTimeout(() => {
        activeBubbleEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    }

    // CARD DE CHECKPOINT AO FINAL DO NÍVEL
    const cpUnlocked = isCheckpointUnlocked(currentLevel);
    const cpScore = (state.completedCheckpoints && state.completedCheckpoints[currentLevel]) || 0;
    const medal = window.MEDALS_META[currentLevel];

    const cpCard = document.createElement('div');
    cpCard.className = 'checkpoint-card' + (cpScore >= 75 ? ' completed' : '') + (!cpUnlocked ? ' locked' : '');
    cpCard.innerHTML = `
      <div style="font-size:2.4rem;margin-bottom:6px;">${cpUnlocked ? medal.icon : '🔒'}</div>
      <span class="lesson-num">Desafio Final do Nível ${currentLevel}</span>
      <h3 style="margin:6px 0;">🏆 Checkpoint: ${medal.name}</h3>
      <p class="muted" style="margin-bottom:14px;">
        ${cpScore >= 75 ? `Concluído com ${cpScore}% de acerto!` : 'Acerte 75%+ no teste do nível para ganhar a medalha e liberar o próximo nível.'}
      </p>
      <button class="${cpUnlocked ? 'btn-start-circle' : 'btn-locked-circle'}" id="btn-start-cp">
        ${cpUnlocked ? (cpScore >= 75 ? 'Refazer Checkpoint' : 'Iniciar Checkpoint') : '🔒 Conclua as lições do nível'}
      </button>
    `;
    cpCard.querySelector('#btn-start-cp').addEventListener('click', () => {
      if (!cpUnlocked) {
        showToast(`Conclua todas as lições do Nível ${currentLevel} primeiro!`);
        return;
      }
      startCheckpoint(currentLevel);
    });
    container.appendChild(cpCard);
  }

  /* ==================== MOTOR DA LIÇÃO (5 ETAPAS) + CHECKPOINT ==================== */
  function updateLessonVoiceButton() {
    const btn = document.getElementById('btn-lesson-voice');
    if (btn) btn.textContent = state.voiceGender === 'male' ? '👨' : '👩';
  }

  function bindLessonModal() {
    document.getElementById('btn-close-lesson').addEventListener('click', () => {
      window.AppSpeech.stop();
      document.getElementById('lesson-modal').classList.add('hidden');
      lesson = null;
    });

    document.getElementById('btn-lesson-voice').addEventListener('click', () => {
      state.voiceGender = state.voiceGender === 'male' ? 'female' : 'male';
      window.AppStorage.save(state);
      updateLessonVoiceButton();
      const sel = document.getElementById('select-voice-gender');
      if (sel) sel.value = state.voiceGender;
      showToast(state.voiceGender === 'male' ? '👨 Voz masculina ativada' : '👩 Voz feminina ativada');
    });
  }

  function startLesson(scenario, initialStep = 1) {
    const keywordQueue = (scenario.keywords || []).map((k) => ({ ...k, isRetry: false }));
    const vocabQueue = scenario.phrases.map((p) => ({ ...p, isRetry: false }));
    const builderQueue = scenario.builder.map((b) => ({ ...b, isRetry: false }));
    const dialogueQueue = scenario.dialogue.map((d) => ({ ...d, isRetry: false }));
    const practiceQueue = createFinalPracticeQueue(scenario);

    let startStep = initialStep;
    if (startStep === 1 && !keywordQueue.length) startStep = 2;

    lesson = {
      mode: 'lesson',
      scenario,
      keywordQueue,
      vocabQueue,
      builderQueue,
      dialogueQueue,
      practiceQueue,
      step: startStep, // 1=Palavras-Chave, 2=Frases, 3=Moldes, 4=Diálogo, 5=Prática Final
      subIndex: 0,
      errors: 0,
      totalChecks: 0,
      builtChunks: [],
      chatHistory: []
    };
    updateLessonVoiceButton();
    document.getElementById('lesson-modal').classList.remove('hidden');
    renderLessonStep();
  }

  function startCheckpoint(levelNum) {
    const lvlScenarios = loadedScenarios.filter((s) => s.level === levelNum);
    const pool = [];
    lvlScenarios.forEach((s) => {
      s.phrases.forEach((p) => pool.push({ ...p, category: s.category, level: s.level }));
    });
    const selected = shuffle(pool).slice(0, Math.min(10, pool.length));
    const methods = ['listening', 'writing', 'blocks'];
    const queue = selected.map((phrase, idx) => ({
      phrase,
      method: methods[idx % methods.length],
      isReview: false,
      isRetry: false
    }));

    lesson = {
      mode: 'checkpoint',
      levelNum,
      practiceQueue: queue,
      subIndex: 0,
      errors: 0,
      totalChecks: 0,
      builtChunks: []
    };
    updateLessonVoiceButton();
    document.getElementById('lesson-modal').classList.remove('hidden');
    renderCheckpointStep();
  }


  function startQuickWorkout() {
    if (allPhrases.length < 3) {
      showToast('Baixe o Nível 1 primeiro para iniciar o Treino Rápido!');
      return;
    }
    const selected = shuffle(allPhrases).slice(0, Math.min(6, allPhrases.length));
    const methods = ['listening', 'writing', 'blocks'];
    const queue = selected.map((phrase, idx) => ({
      phrase,
      method: methods[idx % methods.length],
      isReview: false,
      isRetry: false
    }));

    lesson = {
      mode: 'quick',
      levelNum: currentLevel,
      practiceQueue: queue,
      subIndex: 0,
      errors: 0,
      totalChecks: 0,
      builtChunks: []
    };
    updateLessonVoiceButton();
    document.getElementById('lesson-modal').classList.remove('hidden');
    renderQuickWorkoutStep();
  }

  function renderQuickWorkoutStep() {
    const total = lesson.practiceQueue.length;
    const pct = Math.round((lesson.subIndex / total) * 100);
    document.getElementById('lesson-progress-fill').style.width = pct + '%';
    document.getElementById('lesson-step-label').textContent = `Treino ${lesson.subIndex + 1}/${total}`;

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = '';
    footer.innerHTML = '';
    renderPracticeTask(body, footer, 'quick');
  }

  function finishQuickWorkout() {
    const accuracy = lesson.totalChecks > 0 ? Math.round((1 - lesson.errors / lesson.totalChecks) * 100) : 100;
    state = window.AppStorage.recordStudy(state, 3);
    notifyStreakBonusIfAny();
    sfxShower();
    document.getElementById('lesson-progress-fill').style.width = '100%';
    document.getElementById('lesson-step-label').textContent = 'Concluído!';

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = `
      <div class="complete-screen">
        <div style="font-size:3.6rem;">⚡</div>
        <h2 style="margin-top:10px;">Treino Rápido Concluído!</h2>
        <p class="muted" style="margin-top:8px;">Precisão: <strong>${accuracy}%</strong> • +3 min na sua meta diária!</p>
        <p style="margin-top:10px;font-size:0.92rem;">🔥 Sua ofensiva está garantida hoje!</p>
      </div>
    `;
    footer.innerHTML = `<button class="btn-green" id="btn-qw-close">Voltar à Trilha</button>`;
    document.getElementById('btn-qw-close').addEventListener('click', () => {
      document.getElementById('lesson-modal').classList.add('hidden');
      lesson = null;
      renderTopBar();
      renderTrail();
      renderSettings();
    });
  }


  // ==================== REVISÃO ESPAÇADA (1 MIN • 5 QUESTÕES) ====================
  function startSpacedReview(scenario) {
    if (!scenario || !scenario.phrases || !scenario.phrases.length) return;
    const errorSet = new Set((state.frequentErrors || []).map((e) => e.en));
    const priority = scenario.phrases.filter((p) => errorSet.has(p.en));
    const rest = shuffle(scenario.phrases.filter((p) => !errorSet.has(p.en)));
    const selected = [...shuffle(priority), ...rest].slice(0, Math.min(5, scenario.phrases.length));
    const methods = ['listening', 'blocks', 'writing'];
    const queue = selected.map((phrase, idx) => ({
      phrase,
      method: methods[idx % methods.length],
      isReview: true,
      isRetry: false,
      reviewFrom: scenario.title
    }));

    lesson = {
      mode: 'review',
      scenario,
      levelNum: scenario.level,
      practiceQueue: queue,
      subIndex: 0,
      errors: 0,
      totalChecks: 0,
      builtChunks: []
    };
    updateLessonVoiceButton();
    document.getElementById('lesson-modal').classList.remove('hidden');
    renderSpacedReviewStep();
  }

  function renderSpacedReviewStep() {
    const total = lesson.practiceQueue.length;
    const pct = Math.round((lesson.subIndex / total) * 100);
    document.getElementById('lesson-progress-fill').style.width = pct + '%';
    document.getElementById('lesson-step-label').textContent = `Revisão ${lesson.subIndex + 1}/${total}`;

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = '';
    footer.innerHTML = '';
    renderPracticeTask(body, footer, 'review');
  }

  function finishSpacedReview() {
    const accuracy = lesson.totalChecks > 0 ? Math.round((1 - lesson.errors / lesson.totalChecks) * 100) : 100;
    const passed = accuracy >= 80;
    const scen = lesson.scenario;
    const res = window.AppStorage.updateScenarioReviewResult(state, scen.id, passed);
    if (passed) {
      window.AppStorage.addWeeklyStars(state, 1);
      sfxShower();
    }
    state = window.AppStorage.recordStudy(state, 2);
    notifyStreakBonusIfAny();

    document.getElementById('lesson-progress-fill').style.width = '100%';
    document.getElementById('lesson-step-label').textContent = passed ? 'Revisado! 🧠' : 'Reforço';

    const nextText = res.mastered
      ? '🧠 Memória de longo prazo consolidada! Cenário marcado como Fixado.'
      : passed
        ? `📅 Próxima revisão agendada para daqui a <strong>${res.nextDays} dias</strong>.`
        : `🔁 Precisão abaixo de 80% — manteremos a revisão para daqui a <strong>${res.nextDays} dias</strong> (suas 5 estrelas continuam intactas!).`;

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = `
      <div class="complete-screen">
        <div class="phase-big-star">${res.mastered ? '🧠' : passed ? '⭐' : '💪'}</div>
        <h2 style="margin-top:8px;">${passed ? 'Revisão Concluída!' : 'Continue Praticando!'}</h2>
        <p class="muted" style="margin-top:6px;">${scen.emoji} ${scen.title} • Precisão: <strong>${accuracy}%</strong></p>
        <p style="margin-top:12px;font-size:0.92rem;">${nextText}</p>
        ${passed ? '<div class="phase-saved-pill">+1 ⭐ no Ranking Semanal • +2 min na meta</div>' : ''}
      </div>
    `;
    footer.innerHTML = `<button class="btn-green" id="btn-rev-close">Voltar à Trilha</button>`;
    document.getElementById('btn-rev-close').addEventListener('click', () => {
      document.getElementById('lesson-modal').classList.add('hidden');
      lesson = null;
      renderTopBar();
      renderTrail();
      renderSettings();
    });
  }

  function renderCheckpointStep() {
    const total = lesson.practiceQueue.length;
    const pct = Math.round((lesson.subIndex / total) * 100);
    document.getElementById('lesson-progress-fill').style.width = pct + '%';
    document.getElementById('lesson-step-label').textContent = `Checkpoint ${lesson.subIndex + 1}/${total}`;

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = '';
    footer.innerHTML = '';

    renderPracticeTask(body, footer, true);
  }

  function finishCheckpoint() {
    const accuracy = lesson.totalChecks > 0 ? Math.round((1 - lesson.errors / lesson.totalChecks) * 100) : 100;
    const passed = accuracy >= 80;
    const lvl = lesson.levelNum;
    const medal = window.MEDALS_META[lvl];

    if (passed) {
      sfxJackpot();
      if (!state.completedCheckpoints) state.completedCheckpoints = {};
      state.completedCheckpoints[lvl] = Math.max(state.completedCheckpoints[lvl] || 0, accuracy);
      window.AppStorage.addWeeklyStars(state, 2);
      state = window.AppStorage.recordStudy(state, 5);
      notifyStreakBonusIfAny();
      const nextLvl = lvl + 1;
      if (nextLvl <= window.TOTAL_LEVELS && !window.AppStorage.isLevelDownloaded(nextLvl)) {
        downloadLevel(nextLvl, false);
      }
    }

    document.getElementById('lesson-progress-fill').style.width = '100%';
    document.getElementById('lesson-step-label').textContent = passed ? 'Aprovado!' : 'Tente de novo';

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = `
      <div class="complete-screen">
        <div style="font-size:3.8rem;">${passed ? medal.icon : '💪'}</div>
        <h2 style="margin-top:10px;">${passed ? `Medalha ${medal.name} Desbloqueada!` : 'Quase lá!'}</h2>
        <p class="muted" style="margin-top:8px;">Sua pontuação no Checkpoint do Nível ${lvl}: <strong>${accuracy}%</strong> (meta: 80%)</p>
        <p style="margin-top:10px;font-size:0.92rem;">
          ${passed ? (lvl < window.TOTAL_LEVELS ? `🎉 O Nível ${lvl + 1} foi desbloqueado!` : '🎉 Você concluiu todos os níveis disponíveis!') : 'Revise as frases do nível e tente o Checkpoint novamente.'}
        </p>
      </div>
    `;
    const allowShare = passed && state.shareCardEnabled !== false;
    footer.innerHTML = allowShare
      ? `<div class="complete-actions">
           <button class="btn-primary" id="btn-cp-share" style="width:100%;">📲 Compartilhar Conquista</button>
           <button class="btn-green" id="btn-cp-close">Voltar à Trilha</button>
         </div>`
      : `<button class="btn-green" id="btn-cp-close">Voltar à Trilha</button>`;

    const shareBtn = document.getElementById('btn-cp-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', () => {
        openAchievementShareCard({
          medalIcon: medal.icon,
          badgeLabel: 'CHECKPOINT DESBLOQUEADO!',
          headline: `Medalha ${medal.name}`,
          subtitle: `Nível ${lvl} — ${window.LEVELS_META[lvl] || ''}`,
          stat1Label: 'PRECISÃO',
          stat1Value: `${accuracy}%`,
          levelNum: lvl,
          streak: state.streak,
          totalStars: window.AppStorage.getTotalStars(state),
          userName: window.AppCloud ? window.AppCloud.getUserName(state) : state.userName,
          shareText: `🏆 Desbloqueei a medalha ${medal.name} (Nível ${lvl}) com ${accuracy}% de acerto no FalaFácil! 🔥`
        });
      });
    }

    document.getElementById('btn-cp-close').addEventListener('click', () => {
      document.getElementById('lesson-modal').classList.add('hidden');
      lesson = null;
      renderTopBar();
      renderTrail();
      renderSettings();
    });
  }

  function updateLessonProgress() {
    const base = (lesson.step - 1) * 20;
    let subPct = 0;
    if (lesson.step === 1) subPct = (lesson.subIndex / Math.max(1, lesson.keywordQueue.length)) * 20;
    if (lesson.step === 2) subPct = (lesson.subIndex / lesson.vocabQueue.length) * 20;
    if (lesson.step === 3) subPct = (lesson.subIndex / lesson.builderQueue.length) * 20;
    if (lesson.step === 4) subPct = (lesson.subIndex / lesson.dialogueQueue.length) * 20;
    if (lesson.step === 5) subPct = (lesson.subIndex / lesson.practiceQueue.length) * 20;

    document.getElementById('lesson-progress-fill').style.width = Math.min(100, Math.round(base + subPct)) + '%';
    document.getElementById('lesson-step-label').textContent = `Etapa ${lesson.step}/5`;
  }

  function renderLessonStep() {
    updateLessonProgress();
    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = '';
    footer.innerHTML = '';

    if (lesson.step === 1) renderStepKeywords(body, footer);
    else if (lesson.step === 2) renderStepVocab(body, footer);
    else if (lesson.step === 3) renderStepBuilder(body, footer);
    else if (lesson.step === 4) renderStepDialogue(body, footer);
    else if (lesson.step === 5) renderPracticeTask(body, footer, false);
  }

  // Salva progresso ao concluir cada fase (1 a 4), toca cascata de moedas e exibe +1 estrela
  function completePhase(completedStep) {
    const scen = lesson.scenario;
    const prevTotalStars = window.AppStorage.getTotalStars(state);
    const prevStars = state.completedLessons[scen.id] || 0;
    const newStars = Math.min(5, Math.max(prevStars, completedStep));
    const gained = Math.max(0, newStars - prevStars);
    state.completedLessons[scen.id] = newStars;
    if (gained > 0) window.AppStorage.addWeeklyStars(state, gained);
    state = window.AppStorage.recordStudy(state, 1);
    notifyStreakBonusIfAny();
    checkNewGuideUnlocks(prevTotalStars);

    renderTopBar();
    renderTrail();
    renderSettings();
    updateGuidesNavBadge();

    window.AppSpeech.stop();
    sfxShower();

    const pct = Math.min(100, completedStep * 20);
    document.getElementById('lesson-progress-fill').style.width = pct + '%';
    document.getElementById('lesson-step-label').textContent = `Fase ${completedStep}/5 ⭐`;

    const info = PHASE_INFO[completedStep] || { emoji: '⭐', title: `Fase ${completedStep}` };
    const nextStep = completedStep + 1;
    const nextInfo = PHASE_INFO[nextStep] || { emoji: '➡️', title: `Fase ${nextStep}` };

    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      const cls = i === completedStep ? 'star-new' : i <= newStars ? '' : 'star-off';
      starsHtml += `<span class="${cls}">⭐</span>`;
    }

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    body.innerHTML = `
      <div class="phase-complete-screen">
        <div class="phase-big-star">⭐</div>
        <span class="method-badge">${info.emoji} Fase ${completedStep} de 5 concluída!</span>
        <h2 style="margin-top:6px;">${info.title}</h2>
        <div class="phase-stars-row">${starsHtml}</div>
        <p style="font-size:0.98rem;font-weight:800;color:var(--yellow);">+1 Estrela conquistada!</p>
        <div class="phase-saved-pill">✅ Progresso salvo automaticamente (${newStars}/5 ⭐)</div>
        <p class="muted" style="margin-top:14px;">Próxima etapa: <strong>${nextInfo.emoji} ${nextInfo.title}</strong></p>
      </div>
    `;
    footer.innerHTML = `
      <div class="complete-actions">
        <button class="btn-green" id="btn-go-next-phase">Continuar para Fase ${nextStep}/5 →</button>
        <button class="btn-secondary" id="btn-pause-to-trail">Voltar à Trilha (já está salvo)</button>
      </div>
    `;

    document.getElementById('btn-go-next-phase').addEventListener('click', () => {
      lesson.step = nextStep;
      lesson.subIndex = 0;
      if (nextStep === 4) lesson.chatHistory = [];
      renderLessonStep();
    });

    document.getElementById('btn-pause-to-trail').addEventListener('click', () => {
      window.AppSpeech.stop();
      document.getElementById('lesson-modal').classList.add('hidden');
      lesson = null;
      renderTopBar();
      renderTrail();
      renderSettings();
    });
  }

  // ETAPA 1: Flashcards visuais com imagem da cena e flip no prÃ³prio cartÃ£o.
  function renderStepKeywords(body, footer) {
    const item = lesson.keywordQueue[lesson.subIndex];
    const sceneUrl = assetUrl(lesson.scenario.scene || `./assets/scene-${String(lesson.scenario.id).padStart(2, '0')}.webp`);
    const options = shuffle([
      { text: item.pt, correct: true },
      { text: getKeywordDistractor(item, lesson.scenario.keywords || []), correct: false }
    ]);
    const retryBadge = item.isRetry
      ? `<div class="tag" style="background:rgba(239,68,68,0.18);color:#fca5a5;margin-bottom:8px;">ðŸ” Revendo palavra</div>`
      : '';

    body.innerHTML = `
      <span class="method-badge">ðŸ”‘ Flashcard ${lesson.subIndex + 1} de ${lesson.keywordQueue.length}</span>
      ${retryBadge}
      <h2 class="lesson-prompt-title">Toque no cartÃ£o para virar</h2>
      <div class="flashcard-layout">
        <aside class="flashcard-context"><strong>Quando usar</strong><p>${item.note || `Use â€œ${item.en}â€ em situaÃ§Ãµes reais de ${lesson.scenario.category || 'conversaÃ§Ã£o'}.`}</p></aside>
        <button type="button" class="flashcard" id="kw-flashcard" aria-label="Virar flashcard">
          <span class="flashcard-inner">
            <span class="flashcard-face flashcard-front" style="background-image:linear-gradient(180deg,rgba(8,12,20,.05),rgba(8,12,20,.78)),url('${sceneUrl}')">
              <span class="flashcard-scene-fallback">${item.emoji || 'ðŸ’¬'}</span><strong>${item.en}</strong><small>Toque para virar</small>
            </span>
            <span class="flashcard-face flashcard-back"><small>Significado</small><strong>${item.pt}</strong><span>${item.en}</span></span>
          </span>
        </button>
        <div class="flashcard-controls"><button type="button" class="btn-circle" id="btn-play-kw">ðŸ”Š Ouvir</button><button type="button" class="btn-secondary" id="btn-practice-kw">Praticar de novo</button><button type="button" class="btn-primary" id="btn-know-kw">JÃ¡ sei â†’</button></div>
      </div>
      ${getPronunciationHints(item.en)}
      <div class="options-grid hidden" id="kw-options"></div>
    `;

    const card = document.getElementById('kw-flashcard');
    card.addEventListener('click', () => card.classList.toggle('is-flipped'));
    const speak = () => window.AppSpeech.speak(item.speak || item.en);
    document.getElementById('btn-play-kw').addEventListener('click', (e) => { e.stopPropagation(); speak(); });
    document.getElementById('btn-practice-kw').addEventListener('click', (e) => { e.stopPropagation(); speak(); card.classList.remove('is-flipped'); showToast('ðŸ” OuÃ§a e repita a palavra em voz alta.'); });

    const optContainer = document.getElementById('kw-options');
    const finish = (opt) => {
      if (optContainer.dataset.locked) return;
      optContainer.dataset.locked = '1'; lesson.totalChecks++;
      if (opt.correct) { sfxCoin(); } else { sfxError(); lesson.errors++; lesson.keywordQueue.push({ ...item, isRetry: true }); }
      footer.innerHTML = `<div class="feedback-banner ${opt.correct ? 'ok' : 'err'}"><strong>${opt.correct ? 'Boa! ðŸ”‘' : 'Quase! Esta palavra voltarÃ¡ no fim.'}</strong><p style="margin-top:4px;">${item.en} â€” ${item.pt}</p></div><button class="btn-green" id="btn-next-kw">PrÃ³ximo</button>`;
      document.getElementById('btn-next-kw').addEventListener('click', () => { lesson.subIndex++; if (lesson.subIndex >= lesson.keywordQueue.length) completePhase(1); else renderLessonStep(); });
    };
    document.getElementById('btn-know-kw').addEventListener('click', () => {
      optContainer.innerHTML = '';
      options.forEach((opt) => { const b = document.createElement('button'); b.className = 'option-btn'; b.textContent = opt.text; b.addEventListener('click', () => finish(opt)); optContainer.appendChild(b); });
      optContainer.classList.remove('hidden'); optContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    speak();
  }
  // ETAPA 2: Frases Prontas com Contexto + Alerta de Falsos Cognatos
  function renderStepVocab(body, footer) {
    const item = lesson.vocabQueue[lesson.subIndex];
    const options = shuffle([
      { text: item.pt, correct: true },
      { text: getDistractor(item), correct: false }
    ]);
    const retryBadge = item.isRetry
      ? `<div class="tag" style="background:rgba(239,68,68,0.18);color:#fca5a5;margin-bottom:8px;">🔁 Refazendo frase errada</div>`
      : '';
    const ffWarn = detectFalseFriend(item.en);

    body.innerHTML = `
      <span class="method-badge">📖 Frase ${lesson.subIndex + 1} de ${lesson.vocabQueue.length}</span>
      ${retryBadge}
      <h2 class="lesson-prompt-title">Escolha a tradução</h2>
      <div class="visual-card">
        <div class="visual-emoji">${item.emoji}</div>
        <div class="visual-phrase-row">
          <button class="icon-btn" id="btn-play-vocab">🔊</button>
          <span class="visual-phrase">${item.en}</span>
        </div>
        ${getPronunciationHints(item.en)}
        ${ffWarn ? `<div class="false-friend-box">⚠️ ${ffWarn}</div>` : ''}
      </div>
      <div class="options-grid" id="vocab-options"></div>
    `;

    window.AppSpeech.speak(item.en);
    document.getElementById('btn-play-vocab').addEventListener('click', () => window.AppSpeech.speak(item.en));

    const optContainer = document.getElementById('vocab-options');
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => {
        if (optContainer.dataset.locked) return;
        optContainer.dataset.locked = '1';
        lesson.totalChecks++;

        if (opt.correct) {
          btn.classList.add('correct');
          sfxCoin();
        } else {
          btn.classList.add('wrong');
          sfxError();
          lesson.errors++;
          lesson.vocabQueue.push({ ...item, isRetry: true });
          window.AppStorage.recordErrorPhrase(state, item, lesson.scenario);
        }

        footer.innerHTML = `
          <div class="feedback-banner ${opt.correct ? 'ok' : 'err'}">
            <strong>${opt.correct ? 'Certo!' : 'Quase lá! Esta frase voltará no fim da fila.'}</strong>
            <p style="margin-top:4px;font-size:0.86rem;">${item.en} — ${item.pt}</p>
            <p style="margin-top:4px;font-size:0.78rem;opacity:0.85;">💡 ${item.tip}</p>
          </div>
          <button class="btn-green" id="btn-next-step">Próximo</button>
        `;
        document.getElementById('btn-next-step').addEventListener('click', () => {
          lesson.subIndex++;
          if (lesson.subIndex >= lesson.vocabQueue.length) {
            completePhase(2);
          } else {
            renderLessonStep();
          }
        });
      });
      optContainer.appendChild(btn);
    });
  }

  // ETAPA 3: Moldes de Conversa
  function renderStepBuilder(body, footer) {
    const item = lesson.builderQueue[lesson.subIndex];
    const targetParts = [
      { text: item.fixed, type: 'chunk-fixed' },
      { text: item.variable, type: 'chunk-var' }
    ];
    if (item.extra) targetParts.push({ text: item.extra, type: 'chunk-extra' });

    const bankParts = shuffle([
      ...targetParts,
      ...item.distractors.map((d) => ({ text: d, type: 'chunk-extra' }))
    ]);

    lesson.builtChunks = [];
    const retryBadge = item.isRetry
      ? `<div class="tag" style="background:rgba(239,68,68,0.18);color:#fca5a5;margin-bottom:8px;">🔁 Refazendo molde errado</div>`
      : '';

    body.innerHTML = `
      <span class="method-badge">🧩 Molde ${lesson.subIndex + 1} de ${lesson.builderQueue.length}</span>
      ${retryBadge}
      <h2 class="lesson-prompt-title">Monte a frase pronta</h2>
      <div class="pattern-box">
        Use este molde de conversação:
        <div class="pattern-pills">
          <span class="chunk-pill chunk-fixed">Bloco Fixo</span> +
          <span class="chunk-pill chunk-var">Variável</span>
          ${item.extra ? '+ <span class="chunk-pill chunk-extra">Final</span>' : ''}
        </div>
      </div>
      <p style="font-size:1.1rem;font-weight:700;">🇧🇷 ${item.pt}</p>
      <div class="builder-dropzone" id="builder-dropzone"></div>
      <div class="builder-bank" id="builder-bank"></div>
    `;

    const dropzone = document.getElementById('builder-dropzone');
    const bank = document.getElementById('builder-bank');

    function redrawBuilder() {
      dropzone.innerHTML = '';
      lesson.builtChunks.forEach((part, i) => {
        const pill = document.createElement('button');
        pill.className = 'chunk-pill ' + part.type;
        pill.textContent = part.text;
        pill.addEventListener('click', () => {
          lesson.builtChunks.splice(i, 1);
          bankParts.push(part);
          redrawBuilder();
        });
        dropzone.appendChild(pill);
      });

      bank.innerHTML = '';
      bankParts.forEach((part, i) => {
        const pill = document.createElement('button');
        pill.className = 'chunk-pill ' + part.type;
        pill.textContent = part.text;
        pill.addEventListener('click', () => {
          bankParts.splice(i, 1);
          lesson.builtChunks.push(part);
          redrawBuilder();
        });
        bank.appendChild(pill);
      });
    }

    redrawBuilder();

    footer.innerHTML = `<button class="btn-primary" style="width:100%" id="btn-verify-builder">Verificar</button>`;
    document.getElementById('btn-verify-builder').addEventListener('click', () => {
      const userSentence = lesson.builtChunks.map((p) => p.text).join(' ');
      const expected = targetParts.map((p) => p.text).join(' ');
      const ok = userSentence === expected;
      lesson.totalChecks++;
      if (ok) {
        sfxCoin();
      } else {
        sfxError();
        lesson.errors++;
        lesson.builderQueue.push({ ...item, isRetry: true });
      }

      window.AppSpeech.speak(expected);

      footer.innerHTML = `
        <div class="feedback-banner ${ok ? 'ok' : 'err'}">
          <strong>${ok ? 'Perfeito!' : 'Vamos tentar de novo no fim! Resposta:'}</strong>
          <p style="margin-top:4px;">${expected}</p>
        </div>
        <button class="btn-green" id="btn-next-builder">Próximo</button>
      `;

      document.getElementById('btn-next-builder').addEventListener('click', () => {
        lesson.subIndex++;
        if (lesson.subIndex >= lesson.builderQueue.length) {
          completePhase(3);
        } else {
          renderLessonStep();
        }
      });
    });
  }

  // ETAPA 4: Mini-Diálogo Real (v13.1: Cena inteira em quadro dourado + balões translúcidos)
  function renderStepDialogue(body, footer) {
    const turn = lesson.dialogueQueue[lesson.subIndex];
    const rawScene = lesson.scenario && lesson.scenario.scene ? lesson.scenario.scene.replace('./assets/scenes/', './assets/') : '';
    const sceneUrl = rawScene ? `${rawScene}?v=13.4` : '';
    const retryBadge = turn.isRetry
      ? `<div class="tag" style="background:rgba(239,68,68,0.18);color:#fca5a5;margin-bottom:8px;">🔁 Refazendo resposta do diálogo</div>`
      : '';

    const chatStageHtml = sceneUrl
      ? `
      <div class="dialogue-stage has-scene">
        <div class="dialogue-scene-ambient" style="background-image:url('${sceneUrl}');"></div>
        <img class="dialogue-scene-bg" src="${sceneUrl}" alt="${lesson.scenario.title}" />
        <div class="chat-box chat-overlay" id="chat-box"></div>
      </div>`
      : `<div class="chat-box" id="chat-box"></div>`;

    body.innerHTML = `
      <div class="dialogue-top-bar">
        <span class="method-badge" style="margin-bottom:0;">💬 Diálogo ${lesson.subIndex + 1}/${lesson.dialogueQueue.length}</span>
        <div class="dialogue-top-actions">
          <button type="button" class="btn-circle" id="btn-toggle-sub" style="padding:5px 10px;font-size:0.74rem;">
            ${hideDialoguePt ? '👁️ Tradução' : '🙈 Ocultar PT'}
          </button>
        </div>
      </div>
      ${retryBadge}
      <h2 class="lesson-prompt-title">Mini-Diálogo Real</h2>
      ${chatStageHtml}
      <div class="options-grid" id="dialogue-options"></div>
      <button class="btn-dialogue-mic" id="btn-dialogue-mic">🎙️ Ou responda falando no microfone</button>
      <div id="dialogue-mic-status" class="speech-result hidden"></div>
    `;

    document.getElementById('btn-toggle-sub').addEventListener('click', () => {
      hideDialoguePt = !hideDialoguePt;
      body.querySelectorAll('.chat-hint-pt').forEach((el) => el.classList.toggle('hidden', hideDialoguePt));
      const btn = document.getElementById('btn-toggle-sub');
      btn.textContent = hideDialoguePt ? '👁️ Tradução' : '🙈 Ocultar PT';
    });

    const chatBox = document.getElementById('chat-box');
    lesson.chatHistory.forEach((msg) => {
      const b = document.createElement('div');
      b.className = 'chat-bubble ' + (msg.isUser ? 'chat-user' : 'chat-npc');
      b.innerHTML = `
        <div>${msg.text}</div>
        ${msg.pt ? `<div class="chat-hint-pt ${hideDialoguePt ? 'hidden' : ''}">${msg.pt}</div>` : ''}
      `;
      chatBox.appendChild(b);
    });

    const userGender = state.voiceGender === 'male' ? 'male' : 'female';
    const npcGender = turn.speakerGender || (userGender === 'female' ? 'male' : 'female');
    const npcSlot = npcGender === userGender ? 2 : 1;
    const npcIcon = npcGender === 'female' ? '👩' : '👨';
    const audioKey = turn.audioKey || `s${String(lesson.scenario.id).padStart(2, '0')}-t${Math.min(4, lesson.subIndex + 1)}`;

    const speakNpcTurn = () => {
      window.AppSpeech.speakDialogue(turn.en, {
        audioKey,
        role: 'npc',
        gender: npcGender,
        slot: npcSlot
      });
    };

    const npcBubble = document.createElement('div');
    npcBubble.className = 'chat-bubble chat-npc';
    npcBubble.innerHTML = `
      <div class="chat-speaker">
        <span>${npcIcon} ${turn.speaker}</span>
        <button class="icon-btn" style="width:28px;height:28px;font-size:0.8rem;" id="btn-npc-speak">🔊</button>
      </div>
      <div>${turn.en}</div>
      <div id="npc-pt-hint" class="chat-hint-pt ${hideDialoguePt ? 'hidden' : ''}">${turn.pt}</div>
    `;
    chatBox.appendChild(npcBubble);
    chatBox.scrollTop = chatBox.scrollHeight;

    speakNpcTurn();
    document.getElementById('btn-npc-speak').addEventListener('click', speakNpcTurn);

    const optContainer = document.getElementById('dialogue-options');
    const shuffledOpts = shuffle(turn.options);
    const optButtons = [];

    const dlgMicBtn = document.getElementById('btn-dialogue-mic');
    const dlgMicStatus = document.getElementById('dialogue-mic-status');
    if (dlgMicBtn) {
      dlgMicBtn.addEventListener('click', () => {
        if (optContainer.dataset.locked) return;
        dlgMicBtn.classList.add('listening');
        dlgMicBtn.textContent = '🎙️ Ouvindo sua resposta... fale agora!';
        dlgMicStatus.classList.add('hidden');

        window.AppSpeech.listen(
          state.accent,
          (transcript) => {
            dlgMicBtn.classList.remove('listening');
            dlgMicBtn.textContent = '🎙️ Ou responda falando no microfone';
            dlgMicStatus.classList.remove('hidden');
            dlgMicStatus.innerHTML = `<strong>Você disse:</strong> "${transcript}"`;

            // Encontra a opção com maior similaridade e clica automaticamente
            let bestIdx = 0;
            let bestSim = -1;
            shuffledOpts.forEach((o, idx) => {
              const s = window.AppSpeech.similarity(o.en, transcript);
              if (s > bestSim) { bestSim = s; bestIdx = idx; }
            });
            if (bestSim >= 30 && optButtons[bestIdx]) {
              optButtons[bestIdx].click();
            } else {
              dlgMicStatus.innerHTML += '<br/><span style="color:#fde68a;">Não ficou claro — tente falar novamente ou toque em uma opção acima.</span>';
            }
          },
          (err) => {
            dlgMicBtn.classList.remove('listening');
            dlgMicBtn.textContent = '🎙️ Ou responda falando no microfone';
            dlgMicStatus.classList.remove('hidden');
            dlgMicStatus.textContent = err;
          }
        );
      });
    }

    shuffledOpts.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt.en;
      btn.addEventListener('click', () => {
        if (optContainer.dataset.locked) return;
        optContainer.dataset.locked = '1';
        lesson.totalChecks++;

        if (opt.correct) {
          btn.classList.add('correct');
          sfxCoin();
          window.AppSpeech.speakDialogue(opt.en, {
            audioKey,
            role: 'user',
            gender: userGender,
            slot: 1
          });
        } else {
          btn.classList.add('wrong');
          sfxError();
          lesson.errors++;
          lesson.dialogueQueue.push({ ...turn, isRetry: true });
        }

        const correctOpt = turn.options.find((o) => o.correct);
        if (opt.correct) {
          lesson.chatHistory.push({ isUser: false, text: turn.en, pt: turn.pt || '' });
          lesson.chatHistory.push({ isUser: true, text: correctOpt.en, pt: correctOpt.pt || '' });
          const userBubble = document.createElement('div');
          userBubble.className = 'chat-bubble chat-user';
          userBubble.innerHTML = `
            <div>${correctOpt.en}</div>
            ${correctOpt.pt ? `<div class="chat-hint-pt ${hideDialoguePt ? 'hidden' : ''}">${correctOpt.pt}</div>` : ''}
          `;
          chatBox.appendChild(userBubble);
          chatBox.scrollTop = chatBox.scrollHeight;
        }

        footer.innerHTML = `
          <div class="feedback-banner ${opt.correct ? 'ok' : 'err'}">
            <strong>${opt.correct ? 'Boa resposta!' : 'Melhor resposta (voltará no fim):'}</strong>
            <p style="margin-top:4px;">${correctOpt.en}</p>
            ${correctOpt.pt ? `<p style="margin-top:3px;font-size:0.8rem;opacity:0.86;">🇧🇷 ${correctOpt.pt}</p>` : ''}
          </div>
          <button class="btn-green" id="btn-next-dialogue">
            ${lesson.subIndex + 1 < lesson.dialogueQueue.length ? 'Continuar conversa' : 'Ir para Prática Final Aleatória ⚡'}
          </button>
        `;

        document.getElementById('btn-next-dialogue').addEventListener('click', () => {
          lesson.subIndex++;
          if (lesson.subIndex >= lesson.dialogueQueue.length) {
            completePhase(4);
          } else {
            renderLessonStep();
          }
        });
      });
      optButtons.push(btn);
      optContainer.appendChild(btn);
    });
  }

  // ETAPA 5 (e CHECKPOINT): Prática Final Aleatória
  function renderPracticeTask(body, footer, isCheckpoint) {
    const task = lesson.practiceQueue[lesson.subIndex];
    const total = lesson.practiceQueue.length;
    const num = lesson.subIndex + 1;

    // Se o microfone foi silenciado por 15 min, substitui shadowing por escrita automaticamente
    if (task.method === 'shadowing' && isMicMuted()) {
      task.method = 'writing';
    }

    const reviewTag = task.isReview
      ? `<div class="tag" style="background:rgba(34,197,94,0.18);color:#86efac;margin-bottom:8px;">🔄 Revisão: ${task.reviewFrom}</div>`
      : '';
    const retryTag = task.isRetry
      ? `<div class="tag" style="background:rgba(239,68,68,0.18);color:#fca5a5;margin-bottom:8px;">🔁 Refazendo exercício</div>`
      : '';

    function requeueTask() {
      if (!isCheckpoint) {
        lesson.practiceQueue.push({ ...task, isRetry: true });
      }
      if (task.phrase) {
        window.AppStorage.recordErrorPhrase(state, task.phrase, lesson.scenario || {});
      }
    }

    function advance() {
      lesson.subIndex++;
      if (lesson.subIndex >= lesson.practiceQueue.length) {
        if (isCheckpoint === 'quick') finishQuickWorkout();
        else if (isCheckpoint === 'review') finishSpacedReview();
        else if (isCheckpoint) finishCheckpoint();
        else finishLesson();
      } else {
        if (isCheckpoint === 'quick') renderQuickWorkoutStep();
        else if (isCheckpoint === 'review') renderSpacedReviewStep();
        else if (isCheckpoint) renderCheckpointStep();
        else renderLessonStep();
      }
    }

    // DESAFIO AVANÇADO (MÚLTIPLA ESCOLHA)
    if (task.method === 'quiz' && task.quiz) {
      const q = task.quiz;
      const opts = shuffle(q.options);
      const correctOpt = q.options.find((o) => o.correct);

      body.innerHTML = `
        <span class="method-badge">🧠 Desafio Avançado • ${num}/${total}</span>
        ${retryTag}
        <h2 class="lesson-prompt-title">${q.prompt}</h2>
        <div class="options-grid" id="fp-quiz-options"></div>
      `;

      const optContainer = document.getElementById('fp-quiz-options');
      opts.forEach((opt) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt.text;
        btn.addEventListener('click', () => {
          if (optContainer.dataset.locked) return;
          optContainer.dataset.locked = '1';
          lesson.totalChecks++;

          if (opt.correct) {
            btn.classList.add('correct');
            sfxCoin();
          } else {
            btn.classList.add('wrong');
            sfxError();
            lesson.errors++;
            requeueTask();
          }

          footer.innerHTML = `
            <div class="feedback-banner ${opt.correct ? 'ok' : 'err'}">
              <strong>${opt.correct ? 'Mandou bem! 🎯' : 'Quase! Essa questão voltará no fim.'}</strong>
              ${!opt.correct && correctOpt ? `<p style="margin-top:4px;">Resposta certa: ${correctOpt.text}</p>` : ''}
            </div>
            <button class="btn-green" id="btn-next-quiz">Próximo</button>
          `;
          document.getElementById('btn-next-quiz').addEventListener('click', advance);
        });
        optContainer.appendChild(btn);
      });
      return;
    }

    // COMBINE O ÁUDIO
    if (task.method === 'match') {
      const roundPhrases = task.phrases.map((p, idx) => ({ ...p, idx }));
      const audioOrder = shuffle(roundPhrases);
      const ptOrder = shuffle(roundPhrases);
      let selectedAudioId = null;
      let matchedIds = [];
      let hadError = false;

      body.innerHTML = `
        <span class="method-badge">🔗 Combine o Áudio • ${num}/${total}</span>
        ${retryTag}
        <h2 class="lesson-prompt-title">Combine o áudio com o significado</h2>
        <div class="match-grid">
          <div class="match-col" id="fp-match-audio"></div>
          <div class="match-col" id="fp-match-pt"></div>
        </div>
      `;

      const audioCol = document.getElementById('fp-match-audio');
      const ptCol = document.getElementById('fp-match-pt');

      audioOrder.forEach((p) => {
        const btn = document.createElement('button');
        btn.className = 'match-card';
        btn.dataset.id = p.idx;
        btn.innerHTML = `🔊 <span style="margin-left:6px;letter-spacing:2px;color:#3b82f6;">ılııllı</span>`;
        btn.addEventListener('click', () => {
          window.AppSpeech.speak(p.en);
          audioCol.querySelectorAll('.match-card').forEach((c) => c.classList.remove('selected'));
          btn.classList.add('selected');
          selectedAudioId = p.idx;
        });
        audioCol.appendChild(btn);
      });

      ptOrder.forEach((p) => {
        const btn = document.createElement('button');
        btn.className = 'match-card';
        btn.dataset.id = p.idx;
        btn.textContent = p.pt;
        btn.addEventListener('click', () => {
          if (selectedAudioId === null) return;
          lesson.totalChecks++;
          const audioBtn = audioCol.querySelector(`[data-id="${selectedAudioId}"]`);

          if (selectedAudioId === p.idx) {
            sfxCoin();
            audioBtn.classList.remove('selected');
            audioBtn.classList.add('matched');
            btn.classList.add('matched');
            matchedIds.push(p.idx);
            selectedAudioId = null;

            if (matchedIds.length === roundPhrases.length) {
              if (hadError) requeueTask();
              footer.innerHTML = `
                ${hadError ? '<div class="feedback-banner err"><strong>Houve erro nesta rodada!</strong><p style="margin-top:4px;">Voltará no fim da fila para fixar.</p></div>' : ''}
                <button class="btn-green" id="btn-lp-next">${num < lesson.practiceQueue.length ? 'Próximo exercício →' : 'Concluir 🎉'}</button>
              `;
              document.getElementById('btn-lp-next').addEventListener('click', advance);
            }
          } else {
            sfxError();
            lesson.errors++;
            hadError = true;
            btn.classList.add('wrong-flash');
            setTimeout(() => btn.classList.remove('wrong-flash'), 450);
          }
        });
        ptCol.appendChild(btn);
      });
      return;
    }

    const phrase = task.phrase;

    // ESCRITA
    if (task.method === 'writing') {
      body.innerHTML = `
        <span class="method-badge">✍️ Escrita • ${num}/${total}</span>
        ${reviewTag}${retryTag}
        <h2 class="lesson-prompt-title">Escreva a frase em inglês</h2>
        <div class="visual-card" style="padding:20px 16px;">
          <div class="visual-emoji" style="font-size:2.4rem;">${phrase.emoji || '💬'}</div>
          <p style="font-size:1.12rem;font-weight:800;">${phrase.pt}</p>
          <div class="audio-controls" style="margin:14px 0 0;">
            <button class="btn-circle" id="btn-lp-audio">🔊 Ouvir</button>
            <button class="btn-circle" id="btn-lp-hint">💡 Dica</button>
          </div>
        </div>
        <p id="lp-hint-box" class="writing-hint-box hidden"></p>
        <input type="text" id="lp-write-input" class="writing-input" placeholder="Digite sua resposta em inglês..." autocomplete="off" />
      `;

      const input = document.getElementById('lp-write-input');
      const hintBox = document.getElementById('lp-hint-box');
      setTimeout(() => input.focus(), 100);

      document.getElementById('btn-lp-audio').addEventListener('click', () => window.AppSpeech.speak(phrase.en));
      document.getElementById('btn-lp-hint').addEventListener('click', () => {
        hintBox.textContent = 'Dica: ' + makeHint(phrase.en);
        hintBox.classList.remove('hidden');
      });

      footer.innerHTML = `<button class="btn-primary" style="width:100%" id="btn-lp-verify">Verificar escrita</button>`;

      function checkWritten() {
        const typed = normalizeText(input.value);
        const expected = normalizeText(phrase.en);
        const sim = window.AppSpeech.similarity(phrase.en, input.value);
        const ok = typed === expected || sim >= 85;
        lesson.totalChecks++;
        if (ok) {
          sfxCoin();
        } else {
          sfxError();
          lesson.errors++;
          requeueTask();
        }
        window.AppSpeech.speak(phrase.en);
        input.disabled = true;

        footer.innerHTML = `
          <div class="feedback-banner ${ok ? 'ok' : 'err'}">
            <strong>${ok ? 'Mandou bem! ✍️' : 'Resposta correta:'}</strong>
            <p style="margin-top:4px;">${phrase.en}</p>
          </div>
          <button class="btn-green" id="btn-lp-next">${num < lesson.practiceQueue.length ? 'Próximo exercício →' : 'Concluir 🎉'}</button>
        `;
        document.getElementById('btn-lp-next').addEventListener('click', advance);
      }

      document.getElementById('btn-lp-verify').addEventListener('click', checkWritten);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !input.disabled) checkWritten();
      });
      return;
    }

    // DESAFIO DE FALA DA PROVA: pergunta em inglÃªs, resposta no microfone, sem traduÃ§Ã£o.
    if (task.method === 'speaking') {
      const turn = (lesson.scenario && lesson.scenario.dialogue && lesson.scenario.dialogue[0]) || null;
      const answer = turn && turn.options ? turn.options.find((o) => o.correct) : phrase;
      let score = null;
      body.innerHTML = `
        <span class="method-badge">ðŸŽ™ï¸ Desafio de Fala â€¢ ${num}/${total}</span>
        ${retryTag}
        <h2 class="lesson-prompt-title">OuÃ§a a pergunta e responda em inglÃªs</h2>
        <div class="speaking-challenge-card"><div class="speaking-question">ðŸ”Š <span>Toque para ouvir novamente</span></div><button class="btn-circle" id="btn-speaking-replay">Ouvir pergunta</button><button class="btn-mic" id="btn-speaking-mic"><span>ðŸŽ™ï¸</span><span id="speaking-label">Responder usando o microfone</span></button><div id="speaking-result" class="speech-result hidden"></div></div>
      `;
      const question = turn ? turn.en : phrase.en;
      const expected = answer ? answer.en : phrase.en;
      const replay = () => window.AppSpeech.speakDialogue(question, { audioKey: turn && turn.audioKey, role: 'npc', gender: turn && turn.speakerGender });
      replay();
      document.getElementById('btn-speaking-replay').addEventListener('click', replay);
      const mic = document.getElementById('btn-speaking-mic'); const label = document.getElementById('speaking-label'); const result = document.getElementById('speaking-result');
      mic.addEventListener('click', () => { mic.classList.add('listening'); label.textContent = 'Ouvindo... responda agora em inglÃªs'; result.classList.add('hidden'); window.AppSpeech.listen(state.accent, (transcript) => { mic.classList.remove('listening'); label.textContent = 'Responder novamente'; score = window.AppSpeech.similarity(expected, transcript); result.classList.remove('hidden'); result.innerHTML = `<strong>VocÃª disse:</strong> â€œ${transcript}â€<br><strong>PrecisÃ£o:</strong> ${score}%`; if (score >= 60) sfxCoin(); else sfxError(); }, (err) => { mic.classList.remove('listening'); label.textContent = 'Tentar novamente'; result.classList.remove('hidden'); result.textContent = err; }); });
      footer.innerHTML = `<button class="btn-green" id="btn-speaking-next" disabled>Confirmar resposta</button>`;
      const next = document.getElementById('btn-speaking-next');
      const observer = new MutationObserver(() => { if (score !== null) next.disabled = false; }); observer.observe(document.getElementById('speaking-result'), { childList: true, subtree: true });
      next.addEventListener('click', () => { if (score === null) return; lesson.totalChecks++; if (score < 60) { lesson.errors++; requeueTask(); } window.AppSpeech.speak(expected); advance(); });
      return;
    }
    // OUVIR E REPETIR (SHADOWING + botão "🔇 Não posso falar agora (15 min)")
    if (task.method === 'shadowing') {
      let bestScore = null;

      body.innerHTML = `
        <span class="method-badge">🎙️ Ouvir e Repetir • ${num}/${total}</span>
        ${reviewTag}${retryTag}
        <h2 class="lesson-prompt-title">Ouça e fale em voz alta</h2>
        <div class="card">
          <h2 class="shadow-en">${phrase.en}</h2>
          <p class="shadow-pt">${phrase.pt}</p>
          <p class="shadow-tip">💡 ${phrase.tip}</p>
          <div class="audio-controls">
            <button class="btn-circle" id="btn-lp-say-1">🔊 1.0x</button>
            <button class="btn-circle" id="btn-lp-say-slow">🐢 0.75x</button>
          </div>
          <div class="mic-area" style="margin-bottom:8px;">
            <button class="btn-mic" id="btn-lp-mic">
              <span class="mic-icon">🎙️</span>
              <span id="lp-mic-label">Toque e repita em voz alta</span>
            </button>
            <div id="lp-speech-res" class="speech-result hidden"></div>
          </div>
          <button class="btn-text-small" id="btn-mute-mic" style="margin-bottom:0;">🔇 Não posso falar agora (pular microfone por 15 min)</button>
        </div>
      `;

      window.AppSpeech.speak(phrase.en);
      document.getElementById('btn-lp-say-1').addEventListener('click', () => window.AppSpeech.speak(phrase.en, { rate: 1.0 }));
      document.getElementById('btn-lp-say-slow').addEventListener('click', () => window.AppSpeech.speak(phrase.en, { rate: 0.72 }));

      document.getElementById('btn-mute-mic').addEventListener('click', () => {
        state.micMutedUntil = Date.now() + 15 * 60 * 1000;
        window.AppStorage.save(state);
        showToast('🔇 Microfone pausado por 15 min. Trocando para escrita!');
        task.method = 'writing';
        renderLessonStep();
      });

      const micBtn = document.getElementById('btn-lp-mic');
      micBtn.addEventListener('click', () => {
        const label = document.getElementById('lp-mic-label');
        const resBox = document.getElementById('lp-speech-res');
        micBtn.classList.add('listening');
        label.textContent = 'Ouvindo... fale agora!';
        resBox.classList.add('hidden');

        window.AppSpeech.listen(
          state.accent,
          (transcript) => {
            micBtn.classList.remove('listening');
            label.textContent = 'Repetir novamente';
            const score = window.AppSpeech.similarity(phrase.en, transcript);
            if (score >= 60) sfxCoin();
            else sfxError();
            bestScore = bestScore === null ? score : Math.max(bestScore, score);
            resBox.classList.remove('hidden');
            resBox.innerHTML = `
              <strong>Você disse:</strong> "${transcript}"<br/>
              <strong>Precisão:</strong> <span style="color:${score >= 60 ? '#22c55e' : '#ef4444'}">${score}%</span>
              ${score >= 60 ? ' — Ótima pronúncia! 🎉' : ' — Vamos praticar esta frase novamente ao final da aula.'}
            `;
          },
          (err) => {
            micBtn.classList.remove('listening');
            label.textContent = 'Toque para falar';
            resBox.classList.remove('hidden');
            resBox.textContent = err;
          }
        );
      });

      footer.innerHTML = `<button class="btn-green" id="btn-lp-next">${num < total ? 'Próximo exercício →' : 'Concluir 🎉'}</button>`;
      document.getElementById('btn-lp-next').addEventListener('click', () => {
        if (bestScore !== null) {
          lesson.totalChecks++;
          if (bestScore < 60) {
            lesson.errors++;
            requeueTask();
          }
        }
        advance();
      });
      return;
    }

    // COMPLETAR BLOCOS
    if (task.method === 'blocks') {
      const rawChunks = splitIntoChunks(phrase.en);
      const targetParts = rawChunks.map((text, idx) => ({
        text,
        type: idx === 0 ? 'chunk-fixed' : idx === rawChunks.length - 1 ? 'chunk-extra' : 'chunk-var'
      }));
      const otherPool = allPhrases.filter((p) => p.en !== phrase.en);
      const extraWord = otherPool.length ? otherPool[Math.floor(Math.random() * otherPool.length)].en.split(' ')[0] : 'please';
      const bankParts = shuffle([...targetParts, { text: extraWord, type: 'chunk-extra' }]);
      lesson.builtChunks = [];

      body.innerHTML = `
        <span class="method-badge">🧩 Completar Blocos • ${num}/${total}</span>
        ${reviewTag}${retryTag}
        <h2 class="lesson-prompt-title">Organize os blocos na ordem certa</h2>
        <div class="visual-card" style="padding:16px;">
          <p style="font-size:1.05rem;font-weight:700;">🇧🇷 ${phrase.pt}</p>
          <button class="btn-circle" style="margin-top:10px;padding:7px 14px;font-size:0.82rem;" id="btn-lp-blk-audio">🔊 Ouvir frase</button>
        </div>
        <div class="builder-dropzone" id="lp-dropzone"></div>
        <div class="builder-bank" id="lp-bank"></div>
      `;

      document.getElementById('btn-lp-blk-audio').addEventListener('click', () => window.AppSpeech.speak(phrase.en));
      const dropzone = document.getElementById('lp-dropzone');
      const bank = document.getElementById('lp-bank');

      function redraw() {
        dropzone.innerHTML = '';
        lesson.builtChunks.forEach((part, i) => {
          const pill = document.createElement('button');
          pill.className = 'chunk-pill ' + part.type;
          pill.textContent = part.text;
          pill.addEventListener('click', () => {
            lesson.builtChunks.splice(i, 1);
            bankParts.push(part);
            redraw();
          });
          dropzone.appendChild(pill);
        });

        bank.innerHTML = '';
        bankParts.forEach((part, i) => {
          const pill = document.createElement('button');
          pill.className = 'chunk-pill ' + part.type;
          pill.textContent = part.text;
          pill.addEventListener('click', () => {
            bankParts.splice(i, 1);
            lesson.builtChunks.push(part);
            redraw();
          });
          bank.appendChild(pill);
        });
      }
      redraw();

      footer.innerHTML = `<button class="btn-primary" style="width:100%" id="btn-lp-verify-blk">Verificar blocos</button>`;
      document.getElementById('btn-lp-verify-blk').addEventListener('click', () => {
        const userSentence = normalizeText(lesson.builtChunks.map((p) => p.text).join(' '));
        const expected = normalizeText(phrase.en);
        const ok = userSentence === expected;
        lesson.totalChecks++;
        if (ok) {
          sfxCoin();
        } else {
          sfxError();
          lesson.errors++;
          requeueTask();
        }
        window.AppSpeech.speak(phrase.en);
        footer.innerHTML = `
          <div class="feedback-banner ${ok ? 'ok' : 'err'}">
            <strong>${ok ? 'Perfeito! 🧩' : 'Ordem correta:'}</strong>
            <p style="margin-top:4px;">${phrase.en}</p>
          </div>
          <button class="btn-green" id="btn-lp-next">${num < lesson.practiceQueue.length ? 'Próximo exercício →' : 'Concluir 🎉'}</button>
        `;
        document.getElementById('btn-lp-next').addEventListener('click', advance);
      });
      return;
    }

    // OUVIDO RÁPIDO
    const distractors = shuffle(allPhrases.filter((p) => p.pt !== phrase.pt)).slice(0, 2);
    const choices = shuffle([
      { pt: phrase.pt, correct: true },
      { pt: distractors[0] ? distractors[0].pt : 'Outra opção 1', correct: false },
      { pt: distractors[1] ? distractors[1].pt : 'Outra opção 2', correct: false }
    ]);

    body.innerHTML = `
      <span class="method-badge">🎧 Ouvido Rápido • ${num}/${total}</span>
      ${reviewTag}${retryTag}
      <h2 class="lesson-prompt-title">O que você ouviu?</h2>
      <div class="wave-player" id="btn-lp-wave">
        <span class="play-icon">🔊</span>
        <div class="fake-waves">
          <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
      </div>
      <button class="btn-text-small" id="btn-lp-wave-slow">🐢 Ouvir mais devagar</button>
      <div class="options-grid" id="lp-listen-opts"></div>
    `;

    window.AppSpeech.speak(phrase.en);
    document.getElementById('btn-lp-wave').addEventListener('click', () => window.AppSpeech.speak(phrase.en, { rate: 0.95 }));
    document.getElementById('btn-lp-wave-slow').addEventListener('click', () => window.AppSpeech.speak(phrase.en, { rate: 0.72 }));

    const optContainer = document.getElementById('lp-listen-opts');
    choices.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = c.pt;
      btn.addEventListener('click', () => {
        if (optContainer.dataset.locked) return;
        optContainer.dataset.locked = '1';
        lesson.totalChecks++;
        if (c.correct) {
          btn.classList.add('correct');
          sfxCoin();
        } else {
          btn.classList.add('wrong');
          sfxError();
          lesson.errors++;
          requeueTask();
        }
        footer.innerHTML = `
          <div class="feedback-banner ${c.correct ? 'ok' : 'err'}">
            <strong>${c.correct ? 'Acertou no ouvido! 🎧' : 'A frase era:'}</strong>
            <p style="margin-top:4px;">${phrase.en} — ${phrase.pt}</p>
          </div>
          <button class="btn-green" id="btn-lp-next">${num < lesson.practiceQueue.length ? 'Próximo exercício →' : 'Concluir 🎉'}</button>
        `;
        document.getElementById('btn-lp-next').addEventListener('click', advance);
      });
      optContainer.appendChild(btn);
    });
  }

  function finishLesson() {
    const currentScenario = lesson.scenario;
    const accuracy = lesson.totalChecks > 0 ? Math.round((1 - lesson.errors / lesson.totalChecks) * 100) : 100;
    const passed = accuracy >= 80;
    if (!passed) {
      document.getElementById('lesson-progress-fill').style.width = '100%';
      document.getElementById('lesson-step-label').textContent = 'Prova final: tente novamente';
      const body = document.getElementById('lesson-body');
      const footer = document.getElementById('lesson-footer');
      body.innerHTML = `<div class="complete-screen"><div class="phase-big-star">ðŸ’ª</div><h2>VocÃª precisa de 80%</h2><p class="muted" style="margin-top:8px;">Sua pontuaÃ§Ã£o foi <strong>${accuracy}%</strong>. Revise a aula e refaÃ§a a prova final.</p></div>`;
      footer.innerHTML = `<div class="complete-actions"><button class="btn-primary" id="btn-retry-final">Refazer a Prova Final</button><button class="btn-secondary" id="btn-fail-close">Voltar Ã  Trilha</button></div>`;
      document.getElementById('btn-retry-final').addEventListener('click', () => startLesson(currentScenario, 5));
      document.getElementById('btn-fail-close').addEventListener('click', () => { document.getElementById('lesson-modal').classList.add('hidden'); lesson = null; renderTrail(); });
      return;
    }\n    const stars = 5;

    const prevTotalStars = window.AppStorage.getTotalStars(state);
    const prevStars = state.completedLessons[currentScenario.id] || 0;
    const gained = Math.max(0, 5 - prevStars);
    state.completedLessons[currentScenario.id] = 5;
    if (gained > 0) window.AppStorage.addWeeklyStars(state, gained);
    window.AppStorage.scheduleScenarioReview(state, currentScenario.id);
    state = window.AppStorage.recordStudy(state, 2);
    notifyStreakBonusIfAny();
    checkNewGuideUnlocks(prevTotalStars);
    updateGuidesNavBadge();

    window.AppSpeech.stop();
    sfxJackpot();

    document.getElementById('lesson-progress-fill').style.width = '100%';
    document.getElementById('lesson-step-label').textContent = '5/5 ⭐ Concluído!';

    const body = document.getElementById('lesson-body');
    const footer = document.getElementById('lesson-footer');
    const lvlRange = window.LEVEL_RANGES[String(currentScenario.level)];
    const isLastOfLevel = lvlRange && currentScenario.id === lvlRange.lastId;

    body.innerHTML = `
      <div class="complete-screen">
        <div class="phase-big-star">⭐</div>
        <h2 style="margin-top:8px;">Cenário Dominado!</h2>
        <p class="muted" style="margin-top:4px;">${currentScenario.title} (${currentScenario.phrases.length} frases)</p>
        <div class="phase-stars-row"><span>⭐</span><span>⭐</span><span>⭐</span><span>⭐</span><span class="star-new">⭐</span></div>
        <div class="phase-saved-pill">✅ Todas as 5 fases concluídas e salvas!</div>
        <p style="font-size:0.92rem;margin-top:12px;">
          ${isLastOfLevel ? `🏆 Você liberou o <strong>Checkpoint do Nível ${currentScenario.level}</strong>!` : '🔓 Próximo cenário desbloqueado na trilha!'}
        </p>
      </div>
    `;
    footer.innerHTML = `
      <div class="complete-actions">
        <button class="btn-secondary" id="btn-repeat-random-practice">🔁 Nova rodada de prática aleatória</button>
        <button class="btn-green" id="btn-finish-close">Voltar à Trilha</button>
      </div>
    `;

    document.getElementById('btn-repeat-random-practice').addEventListener('click', () => startLesson(currentScenario, 5));
    document.getElementById('btn-finish-close').addEventListener('click', () => {
      document.getElementById('lesson-modal').classList.add('hidden');
      lesson = null;
      renderTopBar();
      renderTrail();
      renderSettings();
    });
  }

  /* ==================== TAB 2: PRÁTICA + MEUS ERROS ==================== */
  function bindPractice() {
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.practice-panel').forEach((p) => p.classList.remove('active'));
        document.getElementById('panel-' + btn.dataset.mode).classList.add('active');
        if (btn.dataset.mode === 'errors') renderErrorsList();
      });
    });

    document.getElementById('btn-shadow-normal').addEventListener('click', () => window.AppSpeech.speak(allPhrases[shadowIndex].en, { rate: 1.0 }));
    document.getElementById('btn-shadow-slow').addEventListener('click', () => window.AppSpeech.speak(allPhrases[shadowIndex].en, { rate: 0.72 }));
    document.getElementById('btn-shadow-prev').addEventListener('click', () => {
      shadowIndex = (shadowIndex - 1 + allPhrases.length) % allPhrases.length;
      renderShadowCard();
    });
    document.getElementById('btn-shadow-next').addEventListener('click', () => {
      shadowIndex = (shadowIndex + 1) % allPhrases.length;
      renderShadowCard();
    });

    const micBtn = document.getElementById('btn-mic');
    micBtn.addEventListener('click', () => {
      const target = allPhrases[shadowIndex].en;
      const resultBox = document.getElementById('speech-result');
      const label = document.getElementById('mic-label');
      micBtn.classList.add('listening');
      label.textContent = 'Ouvindo... fale agora!';
      resultBox.classList.add('hidden');

      window.AppSpeech.listen(
        state.accent,
        (transcript) => {
          micBtn.classList.remove('listening');
          label.textContent = 'Toque para repetir';
          const score = window.AppSpeech.similarity(target, transcript);
          if (score >= 60) sfxCoin(); else sfxError();
          resultBox.classList.remove('hidden');
          resultBox.innerHTML = `
            <strong>Você disse:</strong> "${transcript}"<br/>
            <strong>Precisão:</strong> <span style="color:${score >= 60 ? '#22c55e' : '#ef4444'}">${score}%</span>
            ${score >= 60 ? ' — Excelente pronúncia! 🎉' : ' — Ouça em 0.75x e tente novamente.'}
          `;
        },
        (err) => {
          micBtn.classList.remove('listening');
          label.textContent = 'Toque para falar';
          resultBox.classList.remove('hidden');
          resultBox.textContent = err;
        }
      );
    });

    document.getElementById('btn-quick-listen').addEventListener('click', () => {
      if (quickListenAnswer) window.AppSpeech.speak(quickListenAnswer.en, { rate: 0.95 });
    });
    document.getElementById('btn-quick-listen-slow').addEventListener('click', () => {
      if (quickListenAnswer) window.AppSpeech.speak(quickListenAnswer.en, { rate: 0.72 });
    });

    document.getElementById('btn-write-audio').addEventListener('click', () => window.AppSpeech.speak(allPhrases[writeIndex].en));
    document.getElementById('btn-write-hint').addEventListener('click', () => {
      const box = document.getElementById('write-hint-text');
      box.textContent = 'Dica: ' + makeHint(allPhrases[writeIndex].en);
      box.classList.remove('hidden');
    });
    document.getElementById('btn-write-next').addEventListener('click', () => {
      writeIndex = Math.floor(Math.random() * allPhrases.length);
      loadQuickWriting();
    });

    function verifyQuickWriting() {
      const p = allPhrases[writeIndex];
      const input = document.getElementById('write-input');
      const fb = document.getElementById('write-feedback');
      const typed = normalizeText(input.value);
      const expected = normalizeText(p.en);
      const sim = window.AppSpeech.similarity(p.en, input.value);
      const ok = typed === expected || sim >= 85;
      if (ok) sfxCoin(); else sfxError();
      window.AppSpeech.speak(p.en);
      fb.classList.remove('hidden');
      fb.style.background = ok ? 'var(--green-bg)' : 'var(--red-bg)';
      fb.innerHTML = ok ? `✅ Excelente! "${p.en}"` : `❌ Resposta esperada: "${p.en}"`;
      if (ok) {
        setTimeout(() => {
          writeIndex = Math.floor(Math.random() * allPhrases.length);
          loadQuickWriting();
        }, 1600);
      }
    }
    document.getElementById('btn-write-check').addEventListener('click', verifyQuickWriting);
    document.getElementById('write-input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verifyQuickWriting();
    });
  }

  function renderErrorsList() {
    const container = document.getElementById('errors-list');
    container.innerHTML = '';
    const errs = state.frequentErrors || [];
    if (!errs.length) {
      container.innerHTML = `<p class="muted" style="text-align:center;padding:20px;">Nenhum erro registrado ainda! 🎉 Continue estudando.</p>`;
      return;
    }
    errs.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'phrase-item';
      item.innerHTML = `
        <div class="phrase-top">
          <div>
            <span class="tag" style="margin-bottom:4px;">${p.category} • Nível ${p.level}</span>
            <div class="phrase-en">${p.en}</div>
            <div class="phrase-pt">${p.pt}</div>
          </div>
          <div class="phrase-actions">
            <button class="icon-btn btn-say" title="Ouvir">🔊</button>
            <button class="icon-btn btn-done" title="Já dominei!">✅</button>
          </div>
        </div>
      `;
      item.querySelector('.btn-say').addEventListener('click', () => window.AppSpeech.speak(p.en));
      item.querySelector('.btn-done').addEventListener('click', () => {
        window.AppStorage.removeErrorPhrase(state, p.en);
        renderErrorsList();
        showToast('✅ Removida da lista de erros!');
      });
      container.appendChild(item);
    });
  }

  function renderShadowCard() {
    if (!allPhrases.length) return;
    const p = allPhrases[shadowIndex % allPhrases.length];
    document.getElementById('shadow-category').textContent = `Nível ${p.level} • ${p.category}`;
    document.getElementById('shadow-en').textContent = p.en;
    document.getElementById('shadow-pt').textContent = p.pt;
    document.getElementById('shadow-tip').textContent = '💡 ' + p.tip;
    document.getElementById('speech-result').classList.add('hidden');
  }

  function loadQuickWriting() {
    if (!allPhrases.length) return;
    const p = allPhrases[writeIndex % allPhrases.length];
    document.getElementById('write-category').textContent = `Nível ${p.level} • ${p.category}`;
    document.getElementById('write-pt').textContent = p.pt;
    document.getElementById('write-input').value = '';
    document.getElementById('write-hint-text').classList.add('hidden');
    document.getElementById('write-feedback').classList.add('hidden');
  }

  function loadQuickListening() {
    if (allPhrases.length < 3) return;
    const pool = shuffle(allPhrases);
    quickListenAnswer = pool[0];
    const choices = shuffle([pool[0], pool[1], pool[2]]);
    const container = document.getElementById('quick-listen-options');
    const fb = document.getElementById('quick-listen-feedback');
    container.innerHTML = '';
    fb.classList.add('hidden');

    choices.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = c.pt;
      btn.addEventListener('click', () => {
        const ok = c.en === quickListenAnswer.en;
        if (ok) sfxCoin(); else sfxError();
        btn.classList.add(ok ? 'correct' : 'wrong');
        fb.classList.remove('hidden');
        fb.style.background = ok ? 'var(--green-bg)' : 'var(--red-bg)';
        fb.innerHTML = `${ok ? '✅ Correto!' : '❌ Era:'} "${quickListenAnswer.en}"`;
        setTimeout(() => loadQuickListening(), 1400);
      });
      container.appendChild(btn);
    });
  }

  /* ==================== TAB 3: FRASEÁRIO + MODO MÃOS LIVRES ==================== */
  let phraseFilter = 'all';

  function bindPhrasebook() {
    document.getElementById('phrase-search').addEventListener('input', renderPhrasebook);
    document.querySelectorAll('#phrase-filters .chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        phraseFilter = chip.dataset.filter;
        document.querySelectorAll('#phrase-filters .chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        renderPhrasebook();
      });
    });

    const playBtn = document.getElementById('btn-playlist');
    playBtn.addEventListener('click', () => {
      if (playlistRunning) {
        stopAllAudioModes();
        return;
      }
      stopAllAudioModes();
      const list = getFilteredPhrases();
      if (!list.length) return;
      playlistRunning = true;
      playBtn.textContent = '⏹ Parar';
      let idx = 0;
      function playNext() {
        if (!playlistRunning || idx >= list.length) {
          stopAllAudioModes();
          return;
        }
        window.AppSpeech.speak(list[idx].en, {
          onEnd: () => {
            idx++;
            handsFreeTimer = setTimeout(playNext, 700);
          }
        });
      }
      playNext();
    });

    // Filtro por cenário específico
    const scenarioSel = document.getElementById('phrase-scenario-select');
    if (scenarioSel) {
      scenarioSel.addEventListener('change', () => {
        stopAllAudioModes();
        renderPhrasebook();
      });
    }

    // Modo Mãos Livres com Pausar/Continuar, Anterior, Próxima e Tempo de Pausa (2s/3s/5s)
    const hfBtn = document.getElementById('btn-handsfree');
    const hfBanner = document.getElementById('handsfree-banner');
    const hfStatus = document.getElementById('handsfree-status');
    const hfPauseBtn = document.getElementById('btn-hf-pause');
    const hfPrevBtn = document.getElementById('btn-hf-prev');
    const hfNextBtn = document.getElementById('btn-hf-next');
    const hfDelaySel = document.getElementById('select-hf-delay');

    if (hfDelaySel) {
      hfDelaySel.addEventListener('change', (e) => {
        handsFreeDelay = Number(e.target.value) || 3000;
      });
    }

    function runHandsFreeCycle() {
      if (!handsFreeRunning || handsFreePaused) return;
      if (handsFreeIdx >= handsFreeList.length) {
        stopAllAudioModes();
        return;
      }
      const item = handsFreeList[handsFreeIdx];
      const sec = Math.round(handsFreeDelay / 1000);
      hfStatus.textContent = `(${handsFreeIdx + 1}/${handsFreeList.length}) 🇧🇷 "${item.pt}"`;

      window.AppSpeech.speakPt(item.pt, {
        onEnd: () => {
          if (!handsFreeRunning || handsFreePaused) return;
          hfStatus.textContent = `⏳ ${sec} segundos para você responder em inglês...`;
          handsFreeTimer = setTimeout(() => {
            if (!handsFreeRunning || handsFreePaused) return;
            hfStatus.textContent = `🇺🇸 "${item.en}"`;
            window.AppSpeech.speak(item.en, {
              onEnd: () => {
                if (!handsFreeRunning || handsFreePaused) return;
                handsFreeIdx++;
                handsFreeTimer = setTimeout(runHandsFreeCycle, 1200);
              }
            });
          }, handsFreeDelay);
        }
      });
    }

    hfBtn.addEventListener('click', () => {
      if (handsFreeRunning) {
        stopAllAudioModes();
        return;
      }
      stopAllAudioModes();
      handsFreeList = getFilteredPhrases();
      if (!handsFreeList.length) return;

      handsFreeRunning = true;
      handsFreePaused = false;
      handsFreeIdx = 0;
      hfBtn.textContent = '⏹ Parar';
      hfPauseBtn.textContent = '⏸ Pausar';
      hfBanner.classList.remove('hidden');
      runHandsFreeCycle();
    });

    hfPauseBtn.addEventListener('click', () => {
      if (!handsFreeRunning) return;
      if (!handsFreePaused) {
        handsFreePaused = true;
        window.AppSpeech.stop();
        clearTimeout(handsFreeTimer);
        hfPauseBtn.textContent = '▶ Continuar';
        hfStatus.textContent = `⏸ Pausado na frase ${handsFreeIdx + 1}/${handsFreeList.length}`;
      } else {
        handsFreePaused = false;
        hfPauseBtn.textContent = '⏸ Pausar';
        runHandsFreeCycle();
      }
    });

    hfPrevBtn.addEventListener('click', () => {
      if (!handsFreeRunning || !handsFreeList.length) return;
      window.AppSpeech.stop();
      clearTimeout(handsFreeTimer);
      handsFreePaused = false;
      hfPauseBtn.textContent = '⏸ Pausar';
      handsFreeIdx = (handsFreeIdx - 1 + handsFreeList.length) % handsFreeList.length;
      runHandsFreeCycle();
    });

    hfNextBtn.addEventListener('click', () => {
      if (!handsFreeRunning || !handsFreeList.length) return;
      window.AppSpeech.stop();
      clearTimeout(handsFreeTimer);
      handsFreePaused = false;
      hfPauseBtn.textContent = '⏸ Pausar';
      handsFreeIdx = (handsFreeIdx + 1) % handsFreeList.length;
      runHandsFreeCycle();
    });
  }

  function populateScenarioSelect() {
    const sel = document.getElementById('phrase-scenario-select');
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = '<option value="all">📂 Todos os cenários baixados</option>';
    loadedScenarios.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = String(s.id);
      opt.textContent = `Nível ${s.level} • ${s.emoji} ${s.title}`;
      sel.appendChild(opt);
    });
    if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
  }

  function getFilteredPhrases() {
    const q = (document.getElementById('phrase-search').value || '').toLowerCase().trim();
    const scenSel = document.getElementById('phrase-scenario-select');
    const scenId = scenSel ? scenSel.value : 'all';
    return allPhrases.filter((p) => {
      if (scenId !== 'all' && String(p.scenarioId) !== scenId) return false;
      if (phraseFilter === 'fav' && !state.favorites.includes(p.en)) return false;
      if (/^\d+$/.test(phraseFilter) && String(p.level) !== phraseFilter) return false;
      if (q && !p.en.toLowerCase().includes(q) && !p.pt.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }

  function renderPhrasebook() {
    populateScenarioSelect();
    const list = getFilteredPhrases();
    const container = document.getElementById('phrase-list');
    container.innerHTML = '';

    if (!list.length) {
      container.innerHTML = `<p class="muted" style="text-align:center;padding:30px;">Nenhuma frase encontrada (baixe o nível na trilha para ver suas frases aqui).</p>`;
      return;
    }

    list.forEach((p) => {
      const isFav = state.favorites.includes(p.en);
      const item = document.createElement('div');
      item.className = 'phrase-item';
      item.innerHTML = `
        <div class="phrase-top">
          <div>
            <span class="tag" style="margin-bottom:4px;">${p.category} • Nível ${p.level}</span>
            <div class="phrase-en">${p.en}</div>
            <div class="phrase-pt">${p.pt}</div>
          </div>
          <div class="phrase-actions">
            <button class="icon-btn btn-say" title="Ouvir">🔊</button>
            <button class="icon-btn btn-fav" title="Favoritar">${isFav ? '⭐' : '☆'}</button>
          </div>
        </div>
        ${getPronunciationHints(p.en)}
        <div class="phrase-tip-box">💡 ${p.tip}</div>
      `;

      item.querySelector('.btn-say').addEventListener('click', () => window.AppSpeech.speak(p.en));
      item.querySelector('.btn-fav').addEventListener('click', () => {
        if (state.favorites.includes(p.en)) {
          state.favorites = state.favorites.filter((f) => f !== p.en);
        } else {
          state.favorites.push(p.en);
        }
        window.AppStorage.save(state);
        renderPhrasebook();
        renderSettings();
      });

      container.appendChild(item);
    });
  }

  /* ==================== TAB 4: GUIAS E APÊNDICES (A–J) ==================== */
  function bindGuidesAndSceneModals() {
    const closeGuide = document.getElementById('btn-close-guide');
    if (closeGuide) {
      closeGuide.addEventListener('click', () => {
        window.AppSpeech.stop();
        document.getElementById('guide-modal').classList.add('hidden');
      });
    }
  }

  function isGuideUnlocked(guide) {
    if (state.unlockAll) return true;
    const totalStars = window.AppStorage.getTotalStars(state);
    return totalStars >= (Number(guide.unlockStars) || 0);
  }

  function getUnseenUnlockedGuides() {
    const guides = window.GUIDES_META || [];
    const seen = Array.isArray(state.seenUnlockedGuides) ? state.seenUnlockedGuides : [];
    return guides.filter((g) => (Number(g.unlockStars) || 0) > 0 && isGuideUnlocked(g) && !seen.includes(g.id));
  }

  function updateGuidesNavBadge() {
    const dot = document.getElementById('guides-nav-dot');
    if (!dot) return;
    const unseen = getUnseenUnlockedGuides();
    dot.classList.toggle('hidden', unseen.length === 0);
  }

  function checkNewGuideUnlocks(prevTotalStars) {
    const guides = window.GUIDES_META || [];
    const curTotalStars = window.AppStorage.getTotalStars(state);
    const newlyUnlocked = guides.filter((g) => {
      const req = Number(g.unlockStars) || 0;
      return req > 0 && prevTotalStars < req && curTotalStars >= req;
    });
    if (newlyUnlocked.length > 0) {
      const g = newlyUnlocked[0];
      setTimeout(() => {
        showToast(`📚 Novo guia liberado: ${g.icon} ${g.title}! Veja na aba Guias.`);
      }, 600);
    }
  }

  function renderGuides() {
    const guides = window.GUIDES_META || [];
    const totalStars = window.AppStorage.getTotalStars(state);
    const unlockedCount = guides.filter((g) => isGuideUnlocked(g)).length;
    const nextLocked = guides.find((g) => !isGuideUnlocked(g));
    const seen = Array.isArray(state.seenUnlockedGuides) ? state.seenUnlockedGuides : [];

    const pill = document.getElementById('guides-stars-pill');
    const lbl = document.getElementById('guides-unlocked-label');
    const nextLbl = document.getElementById('guides-next-label');
    const fill = document.getElementById('guides-progress-fill');
    if (pill) pill.textContent = `⭐ ${totalStars}`;
    if (lbl) lbl.textContent = `📚 ${unlockedCount} de ${guides.length} guias liberados`;
    if (nextLbl) {
      if (nextLocked) {
        const missing = Math.max(1, (Number(nextLocked.unlockStars) || 0) - totalStars);
        nextLbl.textContent = `Próximo em +${missing} ⭐`;
      } else {
        nextLbl.textContent = '🎉 Todos liberados!';
      }
    }
    if (fill) {
      const pct = guides.length ? Math.round((unlockedCount / guides.length) * 100) : 0;
      fill.style.width = `${pct}%`;
    }

    const grid = document.getElementById('guides-grid');
    if (!grid) return;
    grid.innerHTML = '';

    guides.forEach((guide) => {
      const unlocked = isGuideUnlocked(guide);
      const isNew = unlocked && (Number(guide.unlockStars) || 0) > 0 && !seen.includes(guide.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'guide-card ' + (unlocked ? 'unlocked' : 'locked') + (isNew ? ' is-new' : '');

      const rightBadge = unlocked
        ? '<span class="guide-open-arrow">›</span>'
        : `<span class="guide-lock-pill">🔒 ${guide.unlockStars} ⭐</span>`;

      btn.innerHTML = `
        <div class="guide-card-icon">${unlocked ? guide.icon : '🔒'}</div>
        <div class="guide-card-info">
          <div class="guide-card-top">
            <span class="guide-code-pill">${guide.code}</span>
            ${isNew ? '<span class="guide-new-pill">✨ NOVO</span>' : ''}
          </div>
          <strong class="guide-card-title">${guide.title}</strong>
          <div class="guide-card-sub">${guide.subtitle}</div>
        </div>
        ${rightBadge}
      `;

      btn.addEventListener('click', () => {
        if (!unlocked) {
          const faltam = Math.max(1, (Number(guide.unlockStars) || 0) - totalStars);
          showToast(`🔒 Faltam ${faltam} ⭐ para desbloquear ${guide.code} (${guide.title}).`);
          return;
        }
        if (!seen.includes(guide.id)) {
          state.seenUnlockedGuides = [...seen, guide.id];
          window.AppStorage.save(state);
          updateGuidesNavBadge();
          renderGuides();
        }
        openGuideModal(guide);
      });

      grid.appendChild(btn);
    });
  }

  function openGuideModal(guide) {
    const modal = document.getElementById('guide-modal');
    const titleEl = document.getElementById('guide-modal-title');
    const codeEl = document.getElementById('guide-modal-code');
    const body = document.getElementById('guide-modal-body');
    if (!modal || !body) return;

    if (titleEl) titleEl.textContent = `${guide.icon} ${guide.title}`;
    if (codeEl) codeEl.textContent = guide.code;
    body.innerHTML = '';

    if (guide.type === 'progress_map') {
      renderGuideProgressMap(body);
      modal.classList.remove('hidden');
      return;
    }

    if (guide.intro) {
      const intro = document.createElement('div');
      intro.className = 'guide-intro-box';
      intro.textContent = guide.intro;
      body.appendChild(intro);
    }

    (guide.sections || []).forEach((sec) => {
      const h = document.createElement('h3');
      h.className = 'guide-sec-title';
      h.textContent = sec.title;
      body.appendChild(h);

      if (sec.compactGrid) {
        const grid = document.createElement('div');
        grid.className = 'guide-num-grid';
        sec.rows.forEach((r) => {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'guide-num-item';
          item.innerHTML = `<span><strong>${r[0]}</strong> • ${r[1]}</span><span>🔊</span>`;
          item.addEventListener('click', () => window.AppSpeech.speak(r[1]));
          grid.appendChild(item);
        });
        body.appendChild(grid);
        return;
      }

      const wrap = document.createElement('div');
      wrap.className = 'guide-table-wrap';
      const tbl = document.createElement('table');
      tbl.className = 'guide-table';

      const hasSpeak = typeof sec.speakCol === 'number';
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      sec.headers.forEach((hd) => {
        const th = document.createElement('th');
        th.textContent = hd;
        hr.appendChild(th);
      });
      if (hasSpeak) {
        const th = document.createElement('th');
        th.textContent = '🔊';
        th.style.width = '40px';
        hr.appendChild(th);
      }
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = document.createElement('tbody');
      sec.rows.forEach((r) => {
        const tr = document.createElement('tr');
        r.forEach((cell, cIdx) => {
          const td = document.createElement('td');
          if (cIdx === 0) {
            const strong = document.createElement('strong');
            strong.textContent = cell;
            td.appendChild(strong);
          } else {
            td.textContent = cell;
          }
          tr.appendChild(td);
        });
        if (hasSpeak) {
          const td = document.createElement('td');
          const sBtn = document.createElement('button');
          sBtn.type = 'button';
          sBtn.className = 'guide-speak-btn';
          sBtn.textContent = '🔊';
          const speakRaw = String(r[sec.speakCol] || '').split('/')[0].replace(/\(.*?\)/g, '').trim();
          sBtn.addEventListener('click', () => window.AppSpeech.speak(speakRaw));
          td.appendChild(sBtn);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      wrap.appendChild(tbl);
      body.appendChild(wrap);
    });

    if (guide.tips && Array.isArray(guide.tips.bullets) && guide.tips.bullets.length) {
      const box = document.createElement('div');
      box.className = 'guide-tips-box';
      const title = document.createElement('strong');
      title.textContent = guide.tips.title || '💡 Dicas Práticas';
      box.appendChild(title);
      const ul = document.createElement('ul');
      guide.tips.bullets.forEach((b) => {
        const li = document.createElement('li');
        li.textContent = b;
        ul.appendChild(li);
      });
      box.appendChild(ul);
      body.appendChild(box);
    }

    modal.classList.remove('hidden');
  }

  function renderGuideProgressMap(container) {
    const catalog = window.SCENARIOS_CATALOG || [];
    const total = catalog.length || window.TOTAL_SCENARIOS;
    const completedCount = catalog.filter((s) => (state.completedLessons[s.id] || 0) >= 5).length;
    const pct = total ? Math.round((completedCount / total) * 100) : 0;

    const sum = document.createElement('div');
    sum.className = 'pmap-summary';
    sum.innerHTML = `
      <div style="font-size:1.55rem;font-weight:900;color:#fff;">${completedCount} / ${total} cenários dominados (${pct}%)</div>
      <p class="muted" style="margin-top:4px;font-size:0.78rem;">Cada cenário é marcado automaticamente ao conquistar 5 ⭐ no app.</p>
      <div class="goal-track" style="margin-top:10px;">
        <div class="goal-fill" style="width:${pct}%;background:linear-gradient(90deg,#22c55e,#3b82f6);"></div>
      </div>
    `;
    container.appendChild(sum);

    for (let lvl = 1; lvl <= window.TOTAL_LEVELS; lvl++) {
      const items = catalog.filter((s) => s.level === lvl);
      if (!items.length) continue;
      const doneInLvl = items.filter((s) => (state.completedLessons[s.id] || 0) >= 5).length;

      const block = document.createElement('div');
      block.className = 'pmap-level-block';
      block.innerHTML = `
        <div class="pmap-level-head">
          <span>Nível ${lvl} — ${window.LEVELS_META[lvl] || ''}</span>
          <span>${doneInLvl}/${items.length}</span>
        </div>
      `;

      const list = document.createElement('div');
      list.className = 'pmap-list';
      items.forEach((s) => {
        const stars = Math.min(5, Number(state.completedLessons[s.id]) || 0);
        const done = stars >= 5;
        const row = document.createElement('div');
        row.className = 'pmap-row' + (done ? ' done' : '');
        row.innerHTML = `
          <span class="pmap-check">${done ? '✅' : stars > 0 ? '🟡' : '⬜'}</span>
          <span class="pmap-title">${String(s.id).padStart(2, '0')}. ${s.emoji} ${s.title}</span>
          <span class="pmap-stars">${stars}/5 ⭐</span>
        `;
        list.appendChild(row);
      });

      block.appendChild(list);
      container.appendChild(block);
    }
  }

  /* ==================== TAB 5: AJUSTES, MEDALHAS E BACKUP ==================== */
  // ==================== RANKING SEMANAL (ATIVADO POR PADRÃO, OPCIONAL) ====================
  function bindRankingModal() {
    const closeBtn = document.getElementById('btn-close-ranking');
    const refreshBtn = document.getElementById('btn-refresh-ranking');
    const toggleBtn = document.getElementById('btn-ranking-toggle-modal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        document.getElementById('ranking-modal').classList.add('hidden');
      });
    }
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => loadRankingList());
    }
    if (toggleBtn) {
      toggleBtn.addEventListener('click', async () => {
        await setRankingOptIn(state.rankingOptIn === false);
        loadRankingList();
      });
    }
  }

  async function setRankingOptIn(enable) {
    const msgEl = document.getElementById('ranking-optin-msg');
    state.rankingOptIn = Boolean(enable);
    window.AppStorage.ensureWeeklyCycle(state);
    window.AppStorage.save(state);

    if (window.AppCloud && window.AppCloud.getUser() && navigator.onLine) {
      if (state.rankingOptIn) {
        const ok = await window.AppCloud.syncLeaderboard(state);
        if (msgEl) {
          msgEl.style.color = ok ? '#86efac' : '#fde68a';
          msgEl.textContent = ok
            ? '✅ Participação ativada no Ranking Semanal!'
            : '✅ Ativado no app! Rode o SQL da tabela weekly_leaderboard no Supabase para compartilhar com outros alunos.';
        }
      } else {
        await window.AppCloud.removeFromLeaderboard(state.weeklyWeekKey);
        if (msgEl) {
          msgEl.style.color = '#fde68a';
          msgEl.textContent = '🔒 Ranking desativado — seu nome ficou oculto.';
        }
      }
    } else if (msgEl) {
      msgEl.style.color = state.rankingOptIn ? '#86efac' : '#fde68a';
      msgEl.textContent = state.rankingOptIn
        ? '✅ Ranking ativado! Entre na sua conta na nuvem para disputar com outros alunos.'
        : '🔒 Ranking desativado.';
    }
    renderSettings();
    return true;
  }

  function closeHomeRankingBubble() {
    const bubble = document.getElementById('home-ranking-bubble');
    const btn = document.getElementById('btn-open-ranking');
    if (bubble) bubble.classList.add('hidden');
    if (btn) {
      btn.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function toggleHomeRankingBubble() {
    const bubble = document.getElementById('home-ranking-bubble');
    const btn = document.getElementById('btn-open-ranking');
    if (!bubble) {
      openRankingModal();
      return;
    }
    const willOpen = bubble.classList.contains('hidden');
    if (willOpen) {
      bubble.classList.remove('hidden');
      if (btn) {
        btn.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
      loadHomeRankingBubble();
    } else {
      closeHomeRankingBubble();
    }
  }

  async function loadHomeRankingBubble() {
    await populateRankingTarget({
      weekEl: document.getElementById('home-ranking-week'),
      myEl: document.getElementById('home-ranking-mystats'),
      listEl: document.getElementById('home-ranking-list'),
      maxRows: 5
    });
  }

  function openRankingModal() {
    closeHomeRankingBubble();
    window.AppStorage.ensureWeeklyCycle(state);
    document.getElementById('ranking-modal').classList.remove('hidden');
    loadRankingList();
  }

  function renderLocalRankingCard(listEl, noteText) {
    const myName = (window.AppCloud ? window.AppCloud.getUserName(state) : state.userName) || 'Você';
    const firstName = myName.split(/\s+/)[0].slice(0, 18);
    listEl.innerHTML = '';
    if (state.rankingOptIn !== false) {
      const row = document.createElement('div');
      row.className = 'ranking-row me';
      row.innerHTML = `
        <span class="ranking-rank">🥇</span>
        <span class="ranking-name">${firstName} (Você)</span>
        <span class="ranking-score">
          <span style="color:var(--yellow);">⭐ ${state.weeklyStars || 0}</span>
          <span style="color:#fb923c;">🔥 ${state.streak || 0}</span>
        </span>
      `;
      listEl.appendChild(row);
    }
    if (noteText) {
      const p = document.createElement('p');
      p.className = 'muted';
      p.style.cssText = 'text-align:center;margin-top:10px;font-size:0.78rem;';
      p.textContent = noteText;
      listEl.appendChild(p);
    }
  }

  async function populateRankingTarget({ weekEl, myEl, hintEl, listEl, toggleBtn, maxRows = 0 }) {
    window.AppStorage.ensureWeeklyCycle(state);
    const weekKey = state.weeklyWeekKey;
    const isOptIn = state.rankingOptIn !== false;

    if (weekEl) weekEl.textContent = `Semana ${weekKey} • Reinicia toda segunda-feira`;
    if (myEl) myEl.textContent = `⭐ ${state.weeklyStars || 0} estrelas esta semana • 🔥 ${state.streak || 0}d`;
    if (hintEl) {
      hintEl.textContent = isOptIn
        ? '🌍 Ativado: apenas seu primeiro nome e estrelas da semana aparecem.'
        : '🔒 Desativado: seu nome está oculto no ranking.';
    }
    if (toggleBtn) {
      toggleBtn.textContent = isOptIn
        ? '🔒 Desativar minha exibição no Ranking'
        : '🌍 Reativar minha participação no Ranking';
    }

    if (!listEl) return;
    listEl.innerHTML = `<p class="muted" style="text-align:center;padding:14px;">Carregando ranking da semana...</p>`;

    if (!window.AppCloud || !window.AppCloud.isConfigured() || !navigator.onLine) {
      renderLocalRankingCard(listEl, '📡 Modo offline: conecte-se à internet para ver os outros alunos.');
      return;
    }

    const meUser = window.AppCloud.getUser();
    if (meUser && isOptIn) {
      await window.AppCloud.syncLeaderboard(state).catch(() => {});
    }

    const res = await window.AppCloud.fetchWeeklyLeaderboard(weekKey);
    if (!res.ok) {
      renderLocalRankingCard(
        listEl,
        '⚙️ Para ver outros alunos na nuvem, execute o arquivo supabase-v12-setup.sql no SQL Editor do Supabase.'
      );
      return;
    }

    if (!res.rows.length) {
      renderLocalRankingCard(
        listEl,
        meUser ? 'Você é o primeiro desta semana! Continue somando estrelas.' : 'Entre na sua conta na nuvem para publicar sua pontuação no ranking global.'
      );
      return;
    }

    const myId = meUser ? meUser.id : null;
    const medals = ['🥇', '🥈', '🥉'];
    listEl.innerHTML = '';

    const rowsToShow = maxRows > 0 ? res.rows.slice(0, maxRows) : res.rows;
    rowsToShow.forEach((r, idx) => {
      const row = document.createElement('div');
      row.className = 'ranking-row' + (myId && r.user_id === myId ? ' me' : '');
      const pos = medals[idx] || `#${idx + 1}`;
      row.innerHTML = `
        <span class="ranking-rank">${pos}</span>
        <span class="ranking-name">${r.display_name || 'Aluno'}${myId && r.user_id === myId ? ' (Você)' : ''}</span>
        <span class="ranking-score">
          <span style="color:var(--yellow);">⭐ ${r.weekly_stars || 0}</span>
          <span style="color:#fb923c;">🔥 ${r.streak || 0}</span>
        </span>
      `;
      listEl.appendChild(row);
    });

    if (maxRows > 0 && myId) {
      const myIdx = res.rows.findIndex((r) => r.user_id === myId);
      if (myIdx >= maxRows) {
        const me = res.rows[myIdx];
        const row = document.createElement('div');
        row.className = 'ranking-row me';
        row.innerHTML = `
          <span class="ranking-rank">#${myIdx + 1}</span>
          <span class="ranking-name">${me.display_name || 'Você'} (Você)</span>
          <span class="ranking-score">
            <span style="color:var(--yellow);">⭐ ${me.weekly_stars || 0}</span>
            <span style="color:#fb923c;">🔥 ${me.streak || 0}</span>
          </span>
        `;
        listEl.appendChild(row);
      }
    }
  }

  async function loadRankingList() {
    await populateRankingTarget({
      weekEl: document.getElementById('ranking-modal-week'),
      myEl: document.getElementById('ranking-modal-mystats'),
      hintEl: document.getElementById('ranking-modal-optin-hint'),
      listEl: document.getElementById('ranking-list'),
      toggleBtn: document.getElementById('btn-ranking-toggle-modal'),
      maxRows: 0
    });
  }

  function renderMedals() {
    const grid = document.getElementById('medals-grid');
    grid.innerHTML = '';
    for (let lvl = 1; lvl <= window.TOTAL_LEVELS; lvl++) {
      const m = window.MEDALS_META[lvl];
      const score = (state.completedCheckpoints && state.completedCheckpoints[lvl]) || 0;
      const earned = score >= 75;
      const div = document.createElement('div');
      div.className = 'medal-item ' + (earned ? 'earned' : 'locked');
      div.innerHTML = `
        <span style="font-size:1.5rem;">${m.icon}</span>
        <div>
          <strong style="display:block;">${m.name}</strong>
          <span class="muted">Nível ${lvl} ${earned ? `• ${score}% • 📲` : '• Bloqueada'}</span>
        </div>
      `;
      if (earned) {
        div.addEventListener('click', () => {
          openAchievementShareCard({
            medalIcon: m.icon,
            badgeLabel: 'CHECKPOINT DESBLOQUEADO!',
            headline: `Medalha ${m.name}`,
            subtitle: `Nível ${lvl} — ${window.LEVELS_META[lvl] || ''}`,
            stat1Label: 'PRECISÃO',
            stat1Value: `${score}%`,
            levelNum: lvl,
            streak: state.streak,
            totalStars: window.AppStorage.getTotalStars(state),
            userName: window.AppCloud ? window.AppCloud.getUserName(state) : state.userName,
            shareText: `🏆 Desbloqueei a medalha ${m.name} (Nível ${lvl}) com ${score}% de acerto no FalaFácil! 🔥`
          });
        });
      }
      grid.appendChild(div);
    }
  }

  function bindSettings() {
    document.getElementById('select-accent').addEventListener('change', (e) => {
      state.accent = e.target.value;
      state.voiceFemale1 = '';
      state.voiceFemale2 = '';
      state.voiceMale1 = '';
      state.voiceMale2 = '';
      window.AppStorage.save(state);
      renderVoicePickers();
      window.AppSpeech.speak('Hello! Nice to meet you.', { gender: state.voiceGender, slot: 1 });
    });
    document.getElementById('select-voice-gender').addEventListener('change', (e) => {
      state.voiceGender = e.target.value;
      window.AppStorage.save(state);
      updateLessonVoiceButton();
      window.AppSpeech.speak('Hello! Nice to meet you.', { gender: state.voiceGender, slot: 1 });
    });

    const dlgAudioSel = document.getElementById('select-dialogue-audio');
    if (dlgAudioSel) {
      dlgAudioSel.addEventListener('change', (e) => {
        state.dialogueAudioEnabled = e.target.value === 'on';
        window.AppStorage.save(state);
        showToast(state.dialogueAudioEnabled
          ? '🎧 Áudio Neural de estúdio ativado nos diálogos!'
          : '🔊 Usando apenas vozes do aparelho nos diálogos.');
      });
    }

    const voiceSelectMap = [
      ['select-voice-f1', 'voiceFemale1', 'female', 1],
      ['select-voice-f2', 'voiceFemale2', 'female', 2],
      ['select-voice-m1', 'voiceMale1', 'male', 1],
      ['select-voice-m2', 'voiceMale2', 'male', 2]
    ];
    voiceSelectMap.forEach(([elId, stateKey, gender, slot]) => {
      const sel = document.getElementById(elId);
      if (!sel) return;
      sel.addEventListener('change', (e) => {
        state[stateKey] = e.target.value;
        window.AppStorage.save(state);
        const sample = slot === 1
          ? 'Hi! Welcome to FalaFácil. Nice to meet you!'
          : 'Great to meet you too! Let us practice English together.';
        window.AppSpeech.speak(sample, { gender, slot });
      });
    });

    document.querySelectorAll('.btn-test-voice').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gender = btn.dataset.testGender === 'male' ? 'male' : 'female';
        const slot = Number(btn.dataset.testSlot) === 2 ? 2 : 1;
        const sample = gender === 'female'
          ? (slot === 1 ? 'Hi! I am female voice one. How are you today?' : 'Hello! I am female voice two for our conversation.')
          : (slot === 1 ? 'Hi! I am male voice one. Nice to meet you!' : 'Hey there! I am male voice two for our dialogue.');
        window.AppSpeech.speak(sample, { gender, slot });
      });
    });

    const refreshVoicesBtn = document.getElementById('btn-refresh-voices');
    if (refreshVoicesBtn) {
      refreshVoicesBtn.addEventListener('click', () => {
        const list = window.AppSpeech.refreshVoices();
        renderVoicePickers();
        showToast(`🎙️ ${list.length} voz(es) em inglês detectada(s) no aparelho.`);
      });
    }

    if (window.AppSpeech && typeof window.AppSpeech.onVoicesUpdated === 'function') {
      window.AppSpeech.onVoicesUpdated(() => renderVoicePickers());
    }
    document.getElementById('select-goal').addEventListener('change', (e) => {
      state.dailyGoal = Number(e.target.value);
      window.AppStorage.save(state);
      renderTopBar();
    });
    document.getElementById('select-rate').addEventListener('change', (e) => {
      state.rate = Number(e.target.value);
      window.AppStorage.save(state);
    });

    const sfxSel = document.getElementById('select-sfx');
    if (sfxSel) {
      sfxSel.addEventListener('change', (e) => {
        state.sfxEnabled = e.target.value === 'on';
        window.AppStorage.save(state);
        if (state.sfxEnabled) sfxCoin();
      });
    }

    // ESCUDO DE OFENSIVA (ATIVADO POR PADRÃO)
    const shieldSel = document.getElementById('select-shield-enabled');
    if (shieldSel) {
      shieldSel.addEventListener('change', (e) => {
        state.shieldEnabled = e.target.value === 'on';
        window.AppStorage.save(state);
        renderTopBar();
        renderSettings();
        showToast(state.shieldEnabled ? '🛡️ Escudo de Ofensiva ativado!' : 'Escudo de Ofensiva desativado.');
      });
    }

    // CARTÃO COMPARTILHÁVEL (ATIVADO POR PADRÃO + BOTÃO DE TESTE/COMPARTILHAR)
    const shareSel = document.getElementById('select-share-enabled');
    if (shareSel) {
      shareSel.addEventListener('change', (e) => {
        state.shareCardEnabled = e.target.value === 'on';
        window.AppStorage.save(state);
        showToast(state.shareCardEnabled ? '📲 Cartão de Conquista ativado!' : 'Cartão de Conquista desativado.');
      });
    }
    const btnShareProgress = document.getElementById('btn-share-progress-card');
    if (btnShareProgress) {
      btnShareProgress.addEventListener('click', openProgressOrLatestMedalCard);
    }

    // REVISÃO ESPAÇADA (ATIVADA POR PADRÃO + BOTÃO REVISAR AGORA)
    const reviewSel = document.getElementById('select-review-enabled');
    if (reviewSel) {
      reviewSel.addEventListener('change', (e) => {
        state.spacedReviewEnabled = e.target.value === 'on';
        window.AppStorage.save(state);
        renderTrail();
        renderSettings();
        showToast(state.spacedReviewEnabled ? '🧠 Revisão Espaçada ativada!' : 'Revisão Espaçada desativada.');
      });
    }
    const btnReviewNow = document.getElementById('btn-start-review-now');
    if (btnReviewNow) {
      btnReviewNow.addEventListener('click', () => {
        const due = getDueReviewScenarios();
        if (due.length) {
          startSpacedReview(due[0]);
          return;
        }
        const completedScens = loadedScenarios.filter((s) => (state.completedLessons[s.id] || 0) >= 5);
        if (completedScens.length) {
          startSpacedReview(completedScens[0]);
        } else if (loadedScenarios.length) {
          startSpacedReview(loadedScenarios[0]);
        } else {
          showToast('Baixe o Nível 1 primeiro para revisar.');
        }
      });
    }

    // RANKING SEMANAL (ATIVADO POR PADRÃO)
    const rankOptSel = document.getElementById('select-ranking-optin');
    if (rankOptSel) {
      rankOptSel.addEventListener('change', (e) => {
        setRankingOptIn(e.target.value === 'on');
      });
    }
    const btnSettingsRank = document.getElementById('btn-settings-open-ranking');
    if (btnSettingsRank) {
      btnSettingsRank.addEventListener('click', openRankingModal);
    }

    // NOTIFICAÇÕES DIÁRIAS (ATIVADAS POR PADRÃO)
    const notifSel = document.getElementById('select-notif-enabled');
    const notifT1 = document.getElementById('input-notif-time-1');
    const notifT2 = document.getElementById('input-notif-time-2');
    const btnSaveNotif = document.getElementById('btn-save-notif');
    const btnTestNotif = document.getElementById('btn-test-notif');
    const notifMsg = document.getElementById('notif-msg');

    async function saveNotificationSettings() {
      const enabled = notifSel ? notifSel.value === 'on' : true;
      const times = [];
      if (notifT1 && notifT1.value) times.push(notifT1.value);
      if (notifT2 && notifT2.value && !times.includes(notifT2.value)) times.push(notifT2.value);
      if (!times.length) times.push('20:00');

      state.notifEnabled = enabled;
      state.notifTimes = times;
      window.AppStorage.save(state);

      if (enabled) {
        const res = await requestAndSyncNotifications(true);
        renderHomeNotifPrompt();
        if (res.ok) {
          sfxCoin();
          if (notifMsg) {
            notifMsg.style.color = '#86efac';
            notifMsg.textContent = `✅ Notificações ativadas para ${times.join(' e ')}!`;
          }
        } else if (notifMsg) {
          notifMsg.style.color = '#fde68a';
          notifMsg.textContent = `⏰ Horários (${times.join(' e ')}) salvos! Permita notificações do FalaFácil nas configurações do Android.`;
        }
      } else {
        if (window.AppCloud && window.AppCloud.getUser()) {
          window.AppCloud.savePushPreferences({ enabled: false, times, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Maputo' });
        }
        renderHomeNotifPrompt();
        if (notifMsg) {
          notifMsg.style.color = '#fde68a';
          notifMsg.textContent = '🔕 Notificações diárias desativadas.';
        }
      }
    }

    if (notifSel) notifSel.addEventListener('change', saveNotificationSettings);
    if (btnSaveNotif) btnSaveNotif.addEventListener('click', saveNotificationSettings);
    if (btnTestNotif) {
      btnTestNotif.addEventListener('click', async () => {
        const auth = await requestAndSyncNotifications(true);
        renderHomeNotifPrompt();
        const name = state.userName ? `, ${state.userName}` : '';
        const body = state.streak > 0
          ? `Hora do treino${name}! Proteja sua ofensiva de 🔥 ${state.streak} dias.`
          : `Hora de praticar 5 minutos de inglês na prática${name}!`;
        const res = auth.ok
          ? await fireDeviceNotification('🔔 FalaFácil — Lembrete Diário', body)
          : { ok: false, reason: 'Permissão de notificação bloqueada no Android.' };

        if (res.ok) {
          sfxCoin();
          if (notifMsg) {
            notifMsg.style.color = '#86efac';
            notifMsg.textContent = '✅ Notificação enviada! Confira na barra do seu celular.';
          }
        } else {
          showToast('🔔 ' + body);
          if (notifMsg) {
            notifMsg.style.color = '#fde68a';
            notifMsg.textContent = '⚠️ ' + res.reason + ' (Exibimos o aviso dentro do app como teste.)';
          }
        }
      });
    }

    // CONTA NA NUVEM (SUPABASE)
    const cloudMsg = document.getElementById('cloud-msg');
    const cloudName = document.getElementById('cloud-name');
    const cloudEmail = document.getElementById('cloud-email');
    const cloudPass = document.getElementById('cloud-password');

    async function handleCloudAuth(mode) {
      const name = cloudName ? (cloudName.value || '').trim() : '';
      const email = (cloudEmail.value || '').trim();
      const pass = cloudPass.value || '';
      if (mode === 'signup' && !name) {
        cloudMsg.style.color = '#fca5a5';
        cloudMsg.textContent = 'Digite seu nome para aparecer no aplicativo.';
        return;
      }
      if (!email || pass.length < 6) {
        cloudMsg.style.color = '#fca5a5';
        cloudMsg.textContent = 'Informe um e-mail válido e senha de pelo menos 6 caracteres.';
        return;
      }
      cloudMsg.style.color = '#fde68a';
      cloudMsg.textContent = mode === 'signup' ? 'Criando conta...' : 'Entrando...';
      try {
        if (mode === 'signup') {
          await window.AppCloud.signUp(email, pass, name);
          state.userName = name;
        } else {
          await window.AppCloud.signIn(email, pass);
          if (name) state.userName = name;
        }

        cloudPass.value = '';
        cloudMsg.style.color = '#fde68a';
        cloudMsg.textContent = 'Sincronizando seu progresso...';
        state = await window.AppCloud.syncNow(state);
        const resolvedName = window.AppCloud.getUserName(state);
        if (resolvedName) state.userName = resolvedName;
        window.AppStorage.save(state, true);
        sfxCoin();
        cloudMsg.style.color = '#86efac';
        cloudMsg.textContent = '✅ Conectado e progresso sincronizado na nuvem!';
        renderTopBar();
        renderTrail();
        renderSettings();
      } catch (err) {
        cloudMsg.style.color = '#fca5a5';
        cloudMsg.textContent = '❌ ' + (err.message || 'Erro ao conectar.');
      }
    }

    const btnSaveProfileName = document.getElementById('btn-save-profile-name');
    const profileNameInput = document.getElementById('cloud-profile-name');
    if (btnSaveProfileName && profileNameInput) {
      btnSaveProfileName.addEventListener('click', () => {
        const newName = (profileNameInput.value || '').trim();
        if (!newName) {
          cloudMsg.style.color = '#fca5a5';
          cloudMsg.textContent = 'Digite um nome antes de salvar.';
          return;
        }
        state.userName = newName;
        window.AppStorage.save(state);
        sfxCoin();
        cloudMsg.style.color = '#86efac';
        cloudMsg.textContent = `✅ Nome salvo como "${newName}"!`;
        renderTrail();
        renderCloudPanel();
      });
    }

    const btnSignIn = document.getElementById('btn-cloud-signin');
    const btnSignUp = document.getElementById('btn-cloud-signup');
    const btnSyncNow = document.getElementById('btn-cloud-sync');
    const btnSignOut = document.getElementById('btn-cloud-signout');

    if (btnSignIn) btnSignIn.addEventListener('click', () => handleCloudAuth('signin'));
    if (btnSignUp) btnSignUp.addEventListener('click', () => handleCloudAuth('signup'));

    if (btnSyncNow) {
      btnSyncNow.addEventListener('click', async () => {
        if (!navigator.onLine) {
          cloudMsg.style.color = '#fca5a5';
          cloudMsg.textContent = '⚠️ Sem internet no momento.';
          return;
        }
        cloudMsg.style.color = '#fde68a';
        cloudMsg.textContent = 'Sincronizando com o Supabase...';
        try {
          state = await window.AppCloud.syncNow(state);
          window.AppStorage.save(state, true);
          sfxCoin();
          cloudMsg.style.color = '#86efac';
          cloudMsg.textContent = `✅ Sincronizado às ${window.AppCloud.getLastSyncText()}!`;
          renderTopBar();
          renderTrail();
          renderSettings();
        } catch (err) {
          cloudMsg.style.color = '#fca5a5';
          cloudMsg.textContent = '❌ Erro ao sincronizar. Verifique sua tabela no Supabase.';
        }
      });
    }

    if (btnSignOut) {
      btnSignOut.addEventListener('click', async () => {
        await window.AppCloud.signOut();
        authBubbleDismissed = false;
        cloudMsg.style.color = '#fde68a';
        cloudMsg.textContent = 'Você saiu da conta. Seu progresso local continua salvo neste aparelho.';
        renderTrail();
        renderCloudPanel();
      });
    }

    // ATUALIZAÇÃO MANUAL SEGURA (mantém todo o progresso salvo no LocalStorage)
    const forceUpdateBtn = document.getElementById('btn-force-update');
    const updateMsg = document.getElementById('update-msg');
    if (forceUpdateBtn) {
      forceUpdateBtn.addEventListener('click', async () => {
        if (!navigator.onLine) {
          updateMsg.style.color = '#fca5a5';
          updateMsg.textContent = '⚠️ Conecte-se à internet para verificar atualizações.';
          return;
        }
        forceUpdateBtn.disabled = true;
        forceUpdateBtn.textContent = 'Atualizando...';
        updateMsg.style.color = '#fde68a';
        updateMsg.textContent = 'Limpando cache antigo e buscando a versão mais nova...';

        try {
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            for (const reg of regs) {
              await reg.update().catch(() => {});
              if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
          }
          for (let lvl = 1; lvl <= window.TOTAL_LEVELS; lvl++) {
            if (window.AppStorage.isLevelDownloaded(lvl)) {
              await downloadLevel(lvl, true, true);
            }
          }
          window.AppStorage.setDataVersion();
          updateMsg.style.color = '#86efac';
          updateMsg.textContent = '✅ Tudo atualizado! Recarregando aplicativo...';
          setTimeout(() => {
            window.location.replace('/?updated=' + Date.now());
          }, 500);
        } catch (err) {
          forceUpdateBtn.disabled = false;
          forceUpdateBtn.textContent = '🔄 Verificar e aplicar atualização agora';
          updateMsg.style.color = '#fca5a5';
          updateMsg.textContent = '⚠️ Erro ao atualizar. Tente novamente.';
        }
      });
    }

    // BACKUP MANUAL (SOMENTE CÓDIGO)
    const backupMsg = document.getElementById('backup-msg');
    document.getElementById('btn-copy-code').addEventListener('click', async () => {
      const code = window.AppStorage.exportBackupCode(state);
      try {
        await navigator.clipboard.writeText(code);
        backupMsg.style.color = '#86efac';
        backupMsg.textContent = '✅ Código copiado! Cole no seu WhatsApp ou notas para guardar.';
      } catch {
        prompt('Copie seu código de backup:', code);
      }
    });

    document.getElementById('btn-restore-code').addEventListener('click', () => {
      const input = document.getElementById('restore-code-input');
      try {
        state = window.AppStorage.importBackupCode(input.value);
        input.value = '';
        backupMsg.style.color = '#86efac';
        backupMsg.textContent = '✅ Progresso restaurado com sucesso!';
        renderTopBar();
        renderTrail();
        renderSettings();
      } catch {
        backupMsg.style.color = '#fca5a5';
        backupMsg.textContent = '❌ Código de backup inválido.';
      }
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (confirm('Tem certeza que deseja apagar todo o seu progresso?')) {
        state = window.AppStorage.reset();
        currentModule = 'iniciante';
        currentLevel = 1;
        renderTopBar();
        renderTrail();
        renderPhrasebook();
        renderSettings();
      }
    });

    // Senha escondida nos Ajustes: 5 toques em "FalaFácil v9.0"
    let devTaps = 0;
    let devTapTimer = null;
    const versionTrigger = document.getElementById('app-version-trigger');
    const devPanel = document.getElementById('dev-unlock-panel');
    const devInput = document.getElementById('dev-password-input');
    const devMsg = document.getElementById('dev-msg');

    versionTrigger.addEventListener('click', () => {
      devTaps++;
      clearTimeout(devTapTimer);
      devTapTimer = setTimeout(() => { devTaps = 0; }, 2000);
      if (devTaps >= 5) {
        devTaps = 0;
        devPanel.classList.toggle('hidden');
        renderDevPanel();
      }
    });

    function tryUnlockDev() {
      const code = (devInput.value || '').trim().toLowerCase();
      if (code === 'falafacil2026') {
        state.unlockAll = true;
        window.AppStorage.save(state);
        devInput.value = '';
        devMsg.style.color = '#86efac';
        devMsg.textContent = `✅ Todos os ${window.TOTAL_SCENARIOS} cenários e ${window.TOTAL_LEVELS} níveis foram desbloqueados para teste!`;
        renderDevPanel();
        renderTrail();
        updateGuidesNavBadge();
      } else {
        devMsg.style.color = '#fca5a5';
        devMsg.textContent = '❌ Senha incorreta.';
      }
    }

    document.getElementById('btn-dev-unlock').addEventListener('click', tryUnlockDev);
    devInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlockDev(); });

    document.getElementById('btn-dev-lock').addEventListener('click', () => {
      state.unlockAll = false;
      window.AppStorage.save(state);
      devMsg.style.color = '#fde68a';
      devMsg.textContent = '🔒 Modo teste desativado. Bloqueio normal restaurado.';
      renderDevPanel();
      renderTrail();
    });
  }

  function renderDevPanel() {
    const devPanel = document.getElementById('dev-unlock-panel');
    const pwRow = document.getElementById('dev-password-row');
    const lockBtn = document.getElementById('btn-dev-lock');
    const statusText = document.getElementById('dev-status-text');

    if (state.unlockAll) {
      devPanel.classList.remove('hidden');
      pwRow.classList.add('hidden');
      lockBtn.classList.remove('hidden');
      statusText.textContent = `Modo Teste ATIVO — todas as ${window.TOTAL_SCENARIOS} lições e ${window.TOTAL_LEVELS} níveis estão liberados.`;
    } else {
      pwRow.classList.remove('hidden');
      lockBtn.classList.add('hidden');
      statusText.textContent = 'Digite a senha para liberar todas as lições e níveis.';
    }
  }

  function renderCloudPanel() {
    const notCfg = document.getElementById('cloud-not-configured');
    const loggedOut = document.getElementById('cloud-logged-out');
    const loggedIn = document.getElementById('cloud-logged-in');
    const nameEl = document.getElementById('cloud-user-name-display');
    const emailEl = document.getElementById('cloud-user-email');
    const profileInput = document.getElementById('cloud-profile-name');
    if (!notCfg || !loggedOut || !loggedIn) return;

    if (!window.AppCloud || !window.AppCloud.isConfigured()) {
      notCfg.classList.remove('hidden');
      loggedOut.classList.add('hidden');
      loggedIn.classList.add('hidden');
      return;
    }

    notCfg.classList.add('hidden');
    const user = window.AppCloud.getUser();
    if (user) {
      loggedOut.classList.add('hidden');
      loggedIn.classList.remove('hidden');
      const displayName = window.AppCloud.getUserName(state);
      if (nameEl) nameEl.textContent = displayName ? `👋 ${displayName}` : 'Aluno FalaFácil';
      if (emailEl) emailEl.textContent = user.email || 'Conta conectada';
      if (profileInput && document.activeElement !== profileInput) {
        profileInput.value = displayName;
      }
    } else {
      loggedOut.classList.remove('hidden');
      loggedIn.classList.add('hidden');
    }
  }

  function renderVoicePickers() {
    if (!window.AppSpeech || typeof window.AppSpeech.getAvailableVoices !== 'function') return;
    const accent = state.accent || 'en-US';
    const { all, female, male } = window.AppSpeech.getAvailableVoices(accent);

    const countEl = document.getElementById('voices-count-label');
    if (countEl) {
      countEl.textContent = all.length
        ? `🎙️ ${all.length} voz(es) em inglês encontrada(s) neste aparelho`
        : '⚠️ Nenhuma voz em inglês listada ainda — toque em Atualizar ou instale abaixo.';
    }

    const fillSelect = (elId, voicesList, currentVal, fallbackLabel) => {
      const sel = document.getElementById(elId);
      if (!sel) return;
      sel.innerHTML = '';
      const autoOpt = document.createElement('option');
      autoOpt.value = '';
      autoOpt.textContent = fallbackLabel;
      sel.appendChild(autoOpt);

      const seen = new Set();
      const ordered = [...voicesList, ...all];
      ordered.forEach((v) => {
        if (!v || seen.has(v.voiceURI)) return;
        seen.add(v.voiceURI);
        const opt = document.createElement('option');
        opt.value = v.voiceURI;
        const cleanName = (v.name || 'Voz').replace(/Microsoft |Google /gi, '').slice(0, 32);
        const langTag = (v.lang || 'en').replace('_', '-');
        opt.textContent = `${cleanName} (${langTag})`;
        sel.appendChild(opt);
      });

      sel.value = currentVal && seen.has(currentVal) ? currentVal : '';
    };

    fillSelect('select-voice-f1', female, state.voiceFemale1, '✨ Automática (Feminina 1)');
    fillSelect('select-voice-f2', female, state.voiceFemale2, '✨ Automática (Feminina 2)');
    fillSelect('select-voice-m1', male, state.voiceMale1, '✨ Automática (Masculina 1)');
    fillSelect('select-voice-m2', male, state.voiceMale2, '✨ Automática (Masculina 2)');

    const stepsEl = document.getElementById('hd-voice-steps');
    const playBtn = document.getElementById('btn-playstore-tts');
    if (stepsEl) {
      const ua = navigator.userAgent || '';
      const isAndroid = /Android/i.test(ua);
      const isIOS = /iPhone|iPad|iPod/i.test(ua);

      if (isAndroid) {
        stepsEl.innerHTML =
          'No <strong>Android</strong>: abra <strong>Configurações → Acessibilidade → Conversão de texto em voz</strong> → toque na engrenagem do <strong>Google</strong> → <strong>Instalar dados de voz → Inglês (EUA)</strong> e baixe os pacotes de alta definição. Depois volte aqui e toque em <strong>🔄 Atualizar</strong>.';
        if (playBtn) playBtn.classList.remove('hidden');
      } else if (isIOS) {
        stepsEl.innerHTML =
          'No <strong>iPhone / iPad</strong>: abra <strong>Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Inglês</strong> e baixe as vozes <strong>Aprimoradas (Enhanced / Siri)</strong>. Depois reabra o app e toque em <strong>🔄 Atualizar</strong>.';
        if (playBtn) playBtn.classList.add('hidden');
      } else {
        stepsEl.innerHTML =
          'No <strong>Windows / PC</strong>: use o <strong>Microsoft Edge</strong> para liberar automaticamente dezenas de vozes <strong>Online (Natural)</strong> gratuitas, ou no Android atualize o app <strong>Vozes do Google</strong> na Play Store.';
        if (playBtn) playBtn.classList.remove('hidden');
      }
    }
  }

  function renderSettings() {
    window.AppStorage.ensureWeeklyCycle(state);
    const completed = Object.values(state.completedLessons).filter((v) => v >= 5).length;
    const lessonStars = Object.values(state.completedLessons).reduce((a, b) => a + Math.min(5, b), 0);
    const bonusStars = Number(state.bonusStars) || 0;
    const totalStars = lessonStars + bonusStars;

    document.getElementById('stat-scenarios').textContent = `${completed}/${window.TOTAL_SCENARIOS}`;
    document.getElementById('stat-stars').textContent = bonusStars > 0
      ? `${totalStars} (+${bonusStars}🔥)`
      : `${lessonStars}/${window.TOTAL_SCENARIOS * 5}`;
    document.getElementById('stat-favs').textContent = state.favorites.length;

    // Escudo de Ofensiva & Bônus
    const shieldEnabled = state.shieldEnabled !== false;
    const shields = Number(state.streakShields) || 0;
    const shieldSel = document.getElementById('select-shield-enabled');
    const shieldPill = document.getElementById('shield-badge-pill');
    const shieldTxt = document.getElementById('shield-status-text');
    if (shieldSel) shieldSel.value = shieldEnabled ? 'on' : 'off';
    if (shieldPill) {
      shieldPill.textContent = !shieldEnabled ? '🛡️ Desativado' : shields > 0 ? `🛡️ ${shields} escudo ativo` : '🛡️ Usado nesta semana';
      shieldPill.classList.toggle('empty', !shieldEnabled || shields <= 0);
    }
    if (shieldTxt) {
      shieldTxt.textContent = !shieldEnabled
        ? 'Modo rígido: se falhar 1 dia, sua ofensiva recomeça do zero.'
        : shields > 0
          ? '1 escudo grátis ativo nesta semana: protege seus dias seguidos se você falhar 1 dia.'
          : 'Escudo já usado nesta semana. Um novo escudo recarrega na segunda-feira!';
    }

    const nextM = window.AppStorage.getNextStreakMilestone(state.streak);
    const curStreak = Number(state.streak) || 0;
    const pctM = Math.min(100, Math.round((curStreak / nextM.days) * 100));
    const mLabel = document.getElementById('streak-milestone-label');
    const mTotal = document.getElementById('streak-bonus-total');
    const mFill = document.getElementById('streak-milestone-fill');
    if (mLabel) mLabel.textContent = `🔥 Próximo bônus: ${curStreak}/${nextM.days} dias (+${nextM.stars} ⭐)`;
    if (mTotal) mTotal.textContent = `+${bonusStars} ⭐ bônus ganhas`;
    if (mFill) mFill.style.width = `${pctM}%`;

    // Cartão Compartilhável
    const shareSel = document.getElementById('select-share-enabled');
    if (shareSel) shareSel.value = state.shareCardEnabled === false ? 'off' : 'on';

    // Revisão Espaçada
    const revSel = document.getElementById('select-review-enabled');
    const revSum = document.getElementById('spaced-review-summary');
    if (revSel) revSel.value = state.spacedReviewEnabled === false ? 'off' : 'on';
    if (revSum) {
      const dueCount = getDueReviewScenarios().length;
      revSum.textContent = state.spacedReviewEnabled === false
        ? 'Avisos de revisão espaçada desativados.'
        : dueCount > 0
          ? `${dueCount} cenário(s) pronto(s) para revisar hoje (ciclo 3 → 7 → 15 → 30d).`
          : 'Ativada! Ciclo automático 3 → 7 → 15 → 30 dias após fechar 5 ⭐.';
    }

    // Ranking Semanal
    const rankLbl = document.getElementById('ranking-week-label');
    if (rankLbl) rankLbl.textContent = `Suas estrelas desta semana (${state.weeklyWeekKey}): ⭐ ${state.weeklyStars || 0}`;
    const rankSel = document.getElementById('select-ranking-optin');
    if (rankSel) rankSel.value = state.rankingOptIn === false ? 'off' : 'on';

    // Notificações Diárias
    const notifSel = document.getElementById('select-notif-enabled');
    const notifT1 = document.getElementById('input-notif-time-1');
    const notifT2 = document.getElementById('input-notif-time-2');
    const times = Array.isArray(state.notifTimes) ? state.notifTimes : ['08:00', '20:00'];
    if (notifSel) notifSel.value = state.notifEnabled === false ? 'off' : 'on';
    if (notifT1 && document.activeElement !== notifT1) notifT1.value = times[0] || '08:00';
    if (notifT2 && document.activeElement !== notifT2) notifT2.value = times[1] || '';

    document.getElementById('select-accent').value = state.accent || 'en-US';
    document.getElementById('select-voice-gender').value = state.voiceGender || 'female';
    const dlgAudioSel = document.getElementById('select-dialogue-audio');
    if (dlgAudioSel) dlgAudioSel.value = state.dialogueAudioEnabled === false ? 'off' : 'on';
    renderVoicePickers();
    document.getElementById('select-goal').value = String(state.dailyGoal);
    document.getElementById('select-rate').value = String(state.rate);
    const sfxSel = document.getElementById('select-sfx');
    if (sfxSel) sfxSel.value = state.sfxEnabled === false ? 'off' : 'on';
    renderMedals();
    renderCloudPanel();
    renderDevPanel();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
