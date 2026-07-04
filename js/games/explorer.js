// js/games/explorer.js
// Mode 1: Keyboard Explorer - simple single key typing practice with pictures, audio, and large letters.

import { highlightKey, renderKeyboard } from '../keyboard.js';
import { playSound, speakText } from '../sound.js';
import { updateStat, getStepOptions } from '../state.js';

const EXPLORER_MAPPINGS = {
    ko: {
        'ㄱ': { word: '기차', emoji: '🚂', description: '왼손 검지 손가락' },
        'ㄴ': { word: '나비', emoji: '🦋', description: '오른손 검지 손가락' },
        'ㄷ': { word: '다람쥐', emoji: '🐿️', description: '왼손 중지 손가락' },
        'ㄹ': { word: '로봇', emoji: '🤖', description: '왼손 검지 손가락' },
        'ㅁ': { word: '모자', emoji: '👒', description: '왼손 새끼 손가락' },
        'ㅂ': { word: '바나나', emoji: '🍌', description: '왼손 새끼 손가락' },
        'ㅅ': { word: '사과', emoji: '🍎', description: '왼손 검지 손가락' },
        'ㅇ': { word: '오리', emoji: '🦆', description: '왼손 약지 손가락' },
        'ㅈ': { word: '자동차', emoji: '🚗', description: '왼손 약지 손가락' },
        'ㅊ': { word: '치즈', emoji: '🧀', description: '왼손 중지 손가락' },
        'ㅋ': { word: '쿠키', emoji: '🍪', description: '왼손 새끼 손가락' },
        'ㅌ': { word: '토끼', emoji: '🐰', description: '왼손 약지 손가락' },
        'ㅍ': { word: '포도', emoji: '🍇', description: '왼손 검지 손가락' },
        'ㅎ': { word: '하늘', emoji: '☁️', description: '왼손 검지 손가락' },
        'ㅏ': { word: '아기', emoji: '👶', description: '오른손 중지 손가락' },
        'ㅑ': { word: '야구', emoji: '⚾', description: '오른손 약지 손가락' },
        'ㅓ': { word: '어머니', emoji: '👩', description: '오른손 검지 손가락' },
        'ㅕ': { word: '여우', emoji: '🦊', description: '오른손 검지 손가락' },
        'ㅗ': { word: '오이', emoji: '🥒', description: '오른손 검지 손가락' },
        'ㅛ': { word: '요술봉', emoji: '🪄', description: '오른손 검지 손가락' },
        'ㅜ': { word: '우산', emoji: '☔', description: '오른손 검지 손가락' },
        'ㅠ': { word: '유리', emoji: '🥛', description: '오른손 검지 손가락' },
        'ㅡ': { word: '으스스 유령', emoji: '👻', description: '오른손 검지 손가락' },
        'ㅣ': { word: '이빨', emoji: '🦷', description: '오른손 약지 손가락' },
        'ㅐ': { word: '애벌레', emoji: '🐛', description: '오른손 새끼 손가락' },
        'ㅔ': { word: '에어컨', emoji: '❄️', description: '오른손 새끼 손가락' },
        '1': { word: '일 (하나)', emoji: '1️⃣', description: '왼손 새끼 손가락' },
        '2': { word: '이 (둘)', emoji: '2️⃣', description: '왼손 약지 손가락' },
        '3': { word: '삼 (셋)', emoji: '3️⃣', description: '왼손 중지 손가락' },
        '4': { word: '사 (넷)', emoji: '4️⃣', description: '왼손 검지 손가락' },
        '5': { word: '오 (다섯)', emoji: '5️⃣', description: '왼손 검지 손가락' },
        '6': { word: '육 (여섯)', emoji: '6️⃣', description: '오른손 검지 손가락' },
        '7': { word: '칠 (일곱)', emoji: '7️⃣', description: '오른손 검지 손가락' },
        '8': { word: '팔 (여덟)', emoji: '8️⃣', description: '오른손 중지 손가락' },
        '9': { word: '구 (아홉)', emoji: '9️⃣', description: '오른손 약지 손가락' },
        '0': { word: '영 (영)', emoji: '0️⃣', description: '오른손 새끼 손가락' }
    },
    en: {
        'A': { word: 'Apple (사과)', emoji: '🍎', description: '왼손 새끼 손가락' },
        'B': { word: 'Bear (곰)', emoji: '🐻', description: '오른손 검지 손가락' },
        'C': { word: 'Cat (고양이)', emoji: '🐱', description: '왼손 중지 손가락' },
        'D': { word: 'Dog (개)', emoji: '🐶', description: '왼손 중지 손가락' },
        'E': { word: 'Elephant (코끼리)', emoji: '🐘', description: '왼손 중지 손가락' },
        'F': { word: 'Fish (물고기)', emoji: '🐟', description: '왼손 검지 손가락' },
        'G': { word: 'Grapes (포도)', emoji: '🍇', description: '왼손 검지 손가락' },
        'H': { word: 'House (집)', emoji: '🏠', description: '오른손 검지 손가락' },
        'I': { word: 'Ice cream (아이스크림)', emoji: '🍦', description: '오른손 중지 손가락' },
        'J': { word: 'Jellyfish (해파리)', emoji: '🪼', description: '오른손 검지 손가락' },
        'K': { word: 'Koala (코알라)', emoji: '🐨', description: '오른손 중지 손가락' },
        'L': { word: 'Lion (사자)', emoji: '🦁', description: '오른손 약지 손가락' },
        'M': { word: 'Monkey (원숭이)', emoji: '🐒', description: '오른손 검지 손가락' },
        'N': { word: 'Nest (둥지)', emoji: '🪹', description: '오른손 검지 손가락' },
        'O': { word: 'Owl (올빼미)', emoji: '🦉', description: '오른손 약지 손가락' },
        'P': { word: 'Panda (판다)', emoji: '🐼', description: '오른손 새끼 손가락' },
        'Q': { word: 'Queen (여왕)', emoji: '👑', description: '왼손 새끼 손가락' },
        'R': { word: 'Robot (로봇)', emoji: '🤖', description: '왼손 검지 손가락' },
        'S': { word: 'Sun (태양)', emoji: '☀️', description: '왼손 약지 손가락' },
        'T': { word: 'Tiger (호랑이)', emoji: '🐯', description: '왼손 검지 손가락' },
        'U': { word: 'Umbrella (우산)', emoji: '☂️', description: '오른손 검지 손가락' },
        'V': { word: 'Violin (바이올린)', emoji: '🎻', description: '왼손 검지 손가락' },
        'W': { word: 'Watermelon (수박)', emoji: '🍉', description: '왼손 약지 손가락' },
        'X': { word: 'Xylophone (실로폰)', emoji: '🪵', description: '왼손 약지 손가락' },
        'Y': { word: 'Yo-yo (요요)', emoji: '🪀', description: '오른손 검지 손가락' },
        'Z': { word: 'Zebra (얼룩말)', emoji: '🦓', description: '왼손 새끼 손가락' },
        '1': { word: 'One (하나)', emoji: '1️⃣', description: '왼손 새끼 손가락' },
        '2': { word: 'Two (둘)', emoji: '2️⃣', description: '왼손 약지 손가락' },
        '3': { word: 'Three (셋)', emoji: '3️⃣', description: '왼손 중지 손가락' },
        '4': { word: 'Four (넷)', emoji: '4️⃣', description: '왼손 검지 손가락' },
        '5': { word: 'Five (다섯)', emoji: '5️⃣', description: '왼손 검지 손가락' },
        '6': { word: 'Six (여섯)', emoji: '6️⃣', description: '오른손 검지 손가락' },
        '7': { word: 'Seven (일곱)', emoji: '7️⃣', description: '오른손 검지 손가락' },
        '8': { word: 'Eight (여덟)', emoji: '8️⃣', description: '오른손 중지 손가락' },
        '9': { word: 'Nine (아홉)', emoji: '9️⃣', description: '오른손 약지 손가락' },
        '0': { word: 'Zero (영)', emoji: '0️⃣', description: '오른손 새끼 손가락' }
    }
};

