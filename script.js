// ========================================
// STATE MANAGEMENT
// ========================================

const state = {
    diceCount: 2,
    diceType: 6,
    rngMode: 'random',
    displayMode: 'total',
    theme: 'light',
    multiplayerEnabled: false,
    playerCount: 2,
    currentPlayer: 0,
    players: [],
    history: [],
    statistics: {},
    balancedDecks: [],
    lastRoll: null
};

// ========================================
// DOM ELEMENTS
// ========================================

const elements = {
    themeToggle: document.getElementById('themeToggle'),
    diceCount: document.getElementById('diceCount'),
    diceCountValue: document.getElementById('diceCountValue'),
    diceType: document.getElementById('diceType'),
    randomMode: document.getElementById('randomMode'),
    balancedMode: document.getElementById('balancedMode'),
    totalMode: document.getElementById('totalMode'),
    individualMode: document.getElementById('individualMode'),
    rollBtn: document.getElementById('rollBtn'),
    totalDisplay: document.getElementById('totalDisplay'),
    individualDisplay: document.getElementById('individualDisplay'),
    multiplayerToggle: document.getElementById('multiplayerToggle'),
    playerControls: document.getElementById('playerControls'),
    playerCount: document.getElementById('playerCount'),
    playerCountValue: document.getElementById('playerCountValue'),
    playerList: document.getElementById('playerList'),
    playerIndicator: document.getElementById('playerIndicator'),
    currentPlayerName: document.getElementById('currentPlayerName'),
    statsBtn: document.getElementById('statsBtn'),
    historyBtn: document.getElementById('historyBtn'),
    resetBtn: document.getElementById('resetBtn'),
    statsModal: document.getElementById('statsModal'),
    historyModal: document.getElementById('historyModal'),
    closeStatsModal: document.getElementById('closeStatsModal'),
    closeHistoryModal: document.getElementById('closeHistoryModal'),
    diceStatsBtn: document.getElementById('diceStatsBtn'),
    totalStatsBtn: document.getElementById('totalStatsBtn'),
    playerStatsSelector: document.getElementById('playerStatsSelector'),
    statsPlayerSelect: document.getElementById('statsPlayerSelect'),
    statsSetupSelect: document.getElementById('statsSetupSelect'),
    diceRolledRow: document.getElementById('diceRolledRow'),
    diceRolled: document.getElementById('diceRolled'),
    totalRolls: document.getElementById('totalRolls'),
    avgRoll: document.getElementById('avgRoll'),
    statsChart: document.getElementById('statsChart'),
    historyList: document.getElementById('historyList'),
    rollAnnouncer: document.getElementById('rollAnnouncer')
};

// ========================================
// INITIALIZATION
// ========================================

function init() {
    loadTheme();
    initBalancedDeck();
    updatePlayerList();
    setupEventListeners();
}

// ========================================
// THEME MANAGEMENT
// ========================================

const THEME_KEY = 'dicerTheme';
const THEME_COLORS = { light: '#6366f1', dark: '#1c1c1e' };

function loadTheme() {
    const savedTheme = storageGet(THEME_KEY);
    const hasSaved = savedTheme === 'light' || savedTheme === 'dark';
    const systemQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    state.theme = hasSaved ? savedTheme : (systemQuery && systemQuery.matches ? 'dark' : 'light');
    applyTheme(state.theme);

    // Follow live system changes until the user picks a theme manually
    if (systemQuery) {
        const onSystemChange = (e) => {
            const saved = storageGet(THEME_KEY);
            if (saved === 'light' || saved === 'dark') return;
            state.theme = e.matches ? 'dark' : 'light';
            applyTheme(state.theme);
        };
        if (systemQuery.addEventListener) {
            systemQuery.addEventListener('change', onSystemChange);
        } else if (systemQuery.addListener) {
            systemQuery.addListener(onSystemChange);
        }
    }
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = elements.themeToggle.querySelector('.theme-icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    elements.themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
}

function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(state.theme);
    storageSet(THEME_KEY, state.theme);
}

// ========================================
// SAFE STORAGE
// ========================================

function storageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (e) {
        return null;
    }
}

function storageSet(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        return false;
    }
}

function storageGetJSON(key, fallback = null) {
    const raw = storageGet(key);
    if (raw === null) return fallback;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return fallback;
    }
}

function storageSetJSON(key, value) {
    try {
        return storageSet(key, JSON.stringify(value));
    } catch (e) {
        return false;
    }
}

// ========================================
// AUDIO SYNTHESIS
// ========================================

