// js/games/falling.js
// Mode 3: Falling Balloons - typing arcade game with collision detection, hearts, combos, and increasing difficulty.

import { highlightKey, wordToKeystrokes } from '../keyboard.js';
import { playSound, speakText } from '../sound.js';
import { updateStat, getStepOptions, getCustomWordBank } from '../state.js';

const WORD_BANK = {
    ko: [
        '하늘', '구름', '바람', '햇살', '여름', '바다', '나무', '나비', '강물', '친구',
        '가족', '사랑', '노래', '마음', '미소', '행복', '우주', '로봇', '과자', '우유',
        '사과', '포도', '바나나', '수박', '참외', '딸기', '토끼', '사자', '호랑이', '기린',
        '판다', '곰', '여우', '기차', '비행기', '자동차', '자전거', '피아노', '풍선', '인형'
    ],
    en: [
        'sky', 'blue', 'wind', 'rain', 'star', 'sun', 'moon', 'cloud', 'tree', 'leaf',
        'frog', 'duck', 'fish', 'bird', 'lion', 'bear', 'cake', 'milk', 'apple', 'grape',
        'sweet', 'happy', 'smile', 'love', 'home', 'play', 'game', 'train', 'ship', 'cute',
        'jump', 'song', 'baby', 'cat', 'dog', 'fox', 'deer', 'rose', 'star', 'gold'
    ]
};

// Pastel balloon colors for aesthetic appeal
const BALLOON_COLORS = [
    '#ff7675', '#ff9ff3', '#54a0ff', '#5f27cd', '#1dd1a1', 
    '#feca57', '#ff6b6b', '#48dbfb', '#10ac84', '#00d2d3'
];

let currentLang = 'ko';
let activeProfile = 'bomi';
let onBadgeUnlockedCallback = null;

// Game states
let score = 0;
let combo = 0;
let hearts = 3;
let balloons = [];
let gameRunning = false;
let spawnIntervalId = null;
let lastSpawnTime = 0;
let lastFrameTime = 0;
let animationFrameId = null;
let speedMultiplier = 1.0;
let spawnDelay = 2800; // ms between spawns
let currentWordIndex = 0;

// DOM Elements
const playfield = document.getElementById('falling-playfield');
const scoreEl = document.getElementById('falling-score');
const comboEl = document.getElementById('falling-combo');
const heartsEl = document.getElementById('falling-hearts');
const inputBox = document.getElementById('falling-input-box');
const startOverlay = document.getElementById('falling-start-overlay');
const gameoverOverlay = document.getElementById('falling-gameover-overlay');
const finalScoreEl = document.getElementById('falling-final-score');
const finalStarsEl = document.getElementById('falling-final-stars');
const speedSelect = document.getElementById('falling-speed-select');


export function initFalling(profileName, lang = 'ko', onBadgeUnlocked) {
    activeProfile = profileName;
    currentLang = lang;
    onBadgeUnlockedCallback = onBadgeUnlocked;
    
    // Set UI to initial state
    resetGame();
    
    // Bind buttons
    document.getElementById('btn-start-falling').onclick = startGame;
    document.getElementById('btn-restart-falling').onclick = startGame;
    inputBox.onkeydown = handleKeyDown;
    inputBox.oninput = handleInput;
    
    // Focus start button
    document.getElementById('btn-start-falling').focus();
}

function resetGame() {
    gameRunning = false;
    score = 0;
    combo = 0;
    hearts = 3;
    balloons.forEach(b => b.el.remove());
    balloons = [];
    speedMultiplier = 1.0;
    spawnDelay = 2800;
    
    scoreEl.textContent = '0';
    comboEl.textContent = '0';
    updateHeartsDisplay();
    
    inputBox.value = '';
    inputBox.disabled = true;
    
    startOverlay.classList.remove('hidden');
    gameoverOverlay.classList.add('hidden');
}

function updateHeartsDisplay() {
    heartsEl.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(3 - hearts);
}

function startGame() {
    startOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    
    score = 0;
    combo = 0;
    hearts = 3;
    balloons.forEach(b => b.el.remove());
    balloons = [];
    speedMultiplier = 1.0;
    spawnDelay = 2800;
    currentWordIndex = 0;
    
    scoreEl.textContent = '0';
    comboEl.textContent = '0';
    updateHeartsDisplay();
    
    inputBox.value = '';
    inputBox.disabled = false;
    inputBox.focus();
    
    gameRunning = true;
    lastSpawnTime = Date.now();
    lastFrameTime = performance.now();
    
    // Start game animation loop
    animationFrameId = requestAnimationFrame(gameLoop);
    playSound('keypress');
}

