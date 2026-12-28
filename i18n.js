// ===== BubuRog Overlay — traductions (v63) =====
// Langues : français, anglais, polonais, suédois.
// Noms du jeu : le polonais reprend la traduction officielle de Diablo IV ;
// le jeu n'existant pas en suédois, l'interface suédoise garde les noms anglais du jeu
// (World Boss, Helltide…), comme les joueurs suédois les voient en jeu.
(function (root) {
  'use strict';

  const LANGS = ['fr', 'en', 'pl', 'sv'];
  const LABELS = { fr: 'FR', en: 'EN', pl: 'PL', sv: 'SV' };
  const NATIVE = { fr: 'Français', en: 'English', pl: 'Polski', sv: 'Svenska' };
  const LOCALES = { fr: 'fr-FR', en: 'en-GB', pl: 'pl-PL', sv: 'sv-SE' };
  const VOICES = { fr: 'fr-FR', en: 'en-US', pl: 'pl-PL', sv: 'sv-SE' };

  // Pluriel polonais : 1 minutę, 2–4 minuty, 5+ minut (12–14 : minut)
  function plMin(n) {
    if (n === 1) return 'minutę';
    const u = n % 10, d = n % 100;
    return (u >= 2 && u <= 4 && !(d >= 12 && d <= 14)) ? 'minuty' : 'minut';
  }

  const STRINGS = {
    fr: {
      timerPanel: 'D4 ÉVÉNEMENTS', chatPanel: 'LIVE',
      wbName: 'Boss Mondial', htName: 'Vague Infernale', lgName: 'Légion', htxName: 'Vague · Extension',
      active: 'En cours — fin dans', nextWb: 'Prochain dans', nextHt: 'Prochaine dans', nextLg: 'Prochaine dans',
      pred: 'prévu', seeMap: 'voir la carte', ext: 'Ext.', or: 'ou', and: ' et ', wb2: '2ᵉ',
      wbSpoken: 'Boss mondial', htSpoken: 'Vague infernale', lgSpoken: 'Légion',
      inMin: n => `dans ${n} minute${n > 1 ? 's' : ''}`, now: 'maintenant',
      loading: 'Chargement...', adText: 'Publicité en cours...',
      toggleWb: '💀 Boss', toggleHt: '🔥 Vague', toggleLg: '👹 Légion',
      apiStatus: 'Statut des timers', langTitle: 'Langue (clic : changer)', refresh: 'Rafraîchir',
      badgeOk: 'Noms et régions des boss confirmés par helltides.com',
      badgeFail: 'helltides.com injoignable : horaires exacts, noms de boss = prévision',
      wbPredTip: 'Nom du boss = prévision ; la carte en jeu affiche le boss et l\'arène ~1h avant.',
      htTip: 'Région issue de la rotation observée ; vérifie sur la carte en jeu.',
      lgTip: 'Site de base : marqué sur la carte peu avant.\nLégion d\'extension (prévision) : ',
      // Accueil
      authIntro: 'Connecte-toi avec Twitch pour accéder à toutes les fonctionnalités de l\'overlay.',
      authLogin: 'Se connecter avec Twitch', authGuest: '⚔ Mode invité (buburog)',
      authOpening: '🔄 Ouverture du navigateur...', authTokenOk: '✅ Token reçu, vérification...',
      authTokenBad: '❌ Token invalide', authCancelled: 'Annulé', authError: '❌ Erreur : ',
      chTitle: '✦ Quelle chaîne ? ✦', chIntro: 'Rejoins ta chaîne ou celle d\'un autre streamer.',
      chMine: 'Ma chaîne', chOther: '— autre chaîne —', chPh: 'Nom de chaîne...', join: 'Rejoindre',
      // Chat
      chatWaiting: 'En attente des messages...', chatPlaceholder: 'Envoyer un message...',
      noViewers: 'Aucun viewer...', guestMode: 'Mode invité', guestParen: '(mode invité)', online: 'EN LIGNE',
      // Paramètres
      back: '← Retour', settTitle: '⚙ Paramètres', settLang: 'Langue',
      settDisplay: 'Affichage', settViewers: 'Viewers en direct', settTimers: 'Timers D4', settOpacity: 'Opacité du fond',
      settFontSize: 'Taille du texte', settTimersLabel: 'Timers', settChatLabel: 'Chat',
      alTitle: '🔔 Alertes sonores', alEnable: 'Activer les alertes', alEnableSub: 'Aussi via le bouton 🔔 en haut',
      alBoss: '💀 Boss', alHt: '🔥 Vague', alHtExp: '↳ inclure Nahantu / Skovos', alLg: '👹 Légion',
      alPreTitle: 'Pré-alerte', alSpawnTitle: 'Son au spawn', alStartTitle: 'Son au début',
      alSpawn: 'spawn', alStart: 'début', alYes: 'oui',
      alVoice: 'Annonce vocale', alVolume: 'Volume', alTest: 'Tester :', testPre: '⏰ Pré-alerte',
      alNone: 'sans pré-alerte', alMinBefore: n => `⏰ ${n} min avant`,
      soundOn: 'Alertes sonores actives (clic : couper)', soundOff: 'Alertes sonores coupées (clic : réactiver)',
      settChannel: 'Chaîne Twitch',
      ytTitle: 'Chat YouTube', ytKey: 'Clé API', ytVid: 'ID vidéo', ytVidPh: 'id de la vidéo live', ytApply: 'Connecter YouTube',
      ytRequired: 'Clé API et ID vidéo requis',
      kickTitle: 'Chat Kick', kickSlug: 'Nom de la chaîne', kickPh: 'nomdelachaine', kickApply: 'Connecter Kick',
      kickRequired: 'Nom de la chaîne Kick requis',
      settAccount: 'Compte', settConnected: 'Connecté en tant que', logout: '⏏ Déconnexion', confirmLogout: 'Se déconnecter ?',
      // Page de connexion Twitch (navigateur)
      oauthTitle: 'Connexion Twitch', oauthWait: '🔄 Connexion en cours...', oauthOk: '✅ Connexion réussie !',
      oauthOkSub: 'Tu peux fermer cet onglet et revenir sur BubuRog Overlay.', oauthErr: '❌ Erreur',
      oauthErrSub: 'Token non trouvé. Réessaie.'
    },

    en: {
      timerPanel: 'D4 WORLD EVENTS', chatPanel: 'LIVE',
      wbName: 'World Boss', htName: 'Helltide', lgName: 'Legion', htxName: 'Helltide · Expansion',
      active: 'Active — ends in', nextWb: 'Next in', nextHt: 'Next in', nextLg: 'Next in',
      pred: 'predicted', seeMap: 'see map', ext: 'Exp.', or: 'or', and: ' and ', wb2: '2nd',
      wbSpoken: 'World boss', htSpoken: 'Helltide', lgSpoken: 'Legion',
      inMin: n => `in ${n} minute${n > 1 ? 's' : ''}`, now: 'now',
      loading: 'Loading...', adText: 'Ad break running...',
      toggleWb: '💀 Boss', toggleHt: '🔥 Tide', toggleLg: '👹 Legion',
      apiStatus: 'Timer status', langTitle: 'Language (click: change)', refresh: 'Refresh',
      badgeOk: 'Boss names and regions confirmed by helltides.com',
      badgeFail: 'helltides.com unreachable: times are exact, boss names are a prediction',
      wbPredTip: 'Boss name is a prediction; the in-game map shows boss and arena about 1h before.',
      htTip: 'Region from the observed rotation; check the in-game map.',
      lgTip: 'Base-game site: shown on the map shortly before.\nExpansion Legion (predicted): ',
      authIntro: 'Log in with Twitch to unlock every feature of the overlay.',
      authLogin: 'Log in with Twitch', authGuest: '⚔ Guest mode (buburog)',
      authOpening: '🔄 Opening your browser...', authTokenOk: '✅ Token received, checking...',
      authTokenBad: '❌ Invalid token', authCancelled: 'Cancelled', authError: '❌ Error: ',
      chTitle: '✦ Which channel? ✦', chIntro: 'Join your own channel or another streamer\'s.',
      chMine: 'My channel', chOther: '— other channel —', chPh: 'Channel name...', join: 'Join',
      chatWaiting: 'Waiting for messages...', chatPlaceholder: 'Send a message...',
      noViewers: 'No viewers yet...', guestMode: 'Guest mode', guestParen: '(guest mode)', online: 'ONLINE',
      back: '← Back', settTitle: '⚙ Settings', settLang: 'Language',
      settDisplay: 'Display', settViewers: 'Live viewers', settTimers: 'D4 Timers', settOpacity: 'Background opacity',
      settFontSize: 'Text size', settTimersLabel: 'Timers', settChatLabel: 'Chat',
      alTitle: '🔔 Sound alerts', alEnable: 'Enable alerts', alEnableSub: 'Also with the 🔔 button at the top',
      alBoss: '💀 Boss', alHt: '🔥 Helltide', alHtExp: '↳ include Nahantu / Skovos', alLg: '👹 Legion',
      alPreTitle: 'Heads-up alert', alSpawnTitle: 'Sound at spawn', alStartTitle: 'Sound at start',
      alSpawn: 'spawn', alStart: 'start', alYes: 'yes',
      alVoice: 'Voice announcement', alVolume: 'Volume', alTest: 'Test:', testPre: '⏰ Heads-up',
      alNone: 'no heads-up', alMinBefore: n => `⏰ ${n} min before`,
      soundOn: 'Sound alerts on (click: mute)', soundOff: 'Sound alerts muted (click: unmute)',
      settChannel: 'Twitch Channel',
      ytTitle: 'YouTube Chat', ytKey: 'API key', ytVid: 'Video ID', ytVidPh: 'live video id', ytApply: 'Connect YouTube',
      ytRequired: 'API key and Video ID required',
      kickTitle: 'Kick Chat', kickSlug: 'Channel slug', kickPh: 'channelname', kickApply: 'Connect Kick',
      kickRequired: 'Kick channel slug required',
      settAccount: 'Account', settConnected: 'Logged in as', logout: '⏏ Log out', confirmLogout: 'Log out?',
      oauthTitle: 'Twitch login', oauthWait: '🔄 Logging in...', oauthOk: '✅ Logged in!',
      oauthOkSub: 'You can close this tab and go back to BubuRog Overlay.', oauthErr: '❌ Error',
      oauthErrSub: 'No token found. Please try again.'
    },

    pl: {
      timerPanel: 'WYDARZENIA D4', chatPanel: 'LIVE',
      wbName: 'Boss świata', htName: 'Piekielny Przypływ', lgName: 'Legion', htxName: 'Przypływ · Dodatek',
      active: 'Trwa — koniec za', nextWb: 'Następny za', nextHt: 'Następny za', nextLg: 'Następny za',
      pred: 'prognoza', seeMap: 'patrz mapa', ext: 'Dod.', or: 'lub', and: ' i ', wb2: '2.',
      wbSpoken: 'Boss świata', htSpoken: 'Piekielny Przypływ', lgSpoken: 'Legion',
      inMin: n => `za ${n} ${plMin(n)}`, now: 'teraz',
      loading: 'Ładowanie...', adText: 'Trwa przerwa reklamowa...',
      toggleWb: '💀 Boss', toggleHt: '🔥 Przypływ', toggleLg: '👹 Legion',
      apiStatus: 'Status timerów', langTitle: 'Język (kliknij: zmień)', refresh: 'Odśwież',
      badgeOk: 'Nazwy i regiony bossów potwierdzone przez helltides.com',
      badgeFail: 'helltides.com niedostępne: godziny są dokładne, nazwy bossów to prognoza',
      wbPredTip: 'Nazwa bossa to prognoza; mapa w grze pokazuje bossa i arenę ok. 1 godz. wcześniej.',
      htTip: 'Region według zaobserwowanej rotacji; sprawdź mapę w grze.',
      lgTip: 'Miejsce w grze podstawowej: zaznaczone na mapie tuż przed startem.\nLegion w dodatku (prognoza): ',
      authIntro: 'Zaloguj się przez Twitch, aby korzystać ze wszystkich funkcji nakładki.',
      authLogin: 'Zaloguj się przez Twitch', authGuest: '⚔ Tryb gościa (buburog)',
      authOpening: '🔄 Otwieranie przeglądarki...', authTokenOk: '✅ Token otrzymany, sprawdzanie...',
      authTokenBad: '❌ Nieprawidłowy token', authCancelled: 'Anulowano', authError: '❌ Błąd: ',
      chTitle: '✦ Który kanał? ✦', chIntro: 'Dołącz do swojego kanału lub do kanału innego streamera.',
      chMine: 'Mój kanał', chOther: '— inny kanał —', chPh: 'Nazwa kanału...', join: 'Dołącz',
      chatWaiting: 'Czekam na wiadomości...', chatPlaceholder: 'Wyślij wiadomość...',
      noViewers: 'Brak widzów...', guestMode: 'Tryb gościa', guestParen: '(tryb gościa)', online: 'ONLINE',
      back: '← Wróć', settTitle: '⚙ Ustawienia', settLang: 'Język',
      settDisplay: 'Wyświetlanie', settViewers: 'Widzowie na żywo', settTimers: 'Timery D4', settOpacity: 'Krycie tła',
      settFontSize: 'Rozmiar tekstu', settTimersLabel: 'Timery', settChatLabel: 'Czat',
      alTitle: '🔔 Alerty dźwiękowe', alEnable: 'Włącz alerty', alEnableSub: 'Również przyciskiem 🔔 u góry',
      alBoss: '💀 Boss', alHt: '🔥 Przypływ', alHtExp: '↳ także Nahantu / Skovos', alLg: '👹 Legion',
      alPreTitle: 'Wcześniejszy alert', alSpawnTitle: 'Dźwięk przy pojawieniu się', alStartTitle: 'Dźwięk na początku',
      alSpawn: 'start', alStart: 'start', alYes: 'tak',
      alVoice: 'Komunikat głosowy', alVolume: 'Głośność', alTest: 'Test:', testPre: '⏰ Wcześniej',
      alNone: 'bez alertu', alMinBefore: n => `⏰ ${n} min przed`,
      soundOn: 'Alerty dźwiękowe włączone (kliknij: wycisz)', soundOff: 'Alerty dźwiękowe wyciszone (kliknij: włącz)',
      settChannel: 'Kanał Twitch',
      ytTitle: 'Czat YouTube', ytKey: 'Klucz API', ytVid: 'ID wideo', ytVidPh: 'ID transmisji na żywo', ytApply: 'Połącz YouTube',
      ytRequired: 'Wymagany klucz API i ID wideo',
      kickTitle: 'Czat Kick', kickSlug: 'Nazwa kanału', kickPh: 'nazwakanalu', kickApply: 'Połącz Kick',
      kickRequired: 'Wymagana nazwa kanału Kick',
      settAccount: 'Konto', settConnected: 'Zalogowano jako', logout: '⏏ Wyloguj', confirmLogout: 'Wylogować się?',
      oauthTitle: 'Logowanie Twitch', oauthWait: '🔄 Logowanie...', oauthOk: '✅ Zalogowano!',
      oauthOkSub: 'Możesz zamknąć tę kartę i wrócić do BubuRog Overlay.', oauthErr: '❌ Błąd',
      oauthErrSub: 'Nie znaleziono tokenu. Spróbuj ponownie.'
    },

    sv: {
      timerPanel: 'D4 HÄNDELSER', chatPanel: 'LIVE',
      wbName: 'World Boss', htName: 'Helltide', lgName: 'Legion', htxName: 'Helltide · Expansion',
      active: 'Pågår — slutar om', nextWb: 'Nästa om', nextHt: 'Nästa om', nextLg: 'Nästa om',
      pred: 'prognos', seeMap: 'se kartan', ext: 'Exp.', or: 'eller', and: ' och ', wb2: '2:a',
      wbSpoken: 'World boss', htSpoken: 'Helltide', lgSpoken: 'Legion',
      inMin: n => `om ${n} minut${n > 1 ? 'er' : ''}`, now: 'nu',
      loading: 'Laddar...', adText: 'Reklampaus pågår...',
      toggleWb: '💀 Boss', toggleHt: '🔥 Tide', toggleLg: '👹 Legion',
      apiStatus: 'Status för timers', langTitle: 'Språk (klicka: byt)', refresh: 'Uppdatera',
      badgeOk: 'Bossnamn och regioner bekräftade av helltides.com',
      badgeFail: 'helltides.com går inte att nå: tiderna stämmer, bossnamnen är en prognos',
      wbPredTip: 'Bossnamnet är en prognos; kartan i spelet visar boss och arena ca 1 timme innan.',
      htTip: 'Region enligt observerad rotation; kontrollera kartan i spelet.',
      lgTip: 'Plats i grundspelet: markeras på kartan strax innan.\nExpansionens Legion (prognos): ',
      authIntro: 'Logga in med Twitch för att få tillgång till alla funktioner i overlayen.',
      authLogin: 'Logga in med Twitch', authGuest: '⚔ Gästläge (buburog)',
      authOpening: '🔄 Öppnar webbläsaren...', authTokenOk: '✅ Token mottagen, kontrollerar...',
      authTokenBad: '❌ Ogiltig token', authCancelled: 'Avbrutet', authError: '❌ Fel: ',
      chTitle: '✦ Vilken kanal? ✦', chIntro: 'Gå med i din egen kanal eller en annan streamers.',
      chMine: 'Min kanal', chOther: '— annan kanal —', chPh: 'Kanalnamn...', join: 'Gå med',
      chatWaiting: 'Väntar på meddelanden...', chatPlaceholder: 'Skicka ett meddelande...',
      noViewers: 'Inga tittare än...', guestMode: 'Gästläge', guestParen: '(gästläge)', online: 'ONLINE',
      back: '← Tillbaka', settTitle: '⚙ Inställningar', settLang: 'Språk',
      settDisplay: 'Visning', settViewers: 'Tittare live', settTimers: 'D4-timers', settOpacity: 'Bakgrundens opacitet',
      settFontSize: 'Textstorlek', settTimersLabel: 'Timers', settChatLabel: 'Chatt',
      alTitle: '🔔 Ljudaviseringar', alEnable: 'Aktivera aviseringar', alEnableSub: 'Även med 🔔-knappen högst upp',
      alBoss: '💀 Boss', alHt: '🔥 Helltide', alHtExp: '↳ inkludera Nahantu / Skovos', alLg: '👹 Legion',
      alPreTitle: 'Förvarning', alSpawnTitle: 'Ljud vid spawn', alStartTitle: 'Ljud vid start',
      alSpawn: 'spawn', alStart: 'start', alYes: 'ja',
      alVoice: 'Röstmeddelande', alVolume: 'Volym', alTest: 'Testa:', testPre: '⏰ Förvarning',
      alNone: 'ingen förvarning', alMinBefore: n => `⏰ ${n} min innan`,
      soundOn: 'Ljudaviseringar på (klicka: stäng av)', soundOff: 'Ljudaviseringar av (klicka: slå på)',
      settChannel: 'Twitch-kanal',
      ytTitle: 'YouTube-chatt', ytKey: 'API-nyckel', ytVid: 'Video-ID', ytVidPh: 'id för livevideon', ytApply: 'Anslut YouTube',
      ytRequired: 'API-nyckel och video-ID krävs',
      kickTitle: 'Kick-chatt', kickSlug: 'Kanalnamn', kickPh: 'kanalnamn', kickApply: 'Anslut Kick',
      kickRequired: 'Kick-kanalens namn krävs',
      settAccount: 'Konto', settConnected: 'Inloggad som', logout: '⏏ Logga ut', confirmLogout: 'Logga ut?',
      oauthTitle: 'Twitch-inloggning', oauthWait: '🔄 Loggar in...', oauthOk: '✅ Inloggad!',
      oauthOkSub: 'Du kan stänga den här fliken och gå tillbaka till BubuRog Overlay.', oauthErr: '❌ Fel',
      oauthErrSub: 'Ingen token hittades. Försök igen.'
    }
  };

  function tl(lang, key, ...args) {
    const d = STRINGS[lang] || STRINGS.fr;
    let v = d[key];
    if (v === undefined) v = STRINGS.en[key];
    if (v === undefined) return key;
    return typeof v === 'function' ? v(...args) : v;
  }

  // Remplit les éléments marqués data-i18n / data-i18n-title / data-i18n-ph
  function applyDom(lang, rootEl) {
    const r = rootEl || document;
    r.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tl(lang, el.dataset.i18n); });
    r.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = tl(lang, el.dataset.i18nTitle); });
    r.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = tl(lang, el.dataset.i18nPh); });
    document.documentElement.lang = lang;
  }

  const api = { LANGS, LABELS, NATIVE, LOCALES, VOICES, STRINGS, tl, applyDom };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.I18N = api;
})(typeof window !== 'undefined' ? window : globalThis);
