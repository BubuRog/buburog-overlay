// ===== BubuRog Overlay — moteur des timers Diablo IV (v61, Saison 16 « Tyrael's Gambit ») =====
// Toutes les heures sont calculées en UTC à partir de règles connues ; le scrape helltides.com
// ne sert qu'à confirmer le nom et la région du boss mondial.
//
// Règles (vérifiées le 2026-12-12) :
//  • Boss mondial : toutes les 3h30 (patch 1.2.0), spawns où (unix mod 12600) = 10800,
//    fenêtre de 15 min. Une fois sur quatre ((unix mod 50400) = 10800) un 2e boss apparaît
//    dans une zone d'extension (Nahantu ou Skovos).
//    Rotation observée sur 15 spawns (4 boss, la plupart deux fois de suite), ancrée au
//    2026-12-01 19:30 UTC. C'est une prévision : le jeu (et helltides.com) font foi.
//  • Vague infernale (zones de base) : chaque heure de :00 à :55 (patch 1.3.0 / 3.3.0).
//    Région tournante Pics Brisés → Scosglen → Steppes Arides → Kehjistan → Hawezar (prévision).
//  • Vague infernale Nahantu/Skovos : de :30 à :25, une heure sur deux (17:30, 19:30… UTC).
//  • Légion : toutes les 25 min (patch 1.2.0), départs où (unix mod 1500) = 1200, ~4 min.
//    Légion d'extension en parallèle, ordre fixe de 4 sites (prévision).
(function (root) {
  'use strict';

  const WB_CYCLE = 210 * 60;          // 12600 s
  const WB_PHASE = 10800;
  const WB_DURATION = 15 * 60;        // 900 s
  const WB_DOUBLE_PERIOD = WB_CYCLE * 4; // 50400 s
  const WB_ORDER = [
    'Ashava', 'Azmodan', 'Azmodan', 'Wandering Death', 'Wandering Death', 'Avarice', 'Avarice',
    'Ashava', 'Ashava', 'Azmodan', 'Azmodan', 'Wandering Death', 'Wandering Death', 'Avarice', 'Ashava'
  ];
  const WB_PIN = Date.UTC(2026, 11, 1, 19, 30) / 1000; // position 0 de WB_ORDER

  const HT_CYCLE = 3600, HT_ACTIVE = 55 * 60;
  const HT_REGIONS = ['Fractured Peaks', 'Scosglen', 'Dry Steppes', 'Kehjistan', 'Hawezar'];
  const HT_PIN = Date.UTC(2026, 11, 1, 18, 0) / 1000, HT_PIN_POS = 1;
  const HTX_CYCLE = 7200, HTX_ACTIVE = 55 * 60;
  const HTX_ANCHOR = Date.UTC(2026, 11, 1, 17, 30) / 1000;

  const LG_CYCLE = 25 * 60, LG_PHASE = 1200, LG_ACTIVE = 4 * 60;
  const LGX_ORDER = ['Siege of Chakhir Ruins', 'Of Souls and Spirits', 'Cosmic Archives', 'Pirate Invasion'];
  const LGX_PIN = Date.UTC(2026, 9, 24, 22, 0) / 1000;

  const BOSS_FULL = {
    'Ashava': 'Ashava the Pestilent', 'Avarice': 'Avarice, the Gold Cursed',
    'Wandering Death': 'Wandering Death, Death Given Life', 'Azmodan': 'Azmodan'
  };
  const NAMES = {
    fr: {
      'Wandering Death': 'Mort Errante', 'Ashava': 'Ashava', 'Avarice': 'Avarice', 'Azmodan': 'Azmodan',
      'Fractured Peaks': 'Pics Brisés', 'Scosglen': 'Scosglen', 'Dry Steppes': 'Steppes Arides',
      'Kehjistan': 'Kehjistan', 'Hawezar': 'Hawezar', 'Nahantu': 'Nahantu', 'Skovos': 'Skovos'
    },
    en: {},
    // Traduction officielle polonaise de Diablo IV (régions). Les noms des boss et des
    // autres régions restent identiques. Le jeu n'existe pas en suédois : noms anglais.
    pl: { 'Fractured Peaks': 'Strzaskane Szczyty', 'Dry Steppes': 'Suche Stepy' },
    sv: {}
  };
  const ARENAS = {
    'Fractured Peaks': 'The Crucible', 'Scosglen': 'Caen Adar', 'Dry Steppes': 'Saraan Caldera',
    'Hawezar': 'Fields of Desecration', 'Kehjistan': 'Seared Basin', 'Nahantu': 'The Cauldron',
    'Skovos': "Hatred's Mortar"
  };
  const BOSS_KEYS = Object.keys(BOSS_FULL);
  const REGION_KEYS = HT_REGIONS.concat(['Nahantu', 'Skovos']);

  const mod = (a, n) => ((a % n) + n) % n;
  function tr(lang, key) { return (NAMES[lang] && NAMES[lang][key]) || key; }

  // Normalise un nom lu sur le web ("Ashava the Pestilent", "Avarice, the Gold Cursed"...)
  function normBoss(s) {
    if (!s) return null;
    const l = String(s).toLowerCase();
    for (const k of BOSS_KEYS) if (l.includes(k.toLowerCase())) return k;
    return null;
  }
  function normRegion(s) {
    if (!s) return null;
    const l = String(s).toLowerCase();
    for (const k of REGION_KEYS) if (l.includes(k.toLowerCase())) return k;
    return null;
  }

  // ── Boss mondial ──
  function wbSpawnAtOrBefore(now) { return now - mod(now - WB_PHASE, WB_CYCLE); }
  function wbPredictedBoss(ts) { return WB_ORDER[mod(Math.floor((ts - WB_PIN) / WB_CYCLE), WB_ORDER.length)]; }
  function wbIsDouble(ts) { return mod(ts, WB_DOUBLE_PERIOD) === WB_PHASE; }

  // scraped : { [ts]: [{boss, region}, ...] } (facultatif)
  function wbSpawn(ts, scraped) {
    const s = scraped && scraped[ts];
    if (s && s.length && s[0].boss) {
      return { ts, confirmed: true, double: s.length > 1, bosses: s.map(b => ({ boss: b.boss, region: b.region || null })) };
    }
    const bosses = [{ boss: wbPredictedBoss(ts), region: null }];
    const dbl = wbIsDouble(ts);
    if (dbl) bosses.push({ boss: null, region: null, expansion: true });
    return { ts, confirmed: false, double: dbl, bosses };
  }
  function wbInfo(now, scraped) {
    const last = wbSpawnAtOrBefore(now);
    if (now - last < WB_DURATION) {
      return Object.assign(wbSpawn(last, scraped), { active: true, secs: last + WB_DURATION - now, total: WB_DURATION });
    }
    const next = last + WB_CYCLE;
    return Object.assign(wbSpawn(next, scraped), { active: false, secs: next - now, total: WB_CYCLE - WB_DURATION });
  }
  function wbUpcoming(now, count, scraped) {
    const out = [];
    let ts = wbSpawnAtOrBefore(now) + WB_CYCLE;
    for (let i = 0; i < count; i++, ts += WB_CYCLE) out.push(wbSpawn(ts, scraped));
    return out;
  }

  // ── Vague infernale (zones de base) ──
  function htRegion(hourStart) { return HT_REGIONS[mod(HT_PIN_POS + Math.round((hourStart - HT_PIN) / HT_CYCLE), HT_REGIONS.length)]; }
  function htInfo(now) {
    const start = now - mod(now, HT_CYCLE);
    if (now - start < HT_ACTIVE) return { active: true, secs: start + HT_ACTIVE - now, total: HT_ACTIVE, start, region: htRegion(start) };
    const next = start + HT_CYCLE;
    return { active: false, secs: next - now, total: HT_CYCLE - HT_ACTIVE, start: next, region: htRegion(next) };
  }
  // ── Vague infernale Nahantu / Skovos ──
  function htxInfo(now) {
    const start = now - mod(now - HTX_ANCHOR, HTX_CYCLE);
    if (now - start < HTX_ACTIVE) return { active: true, secs: start + HTX_ACTIVE - now, total: HTX_ACTIVE, start };
    const next = start + HTX_CYCLE;
    return { active: false, secs: next - now, total: HTX_CYCLE - HTX_ACTIVE, start: next };
  }

  // ── Légion ──
  function lgExpansionSite(ts) { return LGX_ORDER[mod(Math.round((ts - LGX_PIN) / LG_CYCLE), LGX_ORDER.length)]; }
  function lgInfo(now) {
    const start = now - mod(now - LG_PHASE, LG_CYCLE);
    if (now - start < LG_ACTIVE) return { active: true, secs: start + LG_ACTIVE - now, total: LG_ACTIVE, start, expSite: lgExpansionSite(start) };
    const next = start + LG_CYCLE;
    return { active: false, secs: next - now, total: LG_CYCLE - LG_ACTIVE, start: next, expSite: lgExpansionSite(next) };
  }

  const api = {
    WB_CYCLE, WB_PHASE, WB_DURATION, WB_ORDER, HT_CYCLE, HT_ACTIVE, HTX_CYCLE, HTX_ACTIVE,
    LG_CYCLE, LG_ACTIVE, ARENAS, BOSS_FULL,
    tr, normBoss, normRegion, wbSpawnAtOrBefore, wbPredictedBoss, wbIsDouble, wbSpawn, wbInfo, wbUpcoming,
    htRegion, htInfo, htxInfo, lgInfo, lgExpansionSite
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.D4S = api;
})(typeof window !== 'undefined' ? window : globalThis);