function gameLoop(time) {
    if (!gameRunning) return;
    
    const delta = (time - lastFrameTime) / 1000; // in seconds
    lastFrameTime = time;
    
    // Update balloons positions
    updateBalloons(delta);
    
    // Check if we need to spawn a balloon
    const now = Date.now();
    if (now - lastSpawnTime > spawnDelay) {
        spawnBalloon();
        lastSpawnTime = now;
        
        // Increase difficulty gradually
        speedMultiplier += 0.04;
        spawnDelay = Math.max(1200, 2800 - (score * 2.5));
    }
    
    // Update keyboard guides
    updateKeyboardGuide();
    
    animationFrameId = requestAnimationFrame(gameLoop);
}

function spawnBalloon() {
    const list = getCustomWordBank(4, currentLang);
    const opts = getStepOptions();
    let word = '';
    
    if (opts[4].random) {
        word = list[Math.floor(Math.random() * list.length)];
    } else {
        word = list[currentWordIndex % list.length];
        currentWordIndex++;
    }
    
    const balloonEl = document.createElement('div');
    balloonEl.className = 'falling-balloon';
    
    // Random color
    const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    balloonEl.style.setProperty('--balloon-color', color);
    
    // Text wrappers
    const textSpan = document.createElement('span');
    textSpan.className = 'falling-balloon-text';
    textSpan.textContent = word;
    balloonEl.appendChild(textSpan);
    
    // English layout pronunciation hint for Korean words
    if (currentLang === 'ko') {
        const romSpan = document.createElement('span');
        romSpan.className = 'falling-balloon-roman';
        const keystrokes = wordToKeystrokes(word);
        // Translate characters to simple English keyboard representations
        const KR_TO_EN = {
            'ㅂ': 'q', 'ㅈ': 'w', 'ㄷ': 'e', 'ㄱ': 'r', 'ㅅ': 't', 'ㅛ': 'y', 'ㅕ': 'u', 'ㅑ': 'i', 'ㅐ': 'o', 'ㅔ': 'p',
            'ㅁ': 'a', 'ㄴ': 's', 'ㅇ': 'd', 'ㄹ': 'f', 'ㅎ': 'g', 'ㅗ': 'h', 'ㅓ': 'j', 'ㅏ': 'k', 'ㅣ': 'l',
            'ㅋ': 'z', 'ㅌ': 'x', 'ㅊ': 'c', 'ㅍ': 'v', 'ㅠ': 'b', 'ㅜ': 'n', 'ㅡ': 'm'
        };
        romSpan.textContent = keystrokes.map(k => KR_TO_EN[k] || '').join('');
        balloonEl.appendChild(romSpan);
    }
    
    // Horizontal position inside the playfield
    const fieldWidth = playfield.clientWidth;
    const balloonWidth = 110;
    const maxLeft = fieldWidth - balloonWidth - 20;
    const leftPos = Math.max(10, Math.floor(Math.random() * maxLeft));
    
    balloonEl.style.left = `${leftPos}px`;
    balloonEl.style.top = `-120px`; // start offscreen top
    
    playfield.appendChild(balloonEl);
    
    balloons.push({
        word: word,
        el: balloonEl,
        top: -120,
        speed: (40 + Math.random() * 20) * speedMultiplier
    });
}

function updateBalloons(delta) {
    const playfieldHeight = playfield.clientHeight;
    const baseSpeedSetting = speedSelect ? parseFloat(speedSelect.value) : 1.0;
    
    for (let i = balloons.length - 1; i >= 0; i--) {
        const b = balloons[i];
        b.top += b.speed * delta * baseSpeedSetting;
        b.el.style.top = `${b.top}px`;
        
        // Check collision with bottom
        if (b.top > playfieldHeight - 80) { // Height of balloon is ~120px
            // Balloon reached the ground! Lose a heart.
            hearts--;
            combo = 0;
            comboEl.textContent = '0';
            updateHeartsDisplay();
            
            // Screen shake flash red effect
            playfield.classList.add('shake');
            playfield.style.borderColor = 'rgba(231, 76, 60, 0.8)';
            setTimeout(() => {
                playfield.classList.remove('shake');
                playfield.style.borderColor = '';
            }, 400);
            
            playSound('wrong');
            b.el.remove();
            balloons.splice(i, 1);
            
            if (hearts <= 0) {
                endGame();
                break;
            }
        }
    }
}

function handleInput() {
    playSound('keypress');
    
    // Highlight keys based on input
    updateKeyboardGuide();
}