const COURSES = {
    ko: [
        { id: 'ko-consonants', name: '한글 자음 익히기', lang: 'ko', keys: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'] },
        { id: 'ko-vowels', name: '한글 모음 익히기', lang: 'ko', keys: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ', 'ㅐ', 'ㅔ'] },
        { id: 'ko-left', name: '왼손 익히기', lang: 'ko', keys: ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅋ', 'ㅌ', 'ㅊ', 'ㅍ'] },
        { id: 'ko-right', name: '오른손 익히기', lang: 'ko', keys: ['ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ', 'ㅠ', 'ㅜ', 'ㅡ'] },
        { id: 'ko-numbers', name: '숫자 익히기', lang: 'ko', keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] },
        { id: 'ko-english', name: '영어 익히기', lang: 'en', keys: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'] }
    ],
    en: [
        { id: 'en-alphabet', name: '영어 알파벳 익히기', lang: 'en', keys: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'] },
        { id: 'en-left', name: '왼손 익히기 (Left Hand)', lang: 'en', keys: ['Q', 'W', 'E', 'R', 'T', 'A', 'S', 'D', 'F', 'G', 'Z', 'X', 'C', 'V'] },
        { id: 'en-right', name: '오른손 익히기 (Right Hand)', lang: 'en', keys: ['Y', 'U', 'I', 'O', 'P', 'H', 'J', 'K', 'L', 'N', 'M'] },
        { id: 'en-numbers', name: '숫자 익히기 (Numbers)', lang: 'en', keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] }
    ]
};

let currentLang = 'ko';
let activeCourse = null;
let currentTargetChar = '';
let activeProfile = 'bomi';
let onBadgeUnlockedCallback = null;
let currentKeyIndex = 0;

// DOM Elements
const targetCharEl = document.getElementById('explorer-target-char');
const targetMeaningEl = document.getElementById('explorer-meaning');
const targetDescEl = document.getElementById('explorer-char-description');
const explorerCard = document.querySelector('.explorer-card');
const selectEl = document.getElementById('explorer-select');

export function initExplorer(profileName, lang = 'ko', onBadgeUnlocked) {
    activeProfile = profileName;
    currentLang = lang;
    onBadgeUnlockedCallback = onBadgeUnlocked;
    
    populateCourses();
    
    selectEl.onchange = (e) => {
        const courseId = e.target.value;
        const list = COURSES[currentLang];
        activeCourse = list.find(c => c.id === courseId) || list[0];
        
        // Refresh keyboard view to match the course's layout language
        renderKeyboard('virtual-keyboard', activeCourse.lang, false);
        currentKeyIndex = 0;
        nextChar();
    };
    
    currentKeyIndex = 0;
    nextChar();
}

function populateCourses() {
    selectEl.innerHTML = '';
    const list = COURSES[currentLang];
    list.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        selectEl.appendChild(opt);
    });
    
    activeCourse = list[0];
    renderKeyboard('virtual-keyboard', activeCourse.lang, false);
    currentKeyIndex = 0;
}

function nextChar() {
    if (!activeCourse) return;
    
    const list = EXPLORER_MAPPINGS[activeCourse.lang];
    const keys = activeCourse.keys;
    const opts = getStepOptions();
    let nextKey = '';
    
    if (opts[1].random) {
        nextKey = keys[Math.floor(Math.random() * keys.length)];
        // Avoid showing the exact same key twice in a row
        while (nextKey === currentTargetChar && keys.length > 1) {
            nextKey = keys[Math.floor(Math.random() * keys.length)];
        }
    } else {
        nextKey = keys[currentKeyIndex % keys.length];
        currentKeyIndex++;
    }
    
    currentTargetChar = nextKey;
    const info = list[currentTargetChar];
    
    // Update DOM
    targetCharEl.textContent = currentTargetChar;
    targetMeaningEl.innerHTML = `${info.emoji} ${info.word}`;
    targetDescEl.textContent = info.description;
    
    // Guide highlight on the virtual keyboard
    highlightKey(currentTargetChar, activeCourse.lang);
}

export function setExplorerLanguage(lang) {
    currentLang = lang;
    populateCourses();
    nextChar();
}

export function handleExplorerInput(char) {
    if (!activeCourse) return false;
    
    let matched = false;
    
    if (activeCourse.lang === 'en') {
        matched = (char.toLowerCase() === currentTargetChar.toLowerCase());
    } else {
        matched = (char === currentTargetChar);
    }
    
    if (matched) {
        // Exploding popup visual effect
        explorerCard.classList.remove('animate-bounce-slow');
        explorerCard.classList.add('pop');
        
        playSound('correct');
        const opts = getStepOptions();
        if (opts[1].tts) {
            speakText(currentTargetChar, activeCourse.lang === 'ko');
        }
        
        // Update user profile statistics
        const newBadges = updateStat(activeProfile, 'explorerKeysPressed', 1, 'add');
        if (newBadges.length > 0 && onBadgeUnlockedCallback) {
            newBadges.forEach(badge => onBadgeUnlockedCallback(badge));
        }
        
        // Grant star points sometimes (every 5 key presses)
        const profile = updateStat(activeProfile, 'stars', 1, 'add');
        
        setTimeout(() => {
            explorerCard.classList.remove('pop');
            explorerCard.classList.add('animate-bounce-slow');
            nextChar();
        }, 500);
        
        return true;
    } else {
        // Wrong key
        playSound('wrong');
        explorerCard.classList.add('shake');
        setTimeout(() => {
            explorerCard.classList.remove('shake');
        }, 400);
        return false;
    }
}

export function cleanupExplorer() {
    selectEl.onchange = null;
}
