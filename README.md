# 🎲 Dicer - Smart Dice Roller

A lightweight, elegant, and feature-rich dice rolling application built with vanilla JavaScript, HTML5, and CSS3. Perfect for tabletop gaming, probability experiments, and random number generation.

![Dicer Banner](https://img.shields.io/badge/Version-1.0.0-blue) 
![License](https://img.shields.io/badge/License-MIT-green) 
![Size](https://img.shields.io/badge/Size-69KB-orange)

---

## ✨ Features

### 🎯 Core Functionality
- **Multiple Dice Types**: Support for D4, D6, D8, D10, D12, D20, and D100
- **Configurable Count**: Roll 1-12 dice simultaneously
- **Dual Display Modes**: View results as total sum or individual dice values
- **Instant Results**: Lightning-fast calculations with smooth animations

### 🎲 Advanced RNG Modes
- **Random Mode**: Unbiased random numbers using `crypto.getRandomValues` with rejection sampling (falls back to `Math.random()` if unavailable)
- **Balanced Mode**: Deck-based system where each die has its own shuffled deck of faces
  - Uses Fisher-Yates shuffle (driven by the same random source)
  - Each die shows every face once per cycle before its deck is reshuffled
  - Dice are independent of each other, so totals are not evened out across dice

### 👥 Multiplayer Support
- **2-8 Players**: Turn-based rolling system
- **Player Tracking**: Visual indicator showing current player
- **Individual Statistics**: Track performance per player, alongside an "All Rolls" view
- **Manual Selection**: Jump to any player's turn

### 📊 Statistics & Analytics
- **Dice Statistics**: Frequency distribution of individual die values
- **Total Statistics**: Distribution of sum totals across rolls
- **Grouped by Setup**: Stats are kept separately for each dice setup (e.g. 2d6, 1d20) with a setup picker
- **Rolls vs Dice Rolled**: Separate counts for rolls made and individual dice rolled
- **Visual Bar Charts**: Clean, gradient-filled SVG charts with X/Y axes
- **Zero-Count Bars**: Values that never came up are shown as empty bars so gaps are visible
- **Dense Data Binning**: Charts with many values group them into bins, with hover tooltips for exact counts
- **Real-time Averages**: Automatic calculation of mean values

### 📜 History Tracking
- **50-Roll History**: Stores last 50 rolls with timestamps
- **Setup Shown**: Each entry shows the dice setup (e.g. 2d6)
- **Player Attribution**: Shows which player made each roll
- **Detailed View**: See individual dice values and totals

### 🎨 Theme Support
- **Light Mode**: Clean, bright interface with soft shadows
- **Dark Mode**: Easy on the eyes with high contrast
- **System Theme**: Follows your system light/dark setting until you toggle it manually
- **Persistent Storage**: Manual theme choice saved locally
- **Instant Toggle**: One-click theme switching

### 🔊 Audio Feedback
- **Synthesized Sound**: Web Audio API for dice roll sound effects
- **No External Files**: Pure JavaScript audio synthesis
- **Mute Toggle**: Speaker button next to the theme toggle; the choice is saved

### 💾 Persistence & Installability
- **Saved Across Reloads**: Settings, history and statistics are stored in `localStorage`
- **Installable**: Web app manifest and icons let you add Dicer to your home screen or install it as an app

### ♿ Accessibility & Shortcuts
- **Space to Roll**: Press Space to roll (when no dialog is open and focus is not on a control)
- **Keyboard-Accessible Dialogs**: Escape closes dialogs, focus is trapped inside and restored on close
- **Screen Reader Announcements**: Each roll is announced via a live region
- **Zoom & Motion**: Pinch-zoom is allowed, and animations respect reduced-motion settings

---

## 🚀 Live Version

Find the live version at [https://iamyvj.github.io/Dicer/](https://iamyvj.github.io/Dicer/)

---

## 🎮 Usage Guide

### Basic Rolling
1. Open the application in your browser
2. Click the large **"Roll Dice"** button in the center, or press **Space**
3. View your result displayed as a large number (total) or individual dice

### Accessing Configuration
1. **Scroll down** below the roll button to reveal the configuration panel
2. Settings are grouped into panels: Dice Setup, Modes, Multiplayer and Actions
3. Everything you change is saved and restored on your next visit

### Dice Configuration
- **Number of Dice**: Use the slider to select 1-12 dice
  - Real-time value display shows current selection
- **Dice Type**: Select from dropdown menu
  - D4, D6, D8, D10, D12, D20, D100

### Display & RNG Modes
- **Display Mode**:
  - **Total**: Shows sum of all dice as one large number
  - **Individual**: Shows each die result separately in a grid
- **RNG Mode**:
  - **Random**: Unbiased random generation (crypto RNG with rejection sampling)
  - **Balanced**: Each die draws from its own shuffled deck, showing every face once per cycle

### Multiplayer Setup
1. Check **"Enable Multiplayer"** in the Multiplayer panel
2. Use slider to set number of players (2-8)
3. Player list appears below showing all participants
4. Current player is highlighted with accent color
5. Roll button automatically advances to next player after each roll
6. Use **"Select"** buttons to manually choose active player

### Viewing Statistics
1. Click **📊 Statistics** button in the Actions panel
2. Choose statistics type:
   - **Dice Statistics**: Distribution of individual die face values
   - **Total Statistics**: Distribution of sum totals
3. View bar chart with:
   - X-axis: Values rolled
   - Y-axis: Number of occurrences
   - Value labels on each bar
4. Pick a **Dice setup** (e.g. 2d6) from the dropdown; stats are kept per setup
5. Check summary showing:
   - Rolls (number of rolls made)
   - Dice rolled (shown for Dice Statistics)
   - Average value
6. In multiplayer: choose **All Rolls** or a specific player from the dropdown
7. Charts with many values group them into bins; hover a bar for its exact count

### Roll History
1. Click **📜 History** button
2. Browse chronological list of last 50 rolls
3. Each entry shows:
   - Timestamp
   - Player name (if multiplayer)
   - Dice setup (e.g. 2d6)
   - Individual dice values
   - Total sum

### Theme Switching
1. Click sun/moon icon in top-right corner
2. Theme toggles between light and dark
3. Until you toggle it, the theme follows your system setting
4. Your manual choice is saved automatically

### Sound
1. Click the speaker icon next to the theme toggle to mute or unmute
2. The choice is saved automatically

### Reset Session
1. Click **🔄 Reset** button
2. Click it again within 4 seconds to confirm (it reads "Click again to reset")
3. A "Session reset" message appears
4. Clears history, statistics and the current result
5. Settings are preserved

---

## 🛠️ Technical Details

### Tech Stack
- **HTML5**: Semantic markup, accessible design
- **CSS3**: CSS variables, Flexbox, Grid, responsive media queries
- **Vanilla JavaScript (ES6+)**: No frameworks or libraries

### Performance
- **Total Size**: ~69 KB uncompressed (`index.html`, `script.js` and `style.css`, excluding icons)
- **Animation**: 0.3s simple fade/scale

### Browser Support
Chrome 90+, Firefox 88+, Safari 14+, Edge 90+, Mobile browsers

### Responsive Breakpoints
- **Mobile**: 360px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+
- **TV/4K**: 2560px+

### Key Features
- **Balanced RNG**: Per-die Fisher-Yates shuffled decks
- **Random RNG**: `crypto.getRandomValues` with rejection sampling, `Math.random()` fallback
- **Dynamic SVG Charts**: Generated client-side, no libraries
- **Web Audio API**: Synthesized sound effects
- **LocalStorage**: Persists settings, history, statistics, mute and theme
- **Web App Manifest**: Installable with app icons
- **State Management**: Centralized state object

---

## 👨‍💻 Developer

**Yashvardhan Jain**

🌐 Portfolio: [iamyvj.github.io](https://iamyvj.github.io/)

---

<div align="center">

**© 2026 Yashvardhan Jain. Released under the [MIT License](LICENSE).**

Developed by [Yashvardhan Jain](https://iamyvj.github.io/)

</div>
