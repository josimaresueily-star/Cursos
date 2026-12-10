// FalaFácil v11.1 — Efeitos Sonoros Modernos: Marimba & Sino (100% Offline via Web Audio API)
(function () {
  let ctx = null;
  let masterOut = null;
  let reverbSend = null;

  function ensureAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();

      // Compressor suave para evitar distorção em alto-falantes de celular
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.16;

      // Filtro suave para eliminar agudos estridentes
      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.value = 4800;
      warmth.Q.value = 0.6;

      // Reverb/eco de sala bem sutil (feedback delay filtrado)
      const delay = ctx.createDelay(0.4);
      delay.delayTime.value = 0.11;
      const fb = ctx.createGain();
      fb.gain.value = 0.22;
      const wetFilter = ctx.createBiquadFilter();
      wetFilter.type = 'lowpass';
      wetFilter.frequency.value = 2200;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.24;

      delay.connect(wetFilter);
      wetFilter.connect(fb);
      fb.connect(delay);
      wetFilter.connect(wetGain);
      wetGain.connect(comp);

      warmth.connect(comp);
      comp.connect(ctx.destination);

      masterOut = warmth;
      reverbSend = delay;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function isEnabled() {
    try {
      const s = window.AppStorage ? window.AppStorage.load() : { sfxEnabled: true };
      return s.sfxEnabled !== false;
    } catch {
      return true;
    }
  }

  // Nota quente de Marimba (fundamental pura + ataque amadeirado curto)
  function playMarimbaNote(c, time, freq, vol = 0.24, dur = 0.28) {
    const fund = c.createOscillator();
    const over = c.createOscillator();
    const gFund = c.createGain();
    const gOver = c.createGain();

    fund.type = 'sine';
    over.type = 'sine';
    fund.frequency.setValueAtTime(freq, time);
    over.frequency.setValueAtTime(freq * 4, time); // harmônico de barra de marimba

    gFund.gain.setValueAtTime(0.0001, time);
    gFund.gain.exponentialRampToValueAtTime(vol, time + 0.007);
    gFund.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    gOver.gain.setValueAtTime(0.0001, time);
    gOver.gain.exponentialRampToValueAtTime(vol * 0.22, time + 0.004);
    gOver.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    fund.connect(gFund);
    over.connect(gOver);
    gFund.connect(masterOut);
    gFund.connect(reverbSend);
    gOver.connect(masterOut);

    fund.start(time);
    over.start(time);
    fund.stop(time + dur + 0.03);
    over.stop(time + 0.06);
  }

  // Sino cristalino suave para brilho final
  function playSoftBell(c, time, freq, vol = 0.14, dur = 0.55) {
    const osc1 = c.createOscillator();
    const osc2 = c.createOscillator();
    const g1 = c.createGain();
    const g2 = c.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);

    g1.gain.setValueAtTime(0.0001, time);
    g1.gain.exponentialRampToValueAtTime(vol, time + 0.01);
    g1.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.exponentialRampToValueAtTime(vol * 0.25, time + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.55);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(masterOut);
    g1.connect(reverbSend);
    g2.connect(masterOut);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.03);
    osc2.stop(time + dur * 0.6);
  }

  window.AppSfx = {
    // Resposta correta: toque limpo e moderno de Marimba + Sino (G5 -> C6)
    playCoin() {
      if (!isEnabled()) return;
      const c = ensureAudio();
      if (!c) return;
      const now = c.currentTime + 0.01;
      playMarimbaNote(c, now, 783.99, 0.22, 0.22);        // G5
      playMarimbaNote(c, now + 0.085, 1046.50, 0.24, 0.34); // C6
      playSoftBell(c, now + 0.085, 1046.50, 0.10, 0.42);
    },

    // Fim de cada fase (1 a 4) ou Treino Rápido: arpejo ascendente de Marimba & Sino
    playCoinShower() {
      if (!isEnabled()) return;
      const c = ensureAudio();
      if (!c) return;
      const now = c.currentTime + 0.02;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const t = now + i * 0.09;
        playMarimbaNote(c, t, freq, 0.20 + i * 0.015, 0.36);
        if (i >= 2) {
          playSoftBell(c, t, freq * 2, 0.08, 0.55);
        }
      });
      // Brilho harmônico suave no final
      playSoftBell(c, now + 0.34, 1567.98, 0.09, 0.65); // G6 suave
    },

    // Cenário completo (5/5 estrelas) ou Checkpoint aprovado: fanfarra completa Marimba & Sino
    playJackpot() {
      if (!isEnabled()) return;
      const c = ensureAudio();
      if (!c) return;
      const now = c.currentTime + 0.02;
      const seq = [
        { f: 523.25, t: 0.00, v: 0.20 }, // C5
        { f: 659.25, t: 0.08, v: 0.21 }, // E5
        { f: 783.99, t: 0.16, v: 0.22 }, // G5
        { f: 1046.50, t: 0.25, v: 0.25 }, // C6
        { f: 1318.51, t: 0.36, v: 0.24 }  // E6
      ];
      seq.forEach((n) => {
        playMarimbaNote(c, now + n.t, n.f, n.v, 0.44);
      });
      // Acorde luminoso de sino no fechamento
      playSoftBell(c, now + 0.36, 1046.50, 0.12, 0.85);
      playSoftBell(c, now + 0.40, 1318.51, 0.11, 0.85);
      playSoftBell(c, now + 0.44, 1567.98, 0.10, 0.90);
    },

    // Erro: toque amadeirado suave e discreto
    playError() {
      if (!isEnabled()) return;
      const c = ensureAudio();
      if (!c) return;
      const now = c.currentTime + 0.01;
      playMarimbaNote(c, now, 261.63, 0.16, 0.16);       // C4
      playMarimbaNote(c, now + 0.09, 220.00, 0.15, 0.22); // A3
    }
  };
})();