let audioContext;

function initAudio() {
    try {
        if (!audioContext) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            audioContext = new Ctx();
        }
        if (audioContext.state === 'suspended') {
            const p = audioContext.resume();
            if (p && p.catch) p.catch(() => {});
        }
    } catch (e) {
        audioContext = null;
    }
}

function playDiceSound() {
    if (!audioContext) return;

    try {
        if (audioContext.state === 'suspended') {
            const p = audioContext.resume();
            if (p && p.catch) p.catch(() => {});
        }

        const now = audioContext.currentTime;
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(100, now);
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.1);

        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        oscillator.start(now);
        oscillator.stop(now + 0.12);
    } catch (e) {
        // Sound is optional; never break rolling
    }
}

// ========================================
// BALANCED RNG - DECK SYSTEM
// ========================================

function initBalancedDeck() {
    state.balancedDecks = [];
    for (let i = 0; i < state.diceCount; i++) {
        state.balancedDecks.push(createShuffledDeck());
    }
}

function createShuffledDeck() {
    const deck = [];
    for (let i = 1; i <= state.diceType; i++) {
        deck.push(i);
    }
    shuffleDeck(deck);
    return deck;
}

function shuffleDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

function drawFromDeck(dieIndex) {
    if (state.balancedDecks[dieIndex].length === 0) {
        state.balancedDecks[dieIndex] = createShuffledDeck();
    }
    return state.balancedDecks[dieIndex].pop();
}

// ========================================
// DICE ROLLING
// ========================================

function rollDice() {
    const results = [];
    
    for (let i = 0; i < state.diceCount; i++) {
        let value;
        if (state.rngMode === 'balanced') {
            value = drawFromDeck(i);
        } else {
            value = Math.floor(Math.random() * state.diceType) + 1;
        }
        results.push(value);
    }
    
    return results;
}

function handleRoll() {
    initAudio();
    playDiceSound();
    
    const results = rollDice();
    const sum = results.reduce((acc, val) => acc + val, 0);
    
    const playerName = state.multiplayerEnabled ? state.players[state.currentPlayer] : null;
    
    const setup = getSetup();
    updateStatistics(setup, results, sum, playerName);
    addToHistory(setup, results, sum, playerName);
    state.lastRoll = { results, sum };
    displayResults(results, sum);
    announceRoll(setup, results, sum, playerName);

    if (state.multiplayerEnabled) {
        advancePlayer();
    }
}

function displayResults(results, sum, animate = true) {
    if (state.displayMode === 'total') {
        elements.totalDisplay.classList.remove('hidden');
        elements.individualDisplay.classList.add('hidden');
        const numberEl = elements.totalDisplay.querySelector('.result-number');
        numberEl.textContent = sum;
        if (animate) {
            replayAnimation(numberEl);
        }
    } else {
        elements.totalDisplay.classList.add('hidden');
        elements.individualDisplay.classList.remove('hidden');
        renderIndividualDice(results);
    }
}

// Announce the roll to screen readers via the live region
function announceRoll(setup, results, sum, playerName) {
    let list;
    if (results.length === 1) {
        list = `${results[0]}`;
    } else {
        list = `${results.slice(0, -1).join(', ')} and ${results[results.length - 1]}`;
    }
    const prefix = playerName ? `${playerName} rolled` : 'Rolled';
    const text = results.length === 1
        ? `${prefix} ${setup}: ${list}`
        : `${prefix} ${setup}: ${list}, total ${sum}`;
    // Clear first so identical consecutive rolls are still announced
    elements.rollAnnouncer.textContent = '';
    setTimeout(() => {
        elements.rollAnnouncer.textContent = text;
    }, 50);
}

// Restart the CSS animation so repeated identical results still look like a new roll
function replayAnimation(el) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
}

// Re-render the last roll after the display mode changes
function refreshDisplay() {
    if (state.lastRoll) {
        displayResults(state.lastRoll.results, state.lastRoll.sum, false);
    } else {
        const showTotal = state.displayMode === 'total';
        elements.totalDisplay.classList.toggle('hidden', !showTotal);
        elements.individualDisplay.classList.toggle('hidden', showTotal);
    }
}

function renderIndividualDice(results) {
    elements.individualDisplay.innerHTML = '';
    results.forEach(value => {
        const die = document.createElement('div');
        die.className = 'die';
        die.textContent = value;
        elements.individualDisplay.appendChild(die);
    });
}

// ========================================
// MULTIPLAYER MANAGEMENT
// ========================================

