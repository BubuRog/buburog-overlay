// ===== BubuRog Overlay — alertes sonores des événements D4 (v63 : annonces en fr/en/pl/sv) =====
// Sons synthétisés (Web Audio, aucun fichier à fournir) + annonce vocale facultative.
// Le son sort sur la sortie audio par défaut de Windows : si OBS capture l'« Audio du bureau »,
// les viewers l'entendront aussi (c'est voulu ou pas : réglable dans OBS).
(function (root) {
  'use strict';

  const DEFAULTS = {
    enabled: true, volume: 70, voice: false,
    wb: { on: true, lead: 5, atStart: true },
    ht: { on: true, lead: 0, atStart: true, exp: false },
    lg: { on: false, lead: 1, atStart: false }
  };
  const KEY = 'alerts_cfg_v1';

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!s) return JSON.parse(JSON.stringify(DEFAULTS));
      return {
        enabled: s.enabled !== false, volume: +s.volume >= 0 ? +s.volume : DEFAULTS.volume, voice: !!s.voice,
        wb: Object.assign({}, DEFAULTS.wb, s.wb), ht: Object.assign({}, DEFAULTS.ht, s.ht), lg: Object.assign({}, DEFAULTS.lg, s.lg)
      };
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULTS)); }
  }
  let cfg = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }

  // ── Synthèse ──
  let ctx = null;
  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function master(c) {
    const g = c.createGain();
    g.gain.value = Math.pow(cfg.volume / 100, 1.6) * 0.9;
    const comp = c.createDynamicsCompressor();
    g.connect(comp); comp.connect(c.destination);
    return g;
  }
  function tone(c, out, { type = 'sine', f, f2, t0, dur, peak = 0.5, attack = 0.01, filter }) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = o;
    if (filter) {
      const bq = c.createBiquadFilter();
      bq.type = filter.type || 'lowpass';
      bq.frequency.setValueAtTime(filter.f, t0);
      if (filter.f2) bq.frequency.exponentialRampToValueAtTime(filter.f2, t0 + dur);
      bq.Q.value = filter.q || 1;
      o.connect(bq); node = bq;
    }
    node.connect(g); g.connect(out);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(c, out, { t0, dur, peak = 0.3, f = 800, f2 = 3000 }) {
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const bq = c.createBiquadFilter(); bq.type = 'bandpass'; bq.Q.value = 0.8;
    bq.frequency.setValueAtTime(f, t0); bq.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bq); bq.connect(g); g.connect(out); src.start(t0); src.stop(t0 + dur);
  }

  const SOUNDS = {
    // Gong grave : boss mondial
    wb(c, out, t) {
      [0, 1.15].forEach(dt => {
        [[73.4, 0.55], [146.8, 0.25], [220, 0.12], [311, 0.08]].forEach(([f, p]) =>
          tone(c, out, { f, f2: f * 0.985, t0: t + dt, dur: 2.4, peak: p, attack: 0.008 }));
        noise(c, out, { t0: t + dt, dur: 0.18, peak: 0.12, f: 300, f2: 120 });
      });
    },
    // Souffle de flammes montant : Vague infernale
    ht(c, out, t) {
      noise(c, out, { t0: t, dur: 1.4, peak: 0.35, f: 250, f2: 2500 });
      tone(c, out, { type: 'sawtooth', f: 110, f2: 330, t0: t, dur: 1.4, peak: 0.18, attack: 0.3, filter: { f: 300, f2: 1800, q: 4 } });
      tone(c, out, { type: 'sine', f: 659, t0: t + 1.2, dur: 0.9, peak: 0.25 });
    },
    // Cor de guerre : Légion
    lg(c, out, t) {
      [[196, 0, 0.55], [196, 0.6, 0.25], [262, 0.9, 0.9]].forEach(([f, dt, d]) => {
        tone(c, out, { type: 'sawtooth', f, t0: t + dt, dur: d, peak: 0.3, attack: 0.05, filter: { f: 900, q: 1.5 } });
        tone(c, out, { type: 'square', f: f / 2, t0: t + dt, dur: d, peak: 0.08, attack: 0.05, filter: { f: 500 } });
      });
    },
    // Double ping : pré-alerte
    pre(c, out, t) {
      [0, 0.22].forEach(dt => {
        tone(c, out, { f: 1046.5, t0: t + dt, dur: 0.35, peak: 0.35 });
        tone(c, out, { f: 1568, t0: t + dt, dur: 0.25, peak: 0.12 });
      });
    }
  };

  function play(kind) {
    try {
      const c = ac(), out = master(c);
      (SOUNDS[kind] || SOUNDS.pre)(c, out, c.currentTime + 0.05);
    } catch (e) { console.log('[BubuRog alerts] audio error:', e.message); }
  }

  // ── Voix Windows ──
  // Les voix se chargent de façon asynchrone ; on garde la liste à jour.
  let voices = [];
  function loadVoices() { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voices = []; } }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const VOICE_CODES = { fr: 'fr-FR', en: 'en-US', pl: 'pl-PL', sv: 'sv-SE' };
  function findVoice(l) {
    const pre = (VOICE_CODES[l] || 'en-US').slice(0, 2).toLowerCase();
    return voices.find(v => v.lang && v.lang.toLowerCase().startsWith(pre)) || null;
  }
  // Langue réellement utilisable pour l'annonce : celle demandée si Windows a une voix
  // pour elle, sinon l'anglais (toujours présent sur Windows).
  function voiceLang(l) {
    if (!voices.length) loadVoices();
    if (!voices.length || findVoice(l)) return l;
    return findVoice('en') ? 'en' : l;
  }
  function speak(text, l) {
    if (!cfg.voice || !text || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = VOICE_CODES[l] || 'fr-FR';
      const v = findVoice(l);
      if (v) u.voice = v;
      u.volume = Math.min(1, cfg.volume / 100);
      u.rate = 1.05;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  // ── Ordonnanceur ──
  // events : [{ id:'wb'|'ht'|'htx'|'lg', start:unixTs, label:'Azmodan', where:'Pics Brisés' }]
  const fired = new Set();
  let started = false;
  function check(now, events, ui) {
    if (!started) { started = true; markPast(now, events); }
    if (!cfg.enabled) return;
    for (const ev of events) {
      const group = ev.id === 'htx' ? 'ht' : ev.id;
      const c = cfg[group];
      if (!c || !c.on) continue;
      if (ev.id === 'htx' && !cfg.ht.exp) continue;
      const lead = (+c.lead || 0) * 60;
      if (lead > 0) fire(now, ev.start - lead, `${ev.id}:${ev.start}:pre`, () => {
        play('pre');
        const L = voiceLang(ui.lang());
        setTimeout(() => speak(ui.preText(ev, c.lead, L), L), 700);
      });
      if (c.atStart) fire(now, ev.start, `${ev.id}:${ev.start}:start`, () => {
        play(group);
        const L = voiceLang(ui.lang());
        setTimeout(() => speak(ui.startText(ev, L), L), group === 'wb' ? 2600 : 1500);
      });
    }
    if (fired.size > 400) { const a = Array.from(fired).slice(-200); fired.clear(); a.forEach(k => fired.add(k)); }
  }
  // tolérance 20 s : si le PC sort de veille longtemps après, on ne rejoue pas les vieux sons
  function fire(now, at, key, fn) {
    if (fired.has(key)) return;
    if (now >= at && now - at <= 20) { fired.add(key); fn(); }
  }
  function markPast(now, events) {
    for (const ev of events) ['pre', 'start'].forEach(s => {
      const c = cfg[ev.id === 'htx' ? 'ht' : ev.id] || {};
      const at = s === 'pre' ? ev.start - (+c.lead || 0) * 60 : ev.start;
      if (at < now - 1) fired.add(`${ev.id}:${ev.start}:${s}`);
    });
  }

  root.D4Alerts = {
    get cfg() { return cfg; }, save, play, speak, check, voiceLang,
    unlock() { try { ac(); } catch (e) {} }
  };
})(window);
