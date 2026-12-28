# ⚔ BubuRog Overlay

**Overlay Windows pour Diablo IV** : timers des événements, alertes sonores et chat du stream, dans une petite fenêtre qui reste au-dessus du jeu.
*Windows overlay for Diablo IV: event timers, sound alerts and stream chat — [English below](#-english).*

🌐 **Français · English · Polski · Svenska**

Créé par **BubuRog** — [twitch.tv/buburog](https://twitch.tv/buburog)

---

## 📥 Télécharger

👉 **[Dernière version (Releases)](../../releases/latest)** → télécharge `BubuRog-Overlay-v63-partage.zip`

1. Dézippe le fichier (ne lance pas l'appli depuis l'intérieur du zip).
2. Ouvre le dossier **BubuRog Overlay** et lance **`BubuRog Overlay.exe`**.
3. Si Windows affiche « Windows a protégé votre ordinateur » : **Informations complémentaires** → **Exécuter quand même** (l'appli n'a pas de signature payante).

Le mode d'emploi complet est dans le zip : `LISEZMOI.txt` (FR), `README.txt` (EN), `README_PL.txt` (PL), `README_SV.txt` (SV).

## ✨ Fonctions

| | |
|---|---|
| 💀 **Boss mondial** | toutes les 3h30, nom du boss + région (confirmés via helltides.com, sinon « prévu »), 2ᵉ boss Nahantu/Skovos une fois sur quatre |
| 🔥 **Vague infernale** | zones de base : chaque heure de :00 à :55 |
| 🌋 **Vague Nahantu / Skovos** | de :30 à :25, une heure sur deux |
| 👹 **Légion** | toutes les 25 minutes |
| 🔔 **Alertes sonores** | gong, flammes, cor de guerre ; pré-alerte 1–15 min ; annonce vocale en option |
| 🌐 **4 langues** | français, anglais, polonais (noms officiels du jeu), suédois — bouton FR / EN / PL / SV |
| 💬 **Chat Twitch** | emotes Twitch, 7TV, BTTV, FFZ, vrais badges, couleurs des pseudos, `/me` (+ YouTube / Kick en option) |

Règles des timers à jour de la **Saison 16 (décembre 2026)**.

## 🛠 Pour les développeurs

Application [Electron](https://www.electronjs.org/) (Electron 28).

```bash
npm install
npm start            # lancer en développement
npm run build-win    # générer l'exe Windows portable (electron-builder)
```

| Fichier | Rôle |
|---|---|
| `main.js` | processus principal : fenêtre, connexion Twitch (OAuth), lecture de helltides.com |
| `preload.js` | pont sécurisé entre la fenêtre et le processus principal |
| `index.html` | interface (timers, chat, paramètres) |
| `schedule.js` | calcul des timers Diablo IV (règles, rotations, emplacements) |
| `wbscrape.js` | lecture du nom et de la région des boss sur helltides.com |
| `alerts.js` | alertes sonores (Web Audio) et annonce vocale |
| `chatfx.js` | rendu du chat : emotes, badges, couleurs |
| `i18n.js` | traductions (fr, en, pl, sv) — pour ajouter une langue, copier un bloc et traduire |

Quand Blizzard change les horaires, tout se règle dans `schedule.js`.

---

## 🇬🇧 English

**Windows overlay for Diablo IV**: event timers, sound alerts and stream chat in a small always-on-top window.

### Download

👉 **[Latest version (Releases)](../../releases/latest)** → download `BubuRog-Overlay-v63-partage.zip`

1. Unzip it (don't run the app from inside the zip).
2. Open the **BubuRog Overlay** folder and run **`BubuRog Overlay.exe`**.
3. If Windows shows "Windows protected your PC": **More info** → **Run anyway** (the app has no paid code signature).

Full instructions are in the zip: `README.txt` (EN), `README_PL.txt` (Polski), `README_SV.txt` (Svenska), `LISEZMOI.txt` (Français).

### Features

- 💀 **World Boss** every 3h30 with boss name and region; a 2nd boss in Nahantu/Skovos one spawn in four
- 🔥 **Helltide** (base zones) every hour, :00–:55 · 🌋 **Nahantu/Skovos Helltide** :30–:25 every other hour
- 👹 **Legion** every 25 minutes
- 🔔 **Sound alerts** with 1–15 min heads-up and optional voice announcements
- 🌐 **4 languages**: French, English, Polish (official in-game names) and Swedish
- 💬 **Twitch chat** with Twitch, 7TV, BTTV and FFZ emotes, real badges and username colors (optional YouTube / Kick)

Timer rules up to date for **Season 16 (December 2026)**.

---

*Projet de fan, non affilié à Blizzard Entertainment. Diablo® est une marque de Blizzard Entertainment, Inc.*
*Fan project, not affiliated with Blizzard Entertainment. Diablo® is a trademark of Blizzard Entertainment, Inc.*
