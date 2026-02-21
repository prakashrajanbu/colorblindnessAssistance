// Color Training Games JavaScript - Enhanced with Difficulty for ALL Games

// Difficulty-based color palettes
const difficultyColors = {
    easy: [
        { name: 'Red', hex: '#e74c3c' },
        { name: 'Green', hex: '#27ae60' },
        { name: 'Blue', hex: '#3498db' },
        { name: 'Yellow', hex: '#f1c40f' },
        { name: 'Orange', hex: '#e67e22' },
        { name: 'Purple', hex: '#9b59b6' }
    ],
    medium: [
        // Similar reds
        { name: 'Crimson', hex: '#dc143c' },
        { name: 'Scarlet', hex: '#ff2400' },
        { name: 'Ruby', hex: '#e0115f' },
        // Similar greens
        { name: 'Forest', hex: '#228b22' },
        { name: 'Emerald', hex: '#50c878' },
        { name: 'Jade', hex: '#00a86b' },
        // Similar blues
        { name: 'Navy', hex: '#000080' },
        { name: 'Royal', hex: '#4169e1' },
        { name: 'Cobalt', hex: '#0047ab' },
        // Similar yellows/oranges
        { name: 'Gold', hex: '#ffd700' },
        { name: 'Amber', hex: '#ffbf00' },
        { name: 'Honey', hex: '#eb9605' }
    ],
    hard: [
        // Very similar shades - red family
        { name: 'Light Red', hex: '#ff6b6b' },
        { name: 'Soft Red', hex: '#ff7b7b' },
        { name: 'Bright Red', hex: '#ff5b5b' },
        { name: 'Rose Red', hex: '#ff6b7b' },
        // Very similar shades - green family
        { name: 'Mint Green', hex: '#98d8aa' },
        { name: 'Soft Green', hex: '#88d89a' },
        { name: 'Pale Green', hex: '#a8d8ba' },
        { name: 'Light Green', hex: '#98d89a' },
        // Very similar shades - blue family
        { name: 'Sky Blue', hex: '#74b9ff' },
        { name: 'Soft Blue', hex: '#84b9ff' },
        { name: 'Light Blue', hex: '#64b9ff' },
        { name: 'Pale Blue', hex: '#74a9ff' },
        // Very similar purples
        { name: 'Lavender', hex: '#b794f6' },
        { name: 'Soft Purple', hex: '#a784e6' },
        { name: 'Light Purple', hex: '#c7a4f6' },
        { name: 'Pale Purple', hex: '#b784f6' }
    ]
};

// Game state
let currentGame = 'match';
let gameDifficulty = 'medium'; // Default to medium

// Load best scores from storage
function loadBestScores() {
    const scores = JSON.parse(localStorage.getItem('cv_game_scores') || '{}');
    const lbMatch = document.getElementById('lb-match');
    const lbMemory = document.getElementById('lb-memory');
    const lbSpeed = document.getElementById('lb-speed');
    const lbSequence = document.getElementById('lb-sequence');

    if (lbMatch) lbMatch.textContent = scores.match || 0;
    if (lbMemory) lbMemory.textContent = scores.memory ? scores.memory + ' moves' : '--';
    if (lbSpeed) lbSpeed.textContent = scores.speed || 0;
    if (lbSequence) lbSequence.textContent = 'Level ' + (scores.sequence || 0);

    const speedBest = document.getElementById('speed-best');
    const seqBest = document.getElementById('seq-best');
    if (speedBest) speedBest.textContent = scores.speed || 0;
    if (seqBest) seqBest.textContent = scores.sequence || 0;
}

function saveBestScore(game, score) {
    const scores = JSON.parse(localStorage.getItem('cv_game_scores') || '{}');
    if (game === 'memory') {
        if (!scores[game] || score < scores[game]) {
            scores[game] = score;
            localStorage.setItem('cv_game_scores', JSON.stringify(scores));
            loadBestScores();
        }
    } else {
        if (!scores[game] || score > scores[game]) {
            scores[game] = score;
            localStorage.setItem('cv_game_scores', JSON.stringify(scores));
            loadBestScores();
        }
    }
}

