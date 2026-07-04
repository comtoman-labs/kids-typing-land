// js/games/sentence.js
// Mode 3: Sentence Practice - kids practice full sentences with spaces, real-time keystroke tracking, and guide highlighting.

import { highlightKey, wordToKeystrokes } from '../keyboard.js';
import { playSound, speakText } from '../sound.js';
import { updateStat, getStepOptions, getCustomWordBank } from '../state.js';

const COURSES = {
    ko: [
        {
            id: 'ko-sentences-easy',
            name: '초급 문장 연습',
            sentences: [
                "나비가 날아갑니다",
                "사과가 빨갛게 익었어요",
                "하늘에 구름이 떠 있어요",
                "토끼는 깡충깡충 뜁니다",
                "기차가 칙칙폭폭 달립니다",
                "오늘도 정말 행복해",
                "별들이 반짝반짝 빛나요",
                "사이좋게 지내자",
                "재미있는 타자 놀이",
                "우리는 가족입니다"
            ]
        }
    ],
    en: [
        {
            id: 'en-sentences-easy',
            name: 'Easy Sentences',
            sentences: [
                "The sun shines bright",
                "I love my family",
                "A butterfly can fly",
                "The dog runs fast",
                "The apple is red",
                "The sky is blue",
                "A little yellow star",
                "Happy children play",
                "A cute green frog",
                "This is a fun game"
            ]
        }
    ]
};

let currentLang = 'ko';
let activeCourse = null;
let currentSentenceIndex = 0;
let currentSentence = '';
let targetKeystrokes = [];
let typedKeystrokes = [];
let activeProfile = 'bomi';
let onBadgeUnlockedCallback = null;
let activeSentences = [];

// Stats tracking
let startTime = null;
let totalKeystrokes = 0;
let errorCount = 0;
let currentWpm = 0;
let currentAccuracy = 100;

// DOM Elements
const selectEl = document.getElementById('sentence-select');
const targetTextEl = document.getElementById('sentence-target-text');
const inputEl = document.getElementById('sentence-input-box');
const progressEl = document.getElementById('sentence-stat-progress');
const wpmEl = document.getElementById('sentence-stat-wpm');
const accEl = document.getElementById('sentence-stat-acc');

export function initSentence(profileName, lang = 'ko', onBadgeUnlocked) {
    activeProfile = profileName;
    currentLang = lang;
    onBadgeUnlockedCallback = onBadgeUnlocked;

    // Reset stats
    startTime = null;
    totalKeystrokes = 0;
    errorCount = 0;
    currentWpm = 0;
    currentAccuracy = 100;
    
    // Populate select
    populateCourses();
    
    // Bind select listener
    selectEl.onchange = (e) => {
        const courseId = e.target.value;
        const courses = COURSES[currentLang];
        activeCourse = courses.find(c => c.id === courseId) || courses[0];
        startCourse();
    };

    // Input listeners
    inputEl.oninput = handleInput;
    inputEl.onkeydown = handleKeyDown;
    
    // Start course
    startCourse();
    
    // Focus input
    setTimeout(() => {
        inputEl.disabled = false;
        inputEl.focus();
    }, 100);
}

export function setSentenceLanguage(lang) {
    currentLang = lang;
    populateCourses();
    startCourse();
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
}

function startCourse() {
    currentSentenceIndex = 0;
    startTime = null;
    totalKeystrokes = 0;
    errorCount = 0;
    currentWpm = 0;
    currentAccuracy = 100;
    
    let sentencesList = [...activeCourse.sentences];
    if (activeCourse.id === 'ko-sentences-easy' || activeCourse.id === 'en-sentences-easy') {
        sentencesList = getCustomWordBank(3, currentLang);
    }
    
    // Shuffle if random is enabled
    const opts = getStepOptions();
    if (opts[3].random) {
        for (let i = sentencesList.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [sentencesList[i], sentencesList[j]] = [sentencesList[j], sentencesList[i]];
        }
    }
    
    activeSentences = sentencesList;
    showSentence();
}

function showSentence() {
    if (!activeCourse || currentSentenceIndex >= activeSentences.length) {
        // Course finished!
        playSound('levelup');
        
        // Add stars and save progress
        const scoreBadges = updateStat(activeProfile, 'completedLessons', 1, 'add');
        const starBadges = updateStat(activeProfile, 'stars', 15, 'add'); // Get 15 stars for sentence course!
        const wpmBadges = updateStat(activeProfile, 'maxWpm', currentWpm, 'max');
        const accBadges = updateStat(activeProfile, 'avgAccuracy', currentAccuracy, 'avg');
        
        const allNewBadges = [...scoreBadges, ...starBadges, ...wpmBadges, ...accBadges];
        if (allNewBadges.length > 0 && onBadgeUnlockedCallback) {
            allNewBadges.forEach(badge => onBadgeUnlockedCallback(badge));
        }

        alert(`🎉 축하합니다! 문장 연습을 완료했어요!\n최고 타수: ${currentWpm} 타\n정확도: ${currentAccuracy}%`);
        
        currentSentenceIndex = 0; // Restart
    }
    
    currentSentence = activeSentences[currentSentenceIndex];
    
    // Enable and clear input, clear composition cache
    inputEl.disabled = true;
    inputEl.value = '';
    inputEl.disabled = false;
    inputEl.focus();
    
    // Decompose target sentence to keystrokes for guiding (include spaces!)
    if (currentLang === 'ko') {
        targetKeystrokes = wordToKeystrokes(currentSentence);
    } else {
        targetKeystrokes = currentSentence.split('');
    }
    
    typedKeystrokes = [];
    
    // Refresh display
    updateDisplay();
    updateGuidelight();
}