function updatePlayerList() {
    state.players = [];
    for (let i = 1; i <= state.playerCount; i++) {
        state.players.push(`Player ${i}`);
    }

    // Keep the current player in range when the player count shrinks
    if (state.currentPlayer >= state.playerCount) {
        state.currentPlayer = 0;
    }

    renderPlayerList();
    updatePlayerIndicator();
}

function renderPlayerList() {
    elements.playerList.innerHTML = '';
    state.players.forEach((player, index) => {
        const item = document.createElement('div');
        item.className = `player-item ${index === state.currentPlayer ? 'active' : ''}`;
        
        const name = document.createElement('span');
        name.className = 'player-name';
        name.textContent = player;
        
        const btn = document.createElement('button');
        btn.className = 'player-select-btn';
        btn.textContent = 'Select';
        btn.onclick = () => selectPlayer(index);
        
        item.appendChild(name);
        item.appendChild(btn);
        elements.playerList.appendChild(item);
    });
}

function selectPlayer(index) {
    state.currentPlayer = index;
    renderPlayerList();
    updatePlayerIndicator();
}

function advancePlayer() {
    state.currentPlayer = (state.currentPlayer + 1) % state.players.length;
    renderPlayerList();
    updatePlayerIndicator();
}

function updatePlayerIndicator() {
    if (state.multiplayerEnabled) {
        elements.playerIndicator.classList.remove('hidden');
        elements.currentPlayerName.textContent = state.players[state.currentPlayer];
    } else {
        elements.playerIndicator.classList.add('hidden');
    }
}

function toggleMultiplayer() {
    state.multiplayerEnabled = elements.multiplayerToggle.checked;
    
    if (state.multiplayerEnabled) {
        elements.playerControls.classList.remove('hidden');
        updatePlayerList();
    } else {
        elements.playerControls.classList.add('hidden');
        elements.playerIndicator.classList.add('hidden');
    }
}

// ========================================
// STATISTICS
// ========================================

function getSetup() {
    return `${state.diceCount}d${state.diceType}`;
}

function recordRoll(setup, key, results, sum) {
    if (!state.statistics[setup]) {
        state.statistics[setup] = { dice: {}, totals: {}, rolls: {} };
    }
    const stats = state.statistics[setup];

    // Dice statistics
    if (!stats.dice[key]) {
        stats.dice[key] = {};
    }
    results.forEach(value => {
        stats.dice[key][value] = (stats.dice[key][value] || 0) + 1;
    });

    // Total statistics
    if (!stats.totals[key]) {
        stats.totals[key] = {};
    }
    stats.totals[key][sum] = (stats.totals[key][sum] || 0) + 1;

    // Roll count
    stats.rolls[key] = (stats.rolls[key] || 0) + 1;
}

function updateStatistics(setup, results, sum, playerName) {
    // Every roll counts toward the overall bucket
    recordRoll(setup, 'global', results, sum);

    // Multiplayer rolls are also recorded under the player
    if (playerName) {
        recordRoll(setup, playerName, results, sum);
    }
}

function showStatistics() {
    updateStatsSetupSelector();
    updateStatsPlayerSelector();
    renderStatistics();
    openModal(elements.statsModal);
}

function updateStatsSetupSelector() {
    const setups = Object.keys(state.statistics);
    const current = getSetup();
    const selected = setups.includes(current) ? current : (setups[0] || '');

    elements.statsSetupSelect.innerHTML = '';
    setups.forEach(setup => {
        const option = document.createElement('option');
        option.value = setup;
        option.textContent = setup;
        elements.statsSetupSelect.appendChild(option);
    });
    elements.statsSetupSelect.value = selected;
}

function updateStatsPlayerSelector() {
    if (state.multiplayerEnabled) {
        elements.playerStatsSelector.classList.remove('hidden');
        elements.statsPlayerSelect.innerHTML = '<option value="global">All Rolls</option>';
        state.players.forEach((player, index) => {
            const option = document.createElement('option');
            option.value = player;
            option.textContent = player;
            elements.statsPlayerSelect.appendChild(option);
        });
    } else {
        elements.playerStatsSelector.classList.add('hidden');
    }
}

