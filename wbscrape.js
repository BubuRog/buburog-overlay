// ===== Lecture de la page helltides.com/worldboss =====
// La page liste les prochains spawns sous la forme :
//   12/12/2026 6:00 PM      (ou 12/12/2026 18:00 selon la langue du système)
//   Ashava
//   in Kehjistan
//   Avarice in Nahantu      (2e boss éventuel)
// On aligne chaque horaire lu sur la grille officielle des spawns (3h30) pour ne garder
// que des correspondances sûres. Résultat : { [unixTs]: [{boss, region}, ...] }
'use strict';
const S = require('./schedule.js');

const DT_RE = /(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{2,4})[,\s]+(?:à\s*)?(\d{1,2})[:h](\d{2})(?::\d{2})?\s*([AaPp]\.?\s?[Mm]\.?)?/;

function candidateTimestamps(m) {
  let [, a, b, c, hh, mi, ap] = m;
  a = +a; b = +b; c = +c; hh = +hh; mi = +mi;
  if (ap) {
    const pm = /p/i.test(ap);
    if (hh === 12) hh = pm ? 12 : 0; else if (pm) hh += 12;
  }
  const out = [];
  const push = (y, mo, d) => {
    if (y < 100) y += 2000;
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return;
    const dt = new Date(y, mo - 1, d, hh, mi, 0, 0); // heure locale du PC (= celle de la page)
    if (!isNaN(dt)) out.push(Math.floor(dt.getTime() / 1000));
  };
  if (a > 31) push(a, b, c);          // AAAA/MM/JJ
  else { push(c, a, b); push(c, b, a); } // MM/JJ/AAAA ou JJ/MM/AAAA
  return out;
}

function snapToSpawn(ts) {
  const s = S.wbSpawnAtOrBefore(ts + 120);
  return Math.abs(ts - s) <= 120 ? s : null;
}

// Lit "Boss" / "in Région" / "Boss in Région" dans les lignes qui suivent un horaire
function readBosses(lines) {
  const out = [];
  let pending = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const boss = S.normBoss(line);
    const region = S.normRegion(line);
    if (boss && region) { if (pending) out.push(pending); out.push({ boss, region }); pending = null; continue; }
    if (boss) { if (pending) out.push(pending); pending = { boss, region: null }; continue; }
    if (region && /^(in|en|à|au|dans)\b/i.test(line) && pending) { pending.region = region; out.push(pending); pending = null; continue; }
  }
  if (pending) out.push(pending);
  return out;
}

function parseWorldBossText(text, nowSec) {
  const now = nowSec || Math.floor(Date.now() / 1000);
  const result = {};
  if (!text) return result;
  const lines = String(text).split(/\r?\n/);
  const marks = [];
  lines.forEach((l, i) => { const m = l.match(DT_RE); if (m) marks.push({ i, m }); });
  for (let k = 0; k < marks.length; k++) {
    const { i, m } = marks[k];
    const end = k + 1 < marks.length ? marks[k + 1].i : Math.min(lines.length, i + 8);
    // texte restant sur la ligne de l'horaire + lignes suivantes
    const rest = [lines[i].slice(lines[i].indexOf(m[0]) + m[0].length)].concat(lines.slice(i + 1, end));
    // ignore la FAQ et le reste de la page
    const stop = rest.findIndex(l => /FAQ|How often|What kind of loot/i.test(l));
    const block = stop >= 0 ? rest.slice(0, stop) : rest;
    const bosses = readBosses(block);
    if (!bosses.length) continue;
    let spawn = null;
    for (const ts of candidateTimestamps(m)) {
      const s = snapToSpawn(ts);
      if (s && s > now - S.WB_DURATION - 60 && s < now + 4 * 86400) { spawn = s; break; }
    }
    if (spawn && !result[spawn]) result[spawn] = bosses.slice(0, 3);
  }
  return result;
}

module.exports = { parseWorldBossText, readBosses, candidateTimestamps };