function updateDisplay() {
    progressEl.textContent = `진행도: ${currentSentenceIndex + 1}/${activeSentences.length}`;
    wpmEl.textContent = `타수: ${currentWpm} 타`;
    accEl.textContent = `정확도: ${currentAccuracy}%`;
    
    // Split target text into spans
    targetTextEl.innerHTML = '';
    
    const currentInputVal = inputEl.value;
    
    for (let i = 0; i < currentSentence.length; i++) {
        const span = document.createElement('span');
        span.textContent = currentSentence[i];
        
        if (i < currentInputVal.length) {
            if (currentSentence[i] === currentInputVal[i]) {
                span.classList.add('correct');
            } else {
                span.classList.add('wrong');
            }
        } else if (i === currentInputVal.length) {
            span.classList.add('next-char');
        }
        
        targetTextEl.appendChild(span);
    }
}

function updateGuidelight() {
    const nextKeyIndex = typedKeystrokes.length;
    if (nextKeyIndex < targetKeystrokes.length) {
        const nextChar = targetKeystrokes[nextKeyIndex];
        highlightKey(nextChar, currentLang);
    } else {
        highlightKey('Enter', currentLang);
    }
}

function handleInput(e) {
    if (!startTime) {
        startTime = new Date();
    }

    const typedVal = inputEl.value;
    totalKeystrokes++;
    
    // Read the typed character using TTS
    const opts = getStepOptions();
    if (e.inputType !== 'deleteContentBackward') {
        const lastChar = typedVal.slice(-1);
        if (lastChar) {
            playSound('keypress');
            if (opts[3].tts) {
                speakText(lastChar, currentLang === 'ko');
            }
        }
    }

    // Convert currently typed value into constituent keystrokes
    if (currentLang === 'ko') {
        typedKeystrokes = wordToKeystrokes(typedVal);
    } else {
        typedKeystrokes = typedVal.split('');
    }

    // Check if typed keystrokes are a valid prefix of target keystrokes
    let isPrefixCorrect = true;
    for (let i = 0; i < typedKeystrokes.length; i++) {
        if (i < targetKeystrokes.length) {
            const typedChar = currentLang === 'en' ? typedKeystrokes[i].toLowerCase() : typedKeystrokes[i];
            const targetChar = currentLang === 'en' ? targetKeystrokes[i].toLowerCase() : targetKeystrokes[i];
            if (typedChar !== targetChar) {
                isPrefixCorrect = false;
                break;
            }
        } else {
            isPrefixCorrect = false;
        }
    }

    if (!isPrefixCorrect) {
        errorCount++;
        playSound('wrong');
        inputEl.classList.add('shake');
        setTimeout(() => inputEl.classList.remove('shake'), 400);
    }

    // Calculate WPM and Accuracy
    calculateStats();
    
    // Auto-advance if fully matching
    if (typedVal === currentSentence) {
        playSound('correct');
        const opts = getStepOptions();
        if (opts[3].tts) {
            speakText(currentSentence, currentLang === 'ko');
        }
        
        inputEl.disabled = true;
        currentSentenceIndex++;
        setTimeout(showSentence, 350);
    } else {
        updateDisplay();
        updateGuidelight();
    }
}

function handleKeyDown(e) {
    if (e.key === 'Enter') {
        if (inputEl.value === currentSentence) {
            playSound('correct');
            inputEl.disabled = true;
            currentSentenceIndex++;
            showSentence();
        } else {
            // Clear input on Enter if sentence is wrong
            playSound('wrong');
            inputEl.classList.add('shake');
            setTimeout(() => inputEl.classList.remove('shake'), 400);
            
            // Clear and force reset IME
            inputEl.disabled = true;
            inputEl.value = '';
            inputEl.disabled = false;
            inputEl.focus();
            
            updateDisplay();
            updateGuidelight();
        }
    }
}

function calculateStats() {
    if (!startTime) return;
    
    const elapsedMinutes = (new Date() - startTime) / 1000 / 60;
    if (elapsedMinutes > 0.01) {
        currentWpm = Math.round(totalKeystrokes / elapsedMinutes);
    }
    
    if (totalKeystrokes > 0) {
        currentAccuracy = Math.max(0, Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100));
    }
}

export function cleanupSentence() {
    inputEl.oninput = null;
    inputEl.onkeydown = null;
}