function renderStatistics() {
    const statsType = elements.diceStatsBtn.classList.contains('active') ? 'dice' : 'totals';
    const player = state.multiplayerEnabled ? elements.statsPlayerSelect.value : 'global';
    const setup = elements.statsSetupSelect.value;
    const stats = state.statistics[setup];

    elements.diceRolledRow.classList.toggle('hidden', statsType !== 'dice');

    const data = stats ? (stats[statsType][player] || {}) : {};
    const rolls = stats ? (stats.rolls[player] || 0) : 0;
    const counts = new Map(Object.entries(data).map(([k, v]) => [parseInt(k), v]));

    if (counts.size === 0) {
        elements.totalRolls.textContent = '0';
        elements.diceRolled.textContent = '0';
        elements.avgRoll.textContent = '--';
        elements.statsChart.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">No data available. Start rolling!</p>';
        return;
    }

    // Fill in zero-count entries so gaps are visible
    let low, high;
    if (statsType === 'dice') {
        low = 1;
        high = parseInt(setup.split('d')[1]);
    } else {
        const sums = [...counts.keys()];
        low = Math.min(...sums);
        high = Math.max(...sums);
    }
    const entries = [];
    for (let v = low; v <= high; v++) {
        entries.push([v, counts.get(v) || 0]);
    }

    const itemCount = entries.reduce((sum, [, count]) => sum + count, 0);
    const weightedSum = entries.reduce((sum, [val, count]) => sum + (val * count), 0);
    const average = (weightedSum / itemCount).toFixed(2);

    elements.totalRolls.textContent = rolls;
    elements.diceRolled.textContent = itemCount;
    elements.avgRoll.textContent = average;

    renderChart(entries, statsType);
}

function renderChart(data, statsType) {
    const width = 540;
    const height = 300;
    const padding = 50;
    const bottomPadding = 60;
    
    // Group consecutive values into equal-width bins when there are too many bars
    const maxBars = 50;
    const binSize = Math.max(1, Math.ceil(data.length / maxBars));
    const bars = [];
    for (let i = 0; i < data.length; i += binSize) {
        const chunk = data.slice(i, i + binSize);
        bars.push({
            start: chunk[0][0],
            end: chunk[chunk.length - 1][0],
            count: chunk.reduce((sum, [, count]) => sum + count, 0)
        });
    }

    const maxValue = Math.max(0, ...bars.map(bar => bar.count));
    const chartHeight = height - padding - bottomPadding;

    // "Nice" integer ticks: step is 1/2/5 x 10^k and at least max/5
    const targetTicks = 5;
    let step = 1;
    const minStep = Math.max(1, maxValue / targetTicks);
    const magnitude = Math.pow(10, Math.floor(Math.log10(minStep)));
    for (const mult of [1, 2, 5, 10]) {
        if (mult * magnitude >= minStep) {
            step = mult * magnitude;
            break;
        }
    }
    const axisMax = Math.max(step, Math.ceil(maxValue / step) * step);
    const numGridLines = Math.round(axisMax / step);

    const numBars = bars.length;
    const availableWidth = width - 2 * padding;
    const barSpacing = numBars > 40 ? 1 : (numBars > 20 ? 2 : (numBars > 10 ? 4 : 8));
    const barWidth = Math.max(1, (availableWidth - (numBars - 1) * barSpacing) / numBars);
    const labelEvery = Math.max(1, Math.ceil(30 / (barWidth + barSpacing)));

    const yScale = (val) => chartHeight - ((val / axisMax) * chartHeight);
    
    let svg = `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;
    
    // Simple gradient
    svg += `<defs>
        <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:var(--accent);stop-opacity:1" />
            <stop offset="100%" style="stop-color:var(--accent-hover);stop-opacity:1" />
        </linearGradient>
    </defs>`;
    
    // Grid lines
    for (let i = 0; i <= numGridLines; i++) {
        const y = padding + (i * chartHeight / numGridLines);
        svg += `<line class="chart-grid" x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}"/>`;
    }
    
    // Axes
    svg += `<line class="chart-axis" x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - bottomPadding}"/>`;
    svg += `<line class="chart-axis" x1="${padding}" y1="${height - bottomPadding}" x2="${width - padding}" y2="${height - bottomPadding}"/>`;
    
    // Y-axis labels
    for (let i = 0; i <= numGridLines; i++) {
        const val = step * (numGridLines - i);
        const y = padding + (i * chartHeight / numGridLines);
        svg += `<text class="chart-label" x="${padding - 10}" y="${y + 5}" text-anchor="end">${val}</text>`;
    }
    
    const totalBarsWidth = (barWidth * numBars) + (barSpacing * (numBars - 1));
    const startX = padding + (availableWidth - totalBarsWidth) / 2;
    
    // Draw bars
    bars.forEach(({ start, end, count }, index) => {
        const x = startX + (index * (barWidth + barSpacing));
        const barHeight = chartHeight - yScale(count);
        const y = padding + yScale(count);
        const rangeText = start === end ? `${start}` : `${start}–${end}`;
        const rx = Math.max(0, Math.min(6, barWidth / 2, barHeight / 2));

        // Main bar
        svg += `<rect class="chart-bar"
            x="${x}"
            y="${y}"
            width="${barWidth}"
            height="${barHeight}"
            rx="${rx}"
            fill="url(#barGradient)"><title>${rangeText}: ${count} ${count === 1 ? 'roll' : 'rolls'}</title></rect>`;

        // Value label (only when the bar is wide enough)
        if (barWidth < 16) {
            // Rely on the tooltip
        } else if (barHeight > 25) {
            svg += `<text class="bar-value-label" 
                x="${x + barWidth / 2}" 
                y="${y + 18}" 
                text-anchor="middle" 
                fill="white" 
                font-weight="700" 
                font-size="12">${count}</text>`;
        } else {
            svg += `<text class="bar-value-label" 
                x="${x + barWidth / 2}" 
                y="${y - 8}" 
                text-anchor="middle" 
                fill="var(--text-primary)" 
                font-weight="700" 
                font-size="12">${count}</text>`;
        }
        
        // X-axis label
        if (index % labelEvery === 0) {
            const label = (start !== end && barWidth * labelEvery >= 60) ? rangeText : start;
            svg += `<text class="chart-label"
                x="${x + barWidth / 2}"
                y="${height - bottomPadding + 20}"
                text-anchor="middle">${label}</text>`;
        }
    });
    
    // Axis titles
    svg += `<text class="chart-label" 
        x="${width / 2}" 
        y="${height - 10}" 
        text-anchor="middle" 
        font-weight="700" 
        font-size="14">${statsType === 'dice' ? 'Dice Value' : 'Total Sum'}</text>`;
    
    svg += `<text class="chart-label" 
        x="15" 
        y="${height / 2}" 
        text-anchor="middle" 
        transform="rotate(-90 15 ${height / 2})" 
        font-weight="700" 
        font-size="14">Number of Rolls</text>`;
    
    svg += '</svg>';
    
    elements.statsChart.innerHTML = svg;
}

