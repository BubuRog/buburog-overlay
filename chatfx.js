// ===== BubuRog Overlay — rendu du chat Twitch (v62) =====
// Emotes Twitch (via le tag IRC « emotes »), 7TV, BTTV, FFZ ; vrais badges Twitch ;
// couleur des pseudos ; messages /me en italique.
(function (root) {
  'use strict';

  const state = {
    roomId: null,
    loadedAt: 0,
    third: new Map(),     // nom -> { url, src, zw }   (7TV / BTTV / FFZ)
    twitchNames: new Map(), // nom -> url (emotes Twitch globales + chaîne : pour tes propres messages)
    badges: new Map(),    // "set/version" -> { url, title }
    counts: { '7tv': 0, bttv: 0, ffz: 0, twitch: 0, badges: 0 }
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const twitchEmoteUrl = id => `https://static-cdn.jtvnw.net/emoticons/v2/${id}/default/dark/2.0`;

  async function getJSON(url, opts) {
    const r = await fetch(url, Object.assign({ signal: AbortSignal.timeout(10000) }, opts || {}));
    if (!r.ok) throw new Error(url + ' → ' + r.status);
    return r.json();
  }
  const settle = p => p.then(v => v, e => { console.log('[BubuRog chatfx]', e.message); return null; });

  // ── Chargement des emotes tierces et des badges ──
  async function load(roomId, auth) {
    if (!roomId) return;
    if (state.roomId === roomId && Date.now() - state.loadedAt < 30 * 60 * 1000) return;
    state.roomId = roomId; state.loadedAt = Date.now();
    const third = new Map();
    const add = (name, url, src, zw) => { if (name && url && !third.has(name)) third.set(name, { url, src, zw: !!zw }); };

    const [stvG, stvC, btG, btC, ffG, ffC] = await Promise.all([
      settle(getJSON('https://7tv.io/v3/emote-sets/global')),
      settle(getJSON(`https://7tv.io/v3/users/twitch/${roomId}`)),
      settle(getJSON('https://api.betterttv.net/3/cached/emotes/global')),
      settle(getJSON(`https://api.betterttv.net/3/cached/users/twitch/${roomId}`)),
      settle(getJSON('https://api.frankerfacez.com/v1/set/3')),
      settle(getJSON(`https://api.frankerfacez.com/v1/room/id/${roomId}`))
    ]);
    // Priorité : emotes de la chaîne avant les globales (7TV > BTTV > FFZ)
    const stv = (list) => (list || []).forEach(e => {
      const h = e.data && e.data.host; if (!h) return;
      add(e.name, 'https:' + h.url + '/2x.webp', '7tv', (e.flags & 1) === 1 || ((e.data.flags || 0) & 256) === 256);
    });
    const bttv = (list) => (list || []).forEach(e => add(e.code, `https://cdn.betterttv.net/emote/${e.id}/2x.webp`, 'bttv'));
    const ffz = (sets) => Object.values(sets || {}).forEach(s => (s.emoticons || []).forEach(e => {
      const u = (e.animated && (e.animated['2'] || e.animated['1'])) || e.urls['2'] || e.urls['1'];
      add(e.name, u && (u.startsWith('http') ? u : 'https:' + u), 'ffz');
    }));
    stv(stvC && stvC.emote_set && stvC.emote_set.emotes);
    bttv(btC && [].concat(btC.channelEmotes || [], btC.sharedEmotes || []));
    ffz(ffC && ffC.sets);
    stv(stvG && stvG.emotes);
    bttv(btG);
    ffz(ffG && ffG.set ? { g: ffG.set } : null);
    state.third = third;
    state.counts['7tv'] = [...third.values()].filter(e => e.src === '7tv').length;
    state.counts.bttv = [...third.values()].filter(e => e.src === 'bttv').length;
    state.counts.ffz = [...third.values()].filter(e => e.src === 'ffz').length;

    // Badges + emotes Twitch par leur nom : nécessite ta connexion Twitch (pas en mode invité)
    if (auth && auth.token && auth.clientId) {
      const h = { headers: { 'Authorization': `Bearer ${auth.token}`, 'Client-Id': auth.clientId } };
      const [bg, bc, eg, ec] = await Promise.all([
        settle(getJSON('https://api.twitch.tv/helix/chat/badges/global', h)),
        settle(getJSON(`https://api.twitch.tv/helix/chat/badges?broadcaster_id=${roomId}`, h)),
        settle(getJSON('https://api.twitch.tv/helix/chat/emotes/global', h)),
        settle(getJSON(`https://api.twitch.tv/helix/chat/emotes?broadcaster_id=${roomId}`, h))
      ]);
      const badges = new Map();
      [bg, bc].forEach(r => (r && r.data || []).forEach(set => (set.versions || []).forEach(v =>
        badges.set(set.set_id + '/' + v.id, { url: v.image_url_2x || v.image_url_1x, title: v.title || set.set_id }))));
      if (badges.size) state.badges = badges;
      const names = new Map();
      [ec, eg].forEach(r => (r && r.data || []).forEach(e => { if (!names.has(e.name)) names.set(e.name, twitchEmoteUrl(e.id)); }));
      state.twitchNames = names;
      state.counts.badges = state.badges.size; state.counts.twitch = names.size;
    }
    console.log('[BubuRog chatfx] chargé pour', roomId, state.counts);
  }

  // ── Emotes Twitch d'un message : tag "emotes" = "id:début-fin,début-fin/id2:..." ──
  function twitchEmotesFromTag(text, tag) {
    const map = new Map();
    if (!tag) return map;
    const cps = Array.from(text); // Twitch compte en caractères Unicode
    for (const part of tag.split('/')) {
      const [id, ranges] = part.split(':');
      if (!id || !ranges) continue;
      const [a, b] = ranges.split(',')[0].split('-').map(Number);
      let name = cps.slice(a, b + 1).join('');
      if (/\s/.test(name) || !name) name = text.slice(a, b + 1); // repli si décalage
      if (name && !/\s/.test(name)) map.set(name, twitchEmoteUrl(id));
    }
    return map;
  }

  // ── Texte → HTML ──
  function render(text, tags, opts) {
    let isAction = false;
    const m = /^\u0001ACTION (.*)\u0001?$/.exec(text);
    if (m) { isAction = true; text = m[1].replace(/\u0001$/, ''); }
    const tw = twitchEmotesFromTag(text, tags && tags.emotes);
    const useNames = opts && opts.own; // tes messages envoyés depuis l'overlay n'ont pas de tag emotes
    const parts = text.split(/(\s+)/);
    let html = '', count = 0, words = 0;
    for (const p of parts) {
      if (!p) continue;
      if (/^\s+$/.test(p)) { html += ' '; continue; }
      words++;
      let url = tw.get(p), src = 'twitch', zw = false;
      if (!url && useNames) url = state.twitchNames.get(p);
      if (!url) { const e = state.third.get(p); if (e) { url = e.url; src = e.src; zw = e.zw; } }
      if (url) {
        count++;
        html += `<img class="chat-emote${zw ? ' zw' : ''}" src="${esc(url)}" alt="${esc(p)}" title="${esc(p)}${src !== 'twitch' ? ' (' + src.toUpperCase() + ')' : ''}" loading="lazy">`;
      } else html += esc(p);
    }
    return { html, isAction, emoteOnly: count > 0 && count === words };
  }

  // ── Badges ──
  const FALLBACK = { broadcaster: '📺', moderator: '⚔', vip: '✦', subscriber: '⭐', founder: '⭐', premium: '👑', partner: '✔' };
  function badges(tags) {
    const str = (tags && tags.badges) || '';
    if (!str) return '';
    let out = '';
    for (const b of str.split(',')) {
      if (!b) continue;
      const info = state.badges.get(b);
      if (info) out += `<img class="chat-badge" src="${esc(info.url)}" alt="" title="${esc(info.title)}">`;
      else { const f = FALLBACK[b.split('/')[0]]; if (f) out += `<span class="chat-badge-emoji">${f}</span>`; }
    }
    return out;
  }

  // ── Couleur du pseudo ──
  const DEFAULT_COLORS = ['#FF0000', '#0000FF', '#008000', '#B22222', '#FF7F50', '#9ACD32', '#FF4500', '#2E8B57',
    '#DAA520', '#D2691E', '#5F9EA0', '#1E90FF', '#FF69B4', '#8A2BE2', '#00FF7F'];
  function nameColor(tags, login) {
    let c = tags && tags.color;
    if (!c || !/^#[0-9a-f]{6}$/i.test(c)) {
      let h = 0; for (const ch of String(login || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      c = DEFAULT_COLORS[h % DEFAULT_COLORS.length];
    }
    // Éclaircir les couleurs trop sombres pour le fond noir de l'overlay
    let r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (lum < 0.45) {
      const k = Math.min(0.75, (0.45 - lum) / 0.45 + 0.2);
      r = Math.round(r + (255 - r) * k); g = Math.round(g + (255 - g) * k); b = Math.round(b + (255 - b) * k);
    }
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  // Valeurs de tags IRC échappées (\s = espace, \: = ;, ...)
  function unescapeTag(v) {
    return String(v || '').replace(/\\(.)/g, (m, c) => ({ s: ' ', ':': ';', '\\': '\\', r: '\r', n: '\n' }[c] ?? c));
  }

  root.ChatFX = { load, render, badges, nameColor, unescapeTag, state };
})(window);
