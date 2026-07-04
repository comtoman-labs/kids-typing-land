// js/games/practice.js
// Mode 2: Word Practice - interactive lessons covering home rows, top rows, bottom rows, and child-friendly categories.

import { highlightKey, wordToKeystrokes, decomposeHangeul } from '../keyboard.js';
import { playSound, speakText } from '../sound.js';
import { updateStat, getStepOptions, getCustomWordBank } from '../state.js';

const COURSES = {
    ko: [
        { id: 'ko-home', name: '자리: 기준 자리 (ㅁㄴㅇㄹ / ㅓㅏㅣ)', words: ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅓ', 'ㅏ', 'ㅣ', '나', '너', '머', '어', '아이', '나라', '모래'] },
        { id: 'ko-top', name: '자리: 윗 자리 (ㅂㅈㄷㄱㅅ / ㅕㅑㅐㅔ)', words: ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ', '새', '개', '쥐', '가다', '자다', '모기', '세계'] },
        { id: 'ko-bottom', name: '자리: 밑 자리 (ㅋㅌㅊㅍ / ㅠㅜㅡ)', words: ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ', '코', '피', '무', '차', '포도', '카드', '쿠키', '나무', '우주'] },
        { id: 'ko-words-easy', name: '단어: 쉬운 낱말', words: ['사과', '나비', '구두', '바지', '우산', '오리', '기차', '모자', '토끼', '하늘'] },
        { id: 'ko-words-animal', name: '단어: 귀여운 동물', words: ['사자', '호랑이', '곰', '여우', '코끼리', '기린', '토끼', '원숭이', '강아지', '고양이'] },
        { id: 'ko-words-food', name: '단어: 맛있는 음식', words: ['피자', '우유', '수박', '국수', '과자', '젤리', '빵', '사탕', '포도', '바나나'] }
    ],
    en: [
        { id: 'en-home', name: 'Row: Home Row (asdf / jkl;)', words: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'sad', 'lad', 'dad', 'fall', 'ask', 'alas', 'salad'] },
        { id: 'en-top', name: 'Row: Top Row (qwerty / uiop)', words: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'wet', 'try', 'our', 'pot', 'tree', 'power', 'quiet'] },
        { id: 'en-bottom', name: 'Row: Bottom Row (zxcvbnm)', words: ['z', 'x', 'c', 'v', 'b', 'n', 'm', 'cab', 'van', 'zoo', 'box', 'cow', 'fox', 'cat', 'dog', 'voice'] },
        { id: 'en-words-easy', name: 'Words: Easy Words', words: ['cat', 'dog', 'sun', 'toy', 'box', 'cup', 'hat', 'run', 'fly', 'happy', 'cute', 'star', 'blue', 'pink'] },
        { id: 'en-words-animals', name: 'Words: Animals', words: ['lion', 'bear', 'duck', 'bird', 'fish', 'frog', 'panda', 'tiger', 'rabbit', 'monkey', 'zebra'] },
        { id: 'en-words-nature', name: 'Words: Nature', words: ['tree', 'star', 'moon', 'rain', 'wind', 'snow', 'flower', 'cloud', 'river', 'sea', 'grass'] }
    ]
};

let currentLang = 'ko';
let activeCourse = null;
let currentWordIndex = 0;
let currentWord = '';
let targetKeystrokes = [];
let typedKeystrokes = [];
let activeProfile = 'bomi';
let onBadgeUnlockedCallback = null;
let activeWords = [];

// Stats tracking
let startTime = null;
let totalKeystrokes = 0;
let errorCount = 0;
let currentWpm = 0;
let currentAccuracy = 100;

// DOM Elements
const selectEl = document.getElementById('practice-select');
const targetWordEl = document.getElementById('practice-target-word');
const romanizationEl = document.getElementById('practice-romanization');
const inputEl = document.getElementById('practice-input-box');
const progressEl = document.getElementById('practice-stat-progress');
const wpmEl = document.getElementById('practice-stat-wpm');
const accEl = document.getElementById('practice-stat-acc');

export function initPractice(profileName, lang = 'ko', onBadgeUnlocked) {
    activeProfile = profileName;
    currentLang = lang;
    onBadgeUnlockedCallback = onBadgeUnlocked;

    // Reset stats
    startTime = null;
    totalKeystrokes = 0;
    errorCount = 0;
    currentWpm = 0;
    currentAccuracy = 100;
    
    // Populate course options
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
    
    // Focus input
    setTimeout(() => inputEl.focus(), 100);
    
    // Initialize course
    startCourse();
}

export function setPracticeLanguage(lang) {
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
    
    // Default to the first word course (e.g. ko-words-easy or en-words-easy) to display words instead of consonants/vowels first
    const defaultCourse = list.find(c => c.id.includes('words')) || list[0];
    activeCourse = defaultCourse;
    selectEl.value = defaultCourse.id;
}


function startCourse() {
    currentWordIndex = 0;
    startTime = null;
    totalKeystrokes = 0;
    errorCount = 0;
    currentWpm = 0;
    currentAccuracy = 100;
    
    let wordsList = [...activeCourse.words];
    if (activeCourse.id === 'ko-words-easy' || activeCourse.id === 'en-words-easy') {
        wordsList = getCustomWordBank(2, currentLang);
    }
    
    // Shuffle if random is enabled
    const opts = getStepOptions();
    if (opts[2].random) {
        for (let i = wordsList.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [wordsList[i], wordsList[j]] = [wordsList[j], wordsList[i]];
        }
    }
    
    activeWords = wordsList;
    showWord();
}

// Convert Korean keystroke letters into corresponding English keyboard keys
// E.g., 'ㄱ' -> 'r', 'ㅅ' -> 't', 'ㅏ' -> 'k'
const KR_TO_EN_KEY = {
    'ㅂ': 'q', 'ㅃ': 'Q', 'ㅈ': 'w', 'ㅉ': 'W', 'ㄷ': 'e', 'ㄸ': 'E', 'ㄱ': 'r', 'ㄲ': 'R',
    'ㅅ': 't', 'ㅆ': 'T', 'ㅛ': 'y', 'ㅕ': 'u', 'ㅑ': 'i', 'ㅐ': 'o', 'ㅒ': 'O', 'ㅔ': 'p', 'ㅖ': 'P',
    'ㅁ': 'a', 'ㄴ': 's', 'ㅇ': 'd', 'ㄹ': 'f', 'ㅎ': 'g', 'ㅗ': 'h', 'ㅓ': 'j', 'ㅏ': 'k', 'ㅣ': 'l',
    'ㅋ': 'z', 'ㅌ': 'x', 'ㅊ': 'c', 'ㅍ': 'v', 'ㅠ': 'b', 'ㅜ': 'n', 'ㅡ': 'm'
};

function showWord() {
    if (!activeCourse || currentWordIndex >= activeWords.length) {
        // Course finished!
        playSound('levelup');
        
        // Add stars and save progress
        const scoreBadges = updateStat(activeProfile, 'completedLessons', 1, 'add');
        const starBadges = updateStat(activeProfile, 'stars', 10, 'add'); // Get 10 stars for completing a course!
        const wpmBadges = updateStat(activeProfile, 'maxWpm', currentWpm, 'max');
        const accBadges = updateStat(activeProfile, 'avgAccuracy', currentAccuracy, 'avg');
        
        const allNewBadges = [...scoreBadges, ...starBadges, ...wpmBadges, ...accBadges];
        if (allNewBadges.length > 0 && onBadgeUnlockedCallback) {
            allNewBadges.forEach(badge => onBadgeUnlockedCallback(badge));
        }

        alert(`🎉 축하합니다! 코스를 완료했어요!\n최고 타수: ${currentWpm} 타\n정확도: ${currentAccuracy}%`);
        
        currentWordIndex = 0; // Restart
    }
    
    currentWord = activeWords[currentWordIndex];
    
    // Force disable/enable cycle to completely purge browser IME composition cache
    inputEl.disabled = true;
    inputEl.value = '';
    inputEl.disabled = false;
    inputEl.focus();

    
    // Decompose target word to keystrokes for guiding on the virtual keyboard
    if (currentLang === 'ko') {
        targetKeystrokes = wordToKeystrokes(currentWord);
        // Show English key mapping guide for Korean letters
        const romanGuide = targetKeystrokes.map(k => `${k}(${KR_TO_EN_KEY[k] || ''})`).join(' ');
        romanizationEl.textContent = romanGuide;
    } else {
        targetKeystrokes = currentWord.split('');
        romanizationEl.textContent = currentWord.toUpperCase();
    }
    
    typedKeystrokes = [];
    
    // Refresh display
    updateDisplay();
    updateGuidelight();
}

function updateDisplay() {
    progressEl.textContent = `진행도: ${currentWordIndex + 1}/${activeWords.length}`;
    wpmEl.textContent = `타수: ${currentWpm} 타`;
    accEl.textContent = `정확도: ${currentAccuracy}%`;
    
    // Split target word into spans to color correctly typed parts
    targetWordEl.innerHTML = '';
    
    const currentInputVal = inputEl.value;
    
    // Check characters one by one
    for (let i = 0; i < currentWord.length; i++) {
        const span = document.createElement('span');
        span.textContent = currentWord[i];
        
        if (i < currentInputVal.length) {
            if (currentWord[i] === currentInputVal[i]) {
                span.classList.add('correct');
            } else {
                span.classList.add('wrong');
            }
        } else if (i === currentInputVal.length) {
            span.classList.add('next-char');
        }
        
        targetWordEl.appendChild(span);
    }
}

function updateGuidelight() {
    // Determine the next key that needs to be typed
    // We compare typed keystrokes with target keystrokes
    const nextKeyIndex = typedKeystrokes.length;
    if (nextKeyIndex < targetKeystrokes.length) {
        const nextChar = targetKeystrokes[nextKeyIndex];
        highlightKey(nextChar, currentLang);
    } else {
        // No key left to type, expecting Enter or next character space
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
            if (opts[2].tts) {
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
    
    // Check if the word is fully typed and matches
    if (typedVal === currentWord) {
        playSound('correct');
        const opts = getStepOptions();
        if (opts[2].tts) {
            speakText(currentWord, currentLang === 'ko');
        }
        
        // Disable input box immediately to stop typing and flush current IME composition state
        inputEl.disabled = true;
        
        currentWordIndex++;
        setTimeout(showWord, 350);
    } else {
        updateDisplay();
        updateGuidelight();
    }
}

function handleKeyDown(e) {
    // If Space is pressed, clear the input box completely
    if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        inputEl.value = '';
        typedKeystrokes = [];
        updateDisplay();
        updateGuidelight();
        playSound('keypress');
        return;
    }

    // If they hit Enter but it hasn't automatically advanced
    if (e.key === 'Enter') {
        if (inputEl.value === currentWord) {
            playSound('correct');
            currentWordIndex++;
            showWord();
        } else {
            playSound('wrong');
        }
    }
}


function calculateStats() {
    if (!startTime) return;
    
    const elapsedMinutes = (new Date() - startTime) / 1000 / 60;
    if (elapsedMinutes > 0.01) {
        // CPM (Characters Per Minute) = total keystrokes / elapsed minutes
        currentWpm = Math.round(totalKeystrokes / elapsedMinutes);
    }
    
    if (totalKeystrokes > 0) {
        currentAccuracy = Math.max(0, Math.round(((totalKeystrokes - errorCount) / totalKeystrokes) * 100));
    }
}

export function cleanupPractice() {
    inputEl.oninput = null;
    inputEl.onkeydown = null;
}