// Global difficulty setter
function setGameDifficulty(diff) {
    gameDifficulty = diff;
    document.querySelectorAll('.global-diff-btn').forEach(b => b.classList.remove('active'));
    const activeBtn = document.querySelector(`.global-diff-btn[data-diff="${diff}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Update difficulty display
    const diffDisplay = document.getElementById('current-difficulty');
    if (diffDisplay) {
        const labels = { easy: '🟢 Easy', medium: '🟡 Medium', hard: '🔴 Hard' };
        diffDisplay.textContent = labels[diff];
    }

    // Restart current game with new difficulty
    if (currentGame === 'match') startMatchGame();
    else if (currentGame === 'memory') startMemoryGame();
    else if (currentGame === 'speed') {
        // Don't auto-restart speed, just update settings
    }
    else if (currentGame === 'sequence') initSequenceGame();
}

function selectGame(game) {
    currentGame = game;
    document.querySelectorAll('.game-card').forEach(c => c.classList.remove('active'));
    const gameCard = document.querySelector(`.game-card[onclick="selectGame('${game}')"]`);
    if (gameCard) gameCard.classList.add('active');

    document.querySelectorAll('.game-panel').forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(`panel-${game}`);
    if (panel) panel.classList.add('active');

    // Initialize game
    if (game === 'match') startMatchGame();
    else if (game === 'memory') startMemoryGame();
    else if (game === 'sequence') initSequenceGame();
}

// ==================== COLOR MATCH GAME ====================
let matchScore = 0, matchStreak = 0, matchLevel = 1;

function startMatchGame() {
    matchScore = 0;
    matchStreak = 0;
    matchLevel = 1;
    updateMatchStats();
    nextMatchRound();
}

function updateMatchStats() {
    const scoreEl = document.getElementById('match-score');
    const streakEl = document.getElementById('match-streak');
    const levelEl = document.getElementById('match-level');
    if (scoreEl) scoreEl.textContent = matchScore;
    if (streakEl) streakEl.textContent = matchStreak;
    if (levelEl) levelEl.textContent = matchLevel;
}

function getMatchColors() {
    // Get colors based on difficulty
    if (gameDifficulty === 'easy') {
        return difficultyColors.easy;
    } else if (gameDifficulty === 'medium') {
        // Mix easy and medium colors
        if (matchLevel <= 2) return difficultyColors.medium;
        return [...difficultyColors.medium, ...difficultyColors.hard.slice(0, 4)];
    } else { // hard
        if (matchLevel <= 2) return difficultyColors.hard;
        // Generate extremely similar colors
        return generateSimilarColors();
    }
}

function generateSimilarColors() {
    // Generate colors that differ by only 5-10 in RGB values
    const baseColors = [
        { r: 231, g: 76, b: 60 },   // Red
        { r: 46, g: 204, b: 113 },  // Green
        { r: 52, g: 152, b: 219 },  // Blue
        { r: 155, g: 89, b: 182 }   // Purple
    ];

    const base = baseColors[Math.floor(Math.random() * baseColors.length)];
    const colors = [];

    for (let i = 0; i < 8; i++) {
        const variation = {
            r: Math.max(0, Math.min(255, base.r + Math.floor(Math.random() * 16) - 8)),
            g: Math.max(0, Math.min(255, base.g + Math.floor(Math.random() * 16) - 8)),
            b: Math.max(0, Math.min(255, base.b + Math.floor(Math.random() * 16) - 8))
        };
        colors.push({
            name: `Shade${i + 1}`,
            hex: '#' + [variation.r, variation.g, variation.b].map(x => x.toString(16).padStart(2, '0')).join('')
        });
    }
    return colors;
}

function nextMatchRound() {
    const msgEl = document.getElementById('match-message');
    if (msgEl) msgEl.style.display = 'none';

    const colors = getMatchColors();
    const numOptions = gameDifficulty === 'easy' ? 4 : (gameDifficulty === 'medium' ? 5 : 6);

    const shuffled = [...colors].sort(() => Math.random() - 0.5).slice(0, numOptions);
    const targetIndex = Math.floor(Math.random() * shuffled.length);
    const target = shuffled[targetIndex];

    window.currentTarget = target.hex;

    const targetEl = document.getElementById('match-target');
    if (targetEl) targetEl.style.backgroundColor = target.hex;

    const optionsEl = document.getElementById('match-options');
    if (optionsEl) {
        optionsEl.innerHTML = shuffled.map(c =>
            `<div class="color-option" style="background-color:${c.hex}" data-hex="${c.hex}" onclick="checkMatch(this, '${c.hex}')"></div>`
        ).join('');
    }
}

function checkMatch(element, selected) {
    const msgEl = document.getElementById('match-message');
    const allOptions = document.querySelectorAll('.color-option');

    if (selected === window.currentTarget) {
        element.classList.add('correct');
        const multiplier = gameDifficulty === 'easy' ? 1 : (gameDifficulty === 'medium' ? 2 : 3);
        const points = 10 * matchLevel * multiplier;
        matchScore += points;
        matchStreak++;

        if (matchStreak > 0 && matchStreak % 3 === 0) matchLevel++;

        if (msgEl) {
            msgEl.innerHTML = `✓ Correct! <span style="color:var(--primary)">+${points} points</span>`;
            msgEl.className = 'game-message success';
            msgEl.style.display = 'block';
        }
        saveBestScore('match', matchScore);

        setTimeout(nextMatchRound, 800);
    } else {
        element.classList.add('wrong');
        matchStreak = 0;

        allOptions.forEach(opt => {
            if (opt.dataset.hex === window.currentTarget) {
                opt.style.border = '4px solid var(--accent-success)';
                opt.style.transform = 'scale(1.15)';
            }
        });

        if (msgEl) {
            msgEl.textContent = '✗ Wrong! The correct color is highlighted';
            msgEl.className = 'game-message error';
            msgEl.style.display = 'block';
        }
    }
    updateMatchStats();
}

// ==================== MEMORY GAME (WITH DIFFICULTY) ====================
let memoryCards = [], flippedCards = [], memoryMoves = 0, memoryPairs = 0, memoryTimer = null, memorySeconds = 0, canFlip = true;

function getMemoryConfig() {
    // Return grid size and colors based on difficulty
    if (gameDifficulty === 'easy') {
        return {
            pairs: 6,
            gridCols: 4,
            colors: difficultyColors.easy
        };
    } else if (gameDifficulty === 'medium') {
        return {
            pairs: 8,
            gridCols: 4,
            colors: difficultyColors.medium.slice(0, 8) // Similar colors
        };
    } else { // hard
        return {
            pairs: 8,
            gridCols: 4,
            colors: difficultyColors.hard.slice(0, 8) // Very similar colors!
        };
    }
}

function startMemoryGame() {
    clearInterval(memoryTimer);
    memoryMoves = 0;
    memorySeconds = 0;
    flippedCards = [];
    canFlip = true;

    const config = getMemoryConfig();
    memoryPairs = 0;

    const msgEl = document.getElementById('memory-message');
    if (msgEl) msgEl.style.display = 'none';

    updateMemoryStats(config.pairs);

    // Create pairs of colors
    const selectedColors = config.colors.slice(0, config.pairs);
    memoryCards = [...selectedColors, ...selectedColors].sort(() => Math.random() - 0.5);

    const grid = document.getElementById('memory-grid');
    if (grid) {
        grid.style.gridTemplateColumns = `repeat(${config.gridCols}, 1fr)`;
        grid.innerHTML = memoryCards.map((c, i) => `
            <div class="memory-card" data-index="${i}" onclick="flipCard(${i})">
                <div class="memory-card-inner">
                    <div class="memory-card-front">?</div>
                    <div class="memory-card-back" style="background-color:${c.hex}"></div>
                </div>
            </div>
        `).join('');
    }

    memoryTimer = setInterval(() => {
        memorySeconds++;
        const timeEl = document.getElementById('memory-time');
        if (timeEl) timeEl.textContent = formatTime(memorySeconds);
    }, 1000);
}

function formatTime(s) {
    return Math.floor(s / 60) + ':' + (s % 60).toString().padStart(2, '0');
}

function updateMemoryStats(totalPairs) {
    const movesEl = document.getElementById('memory-moves');
    const pairsEl = document.getElementById('memory-pairs');
    if (movesEl) movesEl.textContent = memoryMoves;
    if (pairsEl) pairsEl.textContent = memoryPairs + '/' + (totalPairs || getMemoryConfig().pairs);
}

function flipCard(index) {
    if (!canFlip) return;

    const cards = document.querySelectorAll('.memory-card');
    const card = cards[index];

    if (!card || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (flippedCards.length >= 2) return;

    card.classList.add('flipped');
    flippedCards.push({ index, color: memoryCards[index].hex, element: card });

    if (flippedCards.length === 2) {
        memoryMoves++;
        const config = getMemoryConfig();
        updateMemoryStats(config.pairs);
        canFlip = false;

        setTimeout(() => {
            if (flippedCards[0].color === flippedCards[1].color) {
                flippedCards[0].element.classList.add('matched');
                flippedCards[1].element.classList.add('matched');
                memoryPairs++;
                updateMemoryStats(config.pairs);

                if (memoryPairs === config.pairs) {
                    clearInterval(memoryTimer);
                    saveBestScore('memory', memoryMoves);
                    const msg = document.getElementById('memory-message');
                    if (msg) {
                        msg.textContent = `🎉 Complete! ${memoryMoves} moves in ${formatTime(memorySeconds)}`;
                        msg.className = 'game-message success';
                        msg.style.display = 'block';
                    }
                }
            } else {
                flippedCards[0].element.classList.remove('flipped');
                flippedCards[1].element.classList.remove('flipped');
            }
            flippedCards = [];
            canFlip = true;
        }, 1000);
    }
}

// ==================== SPEED GAME (WITH DIFFICULTY) ====================
let speedScore = 0, speedTimer = null, speedTimeLeft = 30, currentSpeedColor = null, speedRunning = false, speedColors = [];

function getSpeedConfig() {
    if (gameDifficulty === 'easy') {
        return {
            numButtons: 4,
            colors: difficultyColors.easy,
            timeLimit: 30
        };
    } else if (gameDifficulty === 'medium') {
        return {
            numButtons: 6,
            colors: difficultyColors.medium,
            timeLimit: 25
        };
    } else { // hard
        return {
            numButtons: 6,
            colors: difficultyColors.hard,
            timeLimit: 20
        };
    }
}

function startSpeedGame() {
    const config = getSpeedConfig();
    speedScore = 0;
    speedTimeLeft = config.timeLimit;
    speedRunning = true;

    const scoreEl = document.getElementById('speed-score');
    const timeEl = document.getElementById('speed-time');
    const startBtn = document.getElementById('speed-start-btn');
    const feedback = document.getElementById('speed-feedback');

    if (scoreEl) scoreEl.textContent = speedScore;
    if (timeEl) timeEl.textContent = speedTimeLeft;
    if (startBtn) startBtn.style.display = 'none';
    if (feedback) feedback.textContent = '';

    nextSpeedRound();

    speedTimer = setInterval(() => {
        speedTimeLeft--;
        if (timeEl) timeEl.textContent = speedTimeLeft;
        if (speedTimeLeft <= 0) endSpeedGame();
    }, 1000);
}

function nextSpeedRound() {
    if (!speedRunning) return;

    const config = getSpeedConfig();
    const feedback = document.getElementById('speed-feedback');
    if (feedback) feedback.textContent = '';

    // Pick random distinct colors
    speedColors = [...config.colors].sort(() => Math.random() - 0.5).slice(0, config.numButtons);

    // Pick one as the target
    currentSpeedColor = speedColors[Math.floor(Math.random() * speedColors.length)];

    const targetNameEl = document.getElementById('speed-target-name');
    if (targetNameEl) targetNameEl.textContent = currentSpeedColor.name;

    // Create color buttons - 2 or 3 columns based on count
    const buttonsEl = document.getElementById('speed-buttons');
    if (buttonsEl) {
        const cols = config.numButtons <= 4 ? 2 : 3;
        buttonsEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        buttonsEl.innerHTML = speedColors.map((c, i) =>
            `<button class="speed-btn" style="background-color:${c.hex}" data-name="${c.name}" onclick="checkSpeedClick(this, '${c.name}')"></button>`
        ).join('');
    }
}

function checkSpeedClick(element, clickedName) {
    if (!speedRunning || speedTimeLeft <= 0) return;

    const targetName = currentSpeedColor.name;
    const feedback = document.getElementById('speed-feedback');
    const multiplier = gameDifficulty === 'easy' ? 1 : (gameDifficulty === 'medium' ? 2 : 3);

    if (clickedName === targetName) {
        element.classList.add('correct');
        const points = 10 * multiplier;
        speedScore += points;
        const scoreEl = document.getElementById('speed-score');
        if (scoreEl) scoreEl.textContent = speedScore;
        if (feedback) feedback.innerHTML = `<span style="color:var(--accent-success)">✓ Correct! +${points}</span>`;

        setTimeout(nextSpeedRound, 300);
    } else {
        element.classList.add('wrong');
        if (feedback) feedback.innerHTML = '<span style="color:var(--accent-danger)">✗ Wrong!</span>';

        document.querySelectorAll('.speed-btn').forEach(btn => {
            if (btn.dataset.name === targetName) {
                btn.style.border = '4px solid var(--accent-success)';
                btn.style.transform = 'scale(1.1)';
            }
        });

        setTimeout(nextSpeedRound, 800);
    }
}

function endSpeedGame() {
    speedRunning = false;
    clearInterval(speedTimer);
    saveBestScore('speed', speedScore);

    const startBtn = document.getElementById('speed-start-btn');
    const buttonsEl = document.getElementById('speed-buttons');
    const targetNameEl = document.getElementById('speed-target-name');
    const feedback = document.getElementById('speed-feedback');

    if (startBtn) startBtn.style.display = 'inline-block';
    if (buttonsEl) {
        buttonsEl.innerHTML = `<p style="text-align:center;font-size:1.5rem;padding:40px;grid-column:1/-1;">🎉 Game Over!<br><span style="color:var(--primary)">Score: ${speedScore}</span></p>`;
    }
    if (targetNameEl) targetNameEl.textContent = 'Finished!';
    if (feedback) feedback.textContent = '';
}

// ==================== COLOR ORDER GAME (NEW METHOD) ====================
// Colors appear one by one, then get shuffled. Player must click them in order they appeared.
let orderLevel = 1, orderScore = 0, orderSequence = [], playerOrderIndex = 0, isShowingOrder = false;

function getOrderConfig() {
    if (gameDifficulty === 'easy') {
        return {
            startColors: 3,
            maxColors: 6,
            displayTime: 1000,
            colors: difficultyColors.easy
        };
    } else if (gameDifficulty === 'medium') {
        return {
            startColors: 4,
            maxColors: 7,
            displayTime: 800,
            colors: difficultyColors.medium.slice(0, 8)
        };
    } else { // hard
        return {
            startColors: 4,
            maxColors: 8,
            displayTime: 600,
            colors: difficultyColors.hard.slice(0, 10)
        };
    }
}

function startOrderGame() {
    orderLevel = 1;
    orderScore = 0;
    updateOrderStats();

    const msgEl = document.getElementById('seq-message');
    const startBtn = document.getElementById('seq-start-btn');
    if (msgEl) msgEl.style.display = 'none';
    if (startBtn) startBtn.style.display = 'none';

    startOrderRound();
}

function updateOrderStats() {
    const levelEl = document.getElementById('seq-level');
    const scoreEl = document.getElementById('seq-score');
    if (levelEl) levelEl.textContent = orderLevel;
    if (scoreEl) scoreEl.textContent = orderScore;
}

function startOrderRound() {
    const config = getOrderConfig();
    const numColors = Math.min(config.startColors + orderLevel - 1, config.maxColors);

    // Pick random unique colors for this round
    const shuffledColors = [...config.colors].sort(() => Math.random() - 0.5);
    orderSequence = shuffledColors.slice(0, numColors);
    playerOrderIndex = 0;

    const instructionEl = document.getElementById('order-instruction');
    if (instructionEl) {
        instructionEl.innerHTML = `<h3>👀 Watch carefully!</h3><p>Level ${orderLevel}: Remember ${numColors} colors</p>`;
    }

    // Clear areas
    const showcaseEl = document.getElementById('order-showcase');
    const answerEl = document.getElementById('order-answer');
    const choicesEl = document.getElementById('order-choices');

    if (showcaseEl) showcaseEl.innerHTML = '';
    if (answerEl) answerEl.innerHTML = '';
    if (choicesEl) choicesEl.innerHTML = '';

    isShowingOrder = true;
    showColorsOneByOne();
}

function showColorsOneByOne() {
    const config = getOrderConfig();
    const showcaseEl = document.getElementById('order-showcase');
    let i = 0;

    const interval = setInterval(() => {
        if (i < orderSequence.length) {
            const color = orderSequence[i];
            const card = document.createElement('div');
            card.className = 'order-card';
            card.style.backgroundColor = color.hex;
            card.textContent = i + 1;
            showcaseEl.appendChild(card);
            i++;
        } else {
            clearInterval(interval);
            setTimeout(() => {
                isShowingOrder = false;
                showOrderChoices();
            }, 800);
        }
    }, config.displayTime);
}

function showOrderChoices() {
    const instructionEl = document.getElementById('order-instruction');
    const showcaseEl = document.getElementById('order-showcase');
    const answerEl = document.getElementById('order-answer');
    const choicesEl = document.getElementById('order-choices');

    if (instructionEl) {
        instructionEl.innerHTML = `<h3>🎯 Now click them in order!</h3><p>Click the colors in the order they appeared (1st → last)</p>`;
    }

    // Hide the original sequence
    if (showcaseEl) {
        showcaseEl.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem;">🧠 Remember the order...</p>`;
    }

    // Create answer slots
    if (answerEl) {
        answerEl.innerHTML = orderSequence.map((_, i) =>
            `<div class="order-slot" id="slot-${i}">${i + 1}</div>`
        ).join('');
    }

    // Shuffle and show choices
    const shuffledChoices = [...orderSequence].sort(() => Math.random() - 0.5);
    if (choicesEl) {
        choicesEl.innerHTML = shuffledChoices.map((color, i) =>
            `<div class="order-choice" style="background-color:${color.hex}" 
                  data-hex="${color.hex}" data-name="${color.name}"
                  onclick="selectOrderColor(this, '${color.hex}')"></div>`
        ).join('');
    }
}