// ========================================
// HISTORY
// ========================================

function addToHistory(setup, results, sum, playerName) {
    const entry = {
        setup,
        results,
        sum,
        player: playerName,
        timestamp: new Date().toLocaleString()
    };
    
    state.history.unshift(entry);
    
    if (state.history.length > 50) {
        state.history.pop();
    }
}

function showHistory() {
    renderHistory();
    openModal(elements.historyModal);
}

function renderHistory() {
    if (state.history.length === 0) {
        elements.historyList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 40px;">No rolls yet!</p>';
        return;
    }
    
    elements.historyList.innerHTML = '';
    state.history.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'history-item';
        
        const time = document.createElement('div');
        time.className = 'history-time';
        time.textContent = entry.timestamp;
        
        const details = document.createElement('div');
        details.className = 'history-details';
        
        let text = '';
        if (entry.player) {
            text += `<span class="history-player">${entry.player}:</span> `;
        }
        text += `${entry.setup} [${entry.results.join(', ')}] = ${entry.sum}`;
        details.innerHTML = text;
        
        item.appendChild(time);
        item.appendChild(details);
        elements.historyList.appendChild(item);
    });
}

// ========================================
// MODALS (focus management)
// ========================================

const FOCUSABLE_SELECTOR = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
let activeModal = null;
let modalOpener = null;

function openModal(modal) {
    if (activeModal && activeModal !== modal) {
        closeModal(activeModal, false);
    }
    if (!activeModal) {
        modalOpener = document.activeElement;
    }
    activeModal = modal;
    modal.classList.remove('hidden');
    const closeBtn = modal.querySelector('.close-btn');
    const target = closeBtn || modal.querySelector(FOCUSABLE_SELECTOR);
    if (target) target.focus();
}

function closeModal(modal, restoreFocus = true) {
    modal.classList.add('hidden');
    if (activeModal === modal) {
        activeModal = null;
    }
    if (restoreFocus && modalOpener && document.contains(modalOpener) && typeof modalOpener.focus === 'function') {
        modalOpener.focus();
    }
    if (restoreFocus) modalOpener = null;
}

