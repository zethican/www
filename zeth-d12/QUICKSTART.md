# 🎲 Zeth d12 RPG - Quick Start Guide

## What You're Getting

A complete, production-ready Progressive Web App with:

- ✅ Full character creation system
- ✅ Live character sheet with inventory
- ✅ Complete dungeon crawler ("The Sunken Vaults")
- ✅ Advanced dice roller with edge mechanics
- ✅ Comprehensive reference materials
- ✅ Works 100% offline after first load
- ✅ Installable on mobile and desktop

## 🚀 Deploy in 3 Steps

### Option A: Instant Local Test

```bash
# Extract zip, then:
cd zeth-d12-pwa
python3 -m http.server 8000
# Visit http://localhost:8000
```

### Option B: GitHub Pages (Free Forever)

1. Create repo on GitHub
2. Upload all files from zip
3. Settings → Pages → Deploy from main branch
4. Done! Live at `yourusername.github.io/repo-name`

### Option C: Any Static Host

Upload to: Netlify, Vercel, Firebase Hosting, or any HTTPS host.
Maintain the folder structure. That's it!

## 📱 Installing as App

Once deployed with HTTPS:

- **Mobile:** Visit site → "Add to Home Screen"
- **Desktop:** Visit site → Install button in browser bar
- Works offline just like a native app!

## 🎮 Using the App

### Character Creation

1. Click "Character" tab
2. Enter name and choose package
3. Assign attributes: -2, -1, 0, +1, +2, +4
4. Select 3 starting skills
5. Create!

### Dungeon Crawler

1. Click "Dungeon" tab
2. Click "Enter Next Room" to explore
3. Manage combat encounters
4. Track turn count and torch duration
5. Build your adventure log

### Dice Roller

1. Click "Dice" tab
2. Set modifier, enable Edge if needed
3. Roll d12 for skill checks
4. Use quick rolls for damage, reactions, oracles

### Reference

Complete rules, equipment, relics, and creatures always available in the Reference tab.

## 🔧 All Features Implemented

**Character System:**

- 4 attributes (Might, Agility, Wits, Spirit)
- 7 skills with attribute linking
- HP, Will, Exhaustion tracking
- 10-slot inventory with item management
- Relic attunement (2 slots) with charge tracking

**Combat System:**

- Target Number resolution (5/8/11)
- Edge mechanic (2d12, take highest)
- Critical successes and failures
- Degree of success system
- DR-based armor

**Dungeon Crawler:**

- Procedurally generated rooms
- 4 enemy types + boss encounter
- Trap system
- Treasure generation
- Turn-based exploration
- Combat encounter tracker

**Quality of Life:**

- Auto-save to browser
- Offline-first architecture
- Responsive design (mobile + desktop)
- Dark theme optimized for gameplay
- Roll history tracking
- Complete adventure log

## 📦 What's Included

```
zeth-d12-pwa/
├── index.html          # Main app
├── manifest.json       # PWA config
├── sw.js              # Offline support
├── zeth-d12-game.json # All game data
├── README.md          # Full documentation
├── css/
│   └── style.css      # Complete styling
├── js/
│   ├── app.js         # Core logic
│   └── game-data.js   # Data loader
└── icons/
    ├── icon-192.png   # App icons
    └── icon-512.png
```

## 🎯 Technical Specs

- **Size:** 31KB zipped, ~100KB unzipped
- **Framework:** Vanilla JavaScript (no dependencies!)
- **Storage:** LocalStorage for saves (~5MB available)
- **Cache:** Service Worker (works fully offline)
- **Browser:** Chrome 90+, Firefox 88+, Safari 14+

## 🔐 Privacy & Data

- No internet required after first load
- No analytics or tracking
- All data stored locally in browser
- No server-side components
- Open source implementation

## 💡 Pro Tips

1. **Best Experience:** Install as app for fullscreen mode
2. **Character Safety:** Export character data via browser DevTools → Application → LocalStorage
3. **Testing:** Use "New Character" button to try different builds
4. **Combat:** Use enemy HP inputs in encounter tracker
5. **Exploration:** Check log frequently for important events

## 🐛 Troubleshooting

**App won't install?**
→ Must be served over HTTPS (use GitHub Pages or any host)

**Not working offline?**
→ Load the app once while online to cache everything

**Lost character?**
→ Data saved in browser. Clear cache = lost data. Export regularly!

**Dice not rolling?**
→ Check JavaScript is enabled in browser

## 📜 License

CC-BY-NC - Free for personal use
Game system © Zethican d12 Framework
PWA implementation by Claude AI

---

**Version 1.0** - Complete System
Built October 2024

Enjoy your adventures in the Sunken Vaults! 🗡️
