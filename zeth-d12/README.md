# Zeth d12 RPG - Progressive Web App

Complete d12-based tabletop RPG system with character creation, dungeon crawler, dice roller, and reference materials.

## Features

✅ **Character Creation**

- Choose from 4 starting packages (Wanderer, Sellsword, Mystic, Scoundrel)
- Assign attributes using standard array
- Select 3 starting skills
- Auto-calculated HP and Will
- Full inventory management with slot system

✅ **Character Sheet**

- Live HP tracking
- Exhaustion management
- Skill bonuses with linked attributes
- Inventory with drag-and-drop support
- Relic attunement system with charge tracking

✅ **Dungeon Crawler: The Sunken Vaults**

- 12-room procedural dungeon
- Turn-based exploration
- Dynamic encounters (Goblins, Rats, Skeletons, Boss)
- Trap detection and treasure finding
- Combat tracker with enemy HP management
- Torch duration tracking
- Complete adventure log

✅ **Dice Roller**

- d12 resolution with modifier support
- Edge mechanic (2d12, take highest)
- Automatic degree calculation (Fail/Mixed/Success/Strong)
- Quick rolls for damage dice
- Reaction and Oracle tables
- Roll history tracking

✅ **Reference Materials**

- Complete equipment catalog
- Relic codex with effects
- Creature bestiary
- Core mechanics quick reference

✅ **PWA Features**

- Full offline support
- Installable on mobile and desktop
- Auto-save character data
- Fast performance with service worker caching

## Deployment Instructions

### Option 1: Local Testing

1. Extract the zip file
2. Open `index.html` in a modern web browser
3. For full PWA features, use a local server:
   
   ```bash
   python3 -m http.server 8000
   # Then visit http://localhost:8000
   ```

### Option 2: Web Hosting

Upload all files to your web host maintaining the directory structure:

```
/
├── index.html
├── manifest.json
├── sw.js
├── zeth-d12-game.json
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   └── game-data.js
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

**Supported Hosts:**

- GitHub Pages
- Netlify
- Vercel
- Any static host with HTTPS support

### Option 3: GitHub Pages (Recommended)

1. Create a new GitHub repository
2. Upload all files
3. Go to Settings → Pages
4. Select "main" branch as source
5. Your app will be live at `https://yourusername.github.io/repo-name/`

## Technical Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- JavaScript enabled
- HTTPS for full PWA features (not required for local testing)
- ~2MB storage for offline data

## File Structure

- **index.html** - Main application shell
- **manifest.json** - PWA configuration
- **sw.js** - Service worker for offline support
- **zeth-d12-game.json** - Complete game rules database
- **css/style.css** - Full styling and responsive design
- **js/app.js** - Core application logic
- **js/game-data.js** - Data loading module
- **icons/** - App icons (192x192, 512x512)

## Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Offline Functionality

The app automatically caches all resources on first visit:

- Works completely offline after initial load
- Character data saved locally
- No internet required for gameplay
- Updates cache when online

## Game System Overview

**Core Resolution:** Roll d12 + modifiers vs Target Number (5/8/11)

**Attributes:**

- Might (MGT) - Physical power
- Agility (AGI) - Speed and reflexes
- Wits (WIT) - Cunning and knowledge
- Spirit (SPI) - Willpower and mysticism

**Magic System:** Relic attunement with charge-based casting

**Combat:** TN-based attacks, weapon damage dice, DR armor

**Exploration:** Turn-based dungeon crawling with procedural generation

## Development

Built with:

- Vanilla JavaScript (no frameworks)
- CSS3 with custom properties
- Service Worker API
- LocalStorage API
- Fetch API for data loading

## License

CC-BY-NC - Creative Commons Attribution-NonCommercial

Game content © 2024 Zethican d12 Framework
PWA implementation by Claude AI

## Support

For issues or questions:

1. Check that all files are in correct directories
2. Ensure HTTPS is enabled for full PWA features
3. Clear browser cache if experiencing issues
4. Verify JavaScript is enabled

## Version

**v1.0** - Complete game system with all features

Includes:

- Character creation and management
- Full dungeon crawler campaign
- Comprehensive dice roller
- Complete reference materials
- Offline PWA functionality