function handleModalKeydown(e) {
    if (!activeModal) return;
    if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(activeModal);
        return;
    }
    if (e.key !== 'Tab') return;

    const focusable = Array.from(activeModal.querySelectorAll(FOCUSABLE_SELECTOR))
        .filter(el => el.offsetParent !== null);
    if (focusable.length === 0) {
        e.preventDefault();
        return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const current = document.activeElement;
    if (!activeModal.contains(current)) {
        e.preventDefault();
        first.focus();
    } else if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus();
    } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
    }
}

// ========================================
// RESET FUNCTION
// ========================================

function resetSession() {
    if (confirm('Reset all statistics and history? This cannot be undone.')) {
        state.history = [];
        state.statistics = {};
        state.lastRoll = null;
        initBalancedDeck();
        elements.totalDisplay.querySelector('.result-number').textContent = '--';
        elements.individualDisplay.innerHTML = '';
        alert('Session reset successfully!');
    }
}

// ========================================
// EVENT HANDLERS
// ========================================

function setupEventListeners() {
    // Theme
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Dice configuration
    elements.diceCount.addEventListener('input', () => {
        state.diceCount = parseInt(elements.diceCount.value);
        elements.diceCountValue.textContent = state.diceCount;
        if (state.rngMode === 'balanced') {
            initBalancedDeck();
        }
    });
    
    elements.diceType.addEventListener('change', () => {
        state.diceType = parseInt(elements.diceType.value);
        if (state.rngMode === 'balanced') {
            initBalancedDeck();
        }
    });
    
    // Display modes
    elements.totalMode.addEventListener('click', () => {
        state.displayMode = 'total';
        setActiveToggle(elements.totalMode, elements.individualMode);
        refreshDisplay();
    });

    elements.individualMode.addEventListener('click', () => {
        state.displayMode = 'individual';
        setActiveToggle(elements.individualMode, elements.totalMode);
        refreshDisplay();
    });

    // RNG modes
    elements.randomMode.addEventListener('click', () => {
        state.rngMode = 'random';
        setActiveToggle(elements.randomMode, elements.balancedMode);
    });

    elements.balancedMode.addEventListener('click', () => {
        const wasBalanced = state.rngMode === 'balanced';
        state.rngMode = 'balanced';
        setActiveToggle(elements.balancedMode, elements.randomMode);
        if (!wasBalanced) {
            initBalancedDeck();
        }
    });
    
    // Roll button
    elements.rollBtn.addEventListener('click', handleRoll);
    
    // Multiplayer
    elements.multiplayerToggle.addEventListener('change', toggleMultiplayer);
    
    elements.playerCount.addEventListener('input', () => {
        state.playerCount = parseInt(elements.playerCount.value);
        elements.playerCountValue.textContent = state.playerCount;
        updatePlayerList();
    });
    
    // Actions
    elements.statsBtn.addEventListener('click', showStatistics);
    elements.historyBtn.addEventListener('click', showHistory);
    elements.resetBtn.addEventListener('click', resetSession);
    
    // Statistics modal
    elements.closeStatsModal.addEventListener('click', () => {
        closeModal(elements.statsModal);
    });

    elements.diceStatsBtn.addEventListener('click', () => {
        setActiveToggle(elements.diceStatsBtn, elements.totalStatsBtn);
        renderStatistics();
    });

    elements.totalStatsBtn.addEventListener('click', () => {
        setActiveToggle(elements.totalStatsBtn, elements.diceStatsBtn);
        renderStatistics();
    });
    
    elements.statsSetupSelect.addEventListener('change', renderStatistics);
    elements.statsPlayerSelect.addEventListener('change', renderStatistics);
    
    // History modal
    elements.closeHistoryModal.addEventListener('click', () => {
        closeModal(elements.historyModal);
    });

    // Close modals on backdrop click
    elements.statsModal.addEventListener('click', (e) => {
        if (e.target === elements.statsModal) {
            closeModal(elements.statsModal);
        }
    });

    elements.historyModal.addEventListener('click', (e) => {
        if (e.target === elements.historyModal) {
            closeModal(elements.historyModal);
        }
    });

    // Escape to close and Tab trapping for the open modal
    document.addEventListener('keydown', handleModalKeydown);
}

// Mark one toggle button active and keep aria-pressed in sync
function setActiveToggle(activeBtn, inactiveBtn) {
    activeBtn.classList.add('active');
    activeBtn.setAttribute('aria-pressed', 'true');
    inactiveBtn.classList.remove('active');
    inactiveBtn.setAttribute('aria-pressed', 'false');
}

// ========================================
// INITIALIZE APP
// ========================================

init();
