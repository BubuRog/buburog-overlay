const { app, BrowserWindow, ipcMain, Menu, shell, net } = require('electron');
const path = require('path');

const CLIENT_ID = '939axv0s2apprqw2f21jqsh2zxvcco';
const REDIRECT_URI = 'http://localhost:7878/callback';
const SCOPES = 'chat:read chat:edit user:read:email moderator:read:chatters';

let mainWindow;
let authWindow;
let oauthServer = null;

// ── Cache timers (scraping helltides.com via BrowserWindow cachée) ──
let timerCache = null;          // { spawns: {ts: [{boss, region}]}, fetchedAt }
let timerScrapeInProgress = false;
let scrapeWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 340,
    height: 900,
    minWidth: 260,
    minHeight: 200,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    movable: true,
    skipTaskbar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
      backgroundThrottling: false,              // les alertes doivent sonner même overlay en arrière-plan
      autoplayPolicy: 'no-user-gesture-required' // sons autorisés sans clic préalable
    }
  });

  mainWindow.loadFile('index.html');
  mainWindow.setAlwaysOnTop(true, 'screen-saver');

  mainWindow.on('blur', () => {
    if (!mainWindow.isDestroyed()) mainWindow.setAlwaysOnTop(true, 'screen-saver');
  });
  mainWindow.on('focus', () => {
    if (!mainWindow.isDestroyed()) mainWindow.setAlwaysOnTop(true, 'screen-saver');
  });

  const { screen } = require('electron');
  screen.on('display-added', () => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setAlwaysOnTop(true, 'screen-saver'); });
  screen.on('display-removed', () => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setAlwaysOnTop(true, 'screen-saver'); });
  screen.on('display-metrics-changed', () => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setAlwaysOnTop(true, 'screen-saver'); });

  ipcMain.on('move-window', (e, { dx, dy }) => {
    const [x, y] = mainWindow.getPosition();
    mainWindow.setPosition(x + dx, y + dy);
  });

  ipcMain.on('force-top', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(true, 'screen-saver');
      mainWindow.moveTop();
    }
  });

  mainWindow.webContents.on('context-menu', (e, params) => {
    const menu = Menu.buildFromTemplate([
      { label: '🔍 Inspecter', click: () => mainWindow.webContents.openDevTools({ mode: 'detach' }) },
      { type: 'separator' },
      { label: '📌 Forcer au premier plan', click: () => {
        mainWindow.setAlwaysOnTop(true, 'screen-saver');
        mainWindow.moveTop();
      }},
      { type: 'separator' },
      { label: '❌ Quitter', click: () => app.quit() }
    ]);
    menu.popup();
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

// ── Scraping helltides.com/worldboss via BrowserWindow cachée ──
// La page bloque les requêtes HTTP directes (Cloudflare) mais un vrai Chromium la charge.
// On n'en lit que le texte visible : nom(s) et région(s) des prochains boss mondiaux.
// Les horaires eux-mêmes sont calculés localement (schedule.js), le scrape ne fait que confirmer.
const { parseWorldBossText } = require('./wbscrape.js');

const SCRAPE_SCRIPT = `
(function() {
  try {
    const text = (document.body && document.body.innerText) || '';
    const times = Array.from(document.querySelectorAll('time[datetime]')).slice(0, 60).map(el => {
      let node = el.parentElement, ctx = '';
      for (let i = 0; i < 4 && node; i++) { const t = node.innerText || ''; if (t.length < 400) ctx = t; node = node.parentElement; }
      return { dt: el.getAttribute('datetime'), ctx };
    });
    return JSON.stringify({ text: text.substring(0, 20000), times });
  } catch (e) { return JSON.stringify({ error: e.message }); }
})()
`;

function scrapeHelltides() {
  return new Promise((resolve) => {
    if (timerScrapeInProgress) { resolve(null); return; }
    timerScrapeInProgress = true;
    if (scrapeWindow && !scrapeWindow.isDestroyed()) { try { scrapeWindow.destroy(); } catch (e) {} }

    const win = new BrowserWindow({
      show: false, width: 1280, height: 800,
      webPreferences: { contextIsolation: true, nodeIntegration: false, webSecurity: true, backgroundThrottling: false }
    });
    win.webContents.setAudioMuted(true);
    scrapeWindow = win;

    let settled = false;
    const finish = (data) => {
      if (settled) return;
      settled = true;
      timerScrapeInProgress = false;
      clearTimeout(timeout);
      if (!win.isDestroyed()) { try { win.destroy(); } catch (e) {} }
      scrapeWindow = null;
      resolve(data);
    };
    const timeout = setTimeout(() => { console.log('[BubuRog scrape] Timeout'); finish(null); }, 35000);

    win.webContents.on('did-fail-load', (e, code, desc, url, isMainFrame) => {
      if (isMainFrame === false) return;
      console.log('[BubuRog scrape] Load failed:', code, desc);
      finish(null);
    });

    // Attendre que la liste des boss soit affichée (hydratation React), 15 essais max
    win.webContents.on('did-finish-load', () => {
      let tries = 0;
      const poll = async () => {
        if (settled || win.isDestroyed()) return;
        tries++;
        try {
          const raw = JSON.parse(await win.webContents.executeJavaScript(SCRAPE_SCRIPT));
          const parsed = parseWorldBossText(raw.text || '');
          // Complément : éléments <time datetime> éventuels
          for (const t of (raw.times || [])) {
            const ts = Math.floor(new Date(t.dt).getTime() / 1000);
            if (!isNaN(ts) && !parsed[ts]) {
              const fromCtx = parseWorldBossText(new Date(ts * 1000).toLocaleString('en-US') + '\n' + (t.ctx || ''));
              Object.assign(parsed, fromCtx);
            }
          }
          if (Object.keys(parsed).length || tries >= 15) {
            console.log('[BubuRog scrape] spawns lus:', Object.keys(parsed).length);
            finish({ spawns: parsed });
            return;
          }
        } catch (e) {
          console.log('[BubuRog scrape] executeJavaScript error:', e.message);
          if (tries >= 15) { finish(null); return; }
        }
        setTimeout(poll, 1000);
      };
      setTimeout(poll, 1500);
    });

    win.loadURL('https://helltides.com/worldboss', {
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    });
  });
}

// Handler IPC : cache 10 min (les noms sont publiés ~1h avant le spawn), sinon nouveau scrape
ipcMain.handle('fetch-timer-data', async (e, opts) => {
  const now = Math.floor(Date.now() / 1000);
  const CACHE_TTL = 10 * 60;
  const force = opts && opts.force;
  if (!force && timerCache && (now - timerCache.fetchedAt) < CACHE_TTL) {
    return { ok: true, source: 'cache', data: timerCache };
  }
  const raw = await scrapeHelltides();
  if (!raw || !raw.spawns) {
    // garder l'ancien cache s'il existe (les noms restent valables)
    if (timerCache) return { ok: true, source: 'cache', data: timerCache };
    return { ok: false, source: 'fallback' };
  }
  timerCache = { spawns: raw.spawns, fetchedAt: now };
  return { ok: true, source: 'scrape', data: timerCache };
});

// ── OAuth Twitch ──
ipcMain.handle('start-oauth', async (e, uiLang) => {
  const I18N = require('./i18n.js');
  const L = I18N.LANGS.includes(uiLang) ? uiLang : 'fr';
  const tx = k => I18N.tl(L, k).replace(/[<>&`$\\]/g, '').replace(/'/g, '’');
  if (oauthServer) {
    try { oauthServer.close(); } catch(e) {}
    oauthServer = null;
  }
  if (authWindow && !authWindow.isDestroyed()) {
    try { authWindow.close(); } catch(e) {}
    authWindow = null;
  }

  return new Promise((resolve) => {
    const http = require('http');
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, 'http://localhost:7878');

      if (url.pathname === '/callback') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!DOCTYPE html>
<html lang="${L}">
<head><meta charset="utf-8"><title>${tx('oauthTitle')}</title></head>
<body style="background:#0e0e10;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;flex-direction:column;gap:16px">
  <div id="msg">${tx('oauthWait')}</div>
  <script>
    try {
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const token = params.get('access_token');
      if (token) {
        document.getElementById('msg').innerHTML = '<h2>${tx('oauthOk')}</h2><p>${tx('oauthOkSub')}</p>';
        fetch('/token?t=' + encodeURIComponent(token)).catch(() => {});
      } else {
        document.getElementById('msg').innerHTML = '<h2>${tx('oauthErr')}</h2><p>${tx('oauthErrSub')}</p>';
      }
    } catch(e) {
      document.getElementById('msg').innerHTML = '<h2>${tx('oauthErr')}</h2><pre>' + e.message + '</pre>';
    }
  </script>
</body>
</html>`);

      } else if (url.pathname === '/token') {
        const token = url.searchParams.get('t');
        res.writeHead(200, { 'Access-Control-Allow-Origin': '*' });
        res.end('OK');
        try { server.close(); } catch(e) {}
        oauthServer = null;
        if (authWindow && !authWindow.isDestroyed()) {
          setTimeout(() => { try { authWindow.close(); } catch(e) {} }, 600);
        }
        resolve({ token });

      } else {
        res.writeHead(404);
        res.end();
      }
    });

    server.on('error', (err) => {
      oauthServer = null;
      if (err.code === 'EADDRINUSE') {
        setTimeout(() => {
          const s2 = http.createServer(server._events.request);
          oauthServer = s2;
          s2.on('error', (e2) => {
            oauthServer = null;
            resolve({ error: 'Port 7878 toujours occupé: ' + e2.message });
          });
          s2.listen(7878, '127.0.0.1', () => { openAuthBrowser(resolve, s2); });
        }, 900);
      } else {
        resolve({ error: 'Erreur serveur: ' + err.message });
      }
    });

    oauthServer = server;
    server.listen(7878, '127.0.0.1', () => { openAuthBrowser(resolve, server); });
  });
});

function openAuthBrowser(resolve, server) {
  const authUrl = `https://id.twitch.tv/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=token&scope=${encodeURIComponent(SCOPES)}&force_verify=true`;
  shell.openExternal(authUrl);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.executeJavaScript(`
      (function() {
        const el = document.getElementById('auth-status');
        if (el) { el.textContent = '🔐 Navigateur ouvert — connecte-toi sur Twitch...'; el.style.color = '#9147ff'; }
      })();
    `).catch(() => {});
  }
}