function selectOrderColor(element, hex) {
    if (isShowingOrder) return;

    const correctColor = orderSequence[playerOrderIndex];
    const slot = document.getElementById(`slot-${playerOrderIndex}`);

    if (hex === correctColor.hex) {
        // Correct!
        element.classList.add('selected', 'correct');
        if (slot) {
            slot.style.backgroundColor = hex;
            slot.textContent = '✓';
            slot.classList.add('filled');
        }
        playerOrderIndex++;

        if (playerOrderIndex === orderSequence.length) {
            // Level complete!
            const multiplier = gameDifficulty === 'easy' ? 1 : (gameDifficulty === 'medium' ? 2 : 3);
            orderScore += orderLevel * 20 * multiplier;
            orderLevel++;
            updateOrderStats();

            const msgEl = document.getElementById('seq-message');
            if (msgEl) {
                msgEl.textContent = `🎉 Perfect! Level ${orderLevel} starting...`;
                msgEl.className = 'game-message success';
                msgEl.style.display = 'block';
            }

            setTimeout(() => {
                if (msgEl) msgEl.style.display = 'none';
                startOrderRound();
            }, 1500);
        }
    } else {
        // Wrong!
        element.classList.add('wrong');
        setTimeout(() => element.classList.remove('wrong'), 400);

        saveBestScore('sequence', orderLevel);

        const msgEl = document.getElementById('seq-message');
        const startBtn = document.getElementById('seq-start-btn');

        if (msgEl) {
            msgEl.innerHTML = `❌ Wrong order! You reached <strong>Level ${orderLevel}</strong> with <strong>${orderScore}</strong> points!`;
            msgEl.className = 'game-message error';
            msgEl.style.display = 'block';
        }

        // Show correct order
        const showcaseEl = document.getElementById('order-showcase');
        if (showcaseEl) {
            showcaseEl.innerHTML = '<p style="margin-bottom:10px; color:var(--text-muted);">The correct order was:</p>' +
                orderSequence.map((c, i) =>
                    `<div class="order-card" style="background-color:${c.hex}; width:50px; height:50px; font-size:1rem;">${i + 1}</div>`
                ).join('');
        }

        if (startBtn) startBtn.style.display = 'inline-block';
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    loadBestScores();

    // Add global difficulty selector if not present
    const container = document.querySelector('.games-container');
    if (container && !document.querySelector('.global-difficulty')) {
        const diffDiv = document.createElement('div');
        diffDiv.className = 'global-difficulty fade-in';
        diffDiv.innerHTML = `
            <div class="diff-header">
                <span>Game Difficulty:</span>
                <span id="current-difficulty">🟡 Medium</span>
            </div>
            <div class="diff-buttons">
                <button class="global-diff-btn" data-diff="easy" onclick="setGameDifficulty('easy')">🟢 Easy</button>
                <button class="global-diff-btn active" data-diff="medium" onclick="setGameDifficulty('medium')">🟡 Medium</button>
                <button class="global-diff-btn" data-diff="hard" onclick="setGameDifficulty('hard')">🔴 Hard</button>
            </div>
        `;

        const gameSelector = container.querySelector('.game-selector');
        if (gameSelector) {
            gameSelector.after(diffDiv);
        }
    }

    startMatchGame();
});