function handleKeyDown(e) {
    // Spacebar submits the word
    if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        const typedVal = inputBox.value.trim();
        if (!typedVal) return;
        
        // Find matching balloon
        // Prioritize matching balloon closest to the bottom (highest top value)
        let bestMatchIdx = -1;
        let highestTop = -1;
        
        for (let i = 0; i < balloons.length; i++) {
            if (balloons[i].word === typedVal && balloons[i].top > highestTop) {
                highestTop = balloons[i].top;
                bestMatchIdx = i;
            }
        }
        
        if (bestMatchIdx !== -1) {
            // Found a match! Pop it!
            const matched = balloons[bestMatchIdx];
            
            // Visual Pop animation
            matched.el.style.transform = 'scale(1.3)';
            matched.el.style.opacity = '0';
            matched.el.style.pointerEvents = 'none';
            
            playSound('pop');
            const opts = getStepOptions();
            if (opts[4].tts) {
                speakText(matched.word, currentLang === 'ko');
            }
            
            // Clean up elements after transition
            const el = matched.el;
            setTimeout(() => el.remove(), 200);
            
            balloons.splice(bestMatchIdx, 1);
            
            // Scoring
            combo++;
            const pointsGained = 10 * Math.min(5, combo);
            score += pointsGained;
            
            scoreEl.textContent = score;
            comboEl.textContent = combo;
        } else {
            // No match
            playSound('wrong');
            inputBox.classList.add('shake');
            setTimeout(() => inputBox.classList.remove('shake'), 400);
        }
        
        // Reset input and purge browser IME composition cache (Always runs on Space press)
        inputBox.disabled = true;
        inputBox.value = '';
        inputBox.disabled = false;
        inputBox.focus();
        updateKeyboardGuide();
    }
    
    // Enter key clears the input box completely
    if (e.key === 'Enter' || e.code === 'Enter') {
        e.preventDefault();
        inputBox.value = '';
        playSound('keypress');
        updateKeyboardGuide();
    }
}

function updateKeyboardGuide() {
    // Find the balloon closest to the bottom
    if (balloons.length === 0) {
        highlightKey(null);
        return;
    }
    
    // Filter balloons matching current typing prefix
    const typedPrefix = inputBox.value;
    let candidates = balloons;
    
    if (typedPrefix) {
        candidates = balloons.filter(b => b.word.startsWith(typedPrefix));
    }
    
    // If no candidate matches, clear highlight or check default lowest
    if (candidates.length === 0) {
        highlightKey(null);
        return;
    }
    
    // Find the lowest candidate (highest top position)
    let lowestBalloon = candidates[0];
    for (let i = 1; i < candidates.length; i++) {
        if (candidates[i].top > lowestBalloon.top) {
            lowestBalloon = candidates[i];
        }
    }
    
    // Find the next key to type for this balloon
    const word = lowestBalloon.word;
    let nextChar = '';
    
    if (currentLang === 'ko') {
        const fullKeystrokes = wordToKeystrokes(word);
        const typedKeystrokes = wordToKeystrokes(typedPrefix);
        if (typedKeystrokes.length < fullKeystrokes.length) {
            nextChar = fullKeystrokes[typedKeystrokes.length];
        } else {
            nextChar = 'Enter';
        }
    } else {
        if (typedPrefix.length < word.length) {
            nextChar = word[typedPrefix.length];
        } else {
            nextChar = 'Enter';
        }
    }
    
    highlightKey(nextChar, currentLang);
}

function endGame() {
    gameRunning = false;
    cancelAnimationFrame(animationFrameId);
    
    inputBox.disabled = true;
    
    // Show game over overlay
    finalScoreEl.textContent = score;
    
    // Award stars (1 star per 50 points)
    const starsEarned = Math.floor(score / 50);
    finalStarsEl.textContent = `⭐ ${starsEarned}`;
    
    // Save to profiles
    const scoreBadges = updateStat(activeProfile, 'lastFallingScore', score, 'set');
    const starBadges = updateStat(activeProfile, 'stars', starsEarned, 'add');
    const allNewBadges = [...scoreBadges, ...starBadges];
    if (allNewBadges.length > 0 && onBadgeUnlockedCallback) {
        allNewBadges.forEach(badge => onBadgeUnlockedCallback(badge));
    }
    
    gameoverOverlay.classList.remove('hidden');
}

export function cleanupFalling() {
    gameRunning = false;
    cancelAnimationFrame(animationFrameId);
    if (spawnIntervalId) clearInterval(spawnIntervalId);
    balloons.forEach(b => b.el.remove());
    balloons = [];
}
