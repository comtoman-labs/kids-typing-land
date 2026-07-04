// js/state.js
// Handles user profile loading, saving, statistics tracking, and achievements (badges).

const STORAGE_KEY_PREFIX = 'kids_typing_game_';

const DEFAULT_PROFILE = {
    stars: 0,
    maxWpm: 0,
    avgAccuracy: 0,
    completedLessons: 0,
    explorerKeysPressed: 0,
    badges: [] // Array of badge IDs
};

export const BADGES = [
    { id: 'first_step', name: '자판 탐험가', desc: '자판 탐험에서 키를 5번 눌렀어요!', icon: '🧭' },
    { id: 'explorer_master', name: '자판 박사', desc: '자판 탐험에서 키를 30번 눌렀어요!', icon: '🎓' },
    { id: 'practice_start', name: '열공 어린이', desc: '낱말 연습을 1회 마쳤어요!', icon: '✍️' },
    { id: 'speed_100', name: '100타 돌파', desc: '최고 타수 100타를 돌파했어요!', icon: '⚡' },
    { id: 'speed_200', name: '타자 마법사', desc: '최고 타수 200타를 돌파했어요!', icon: '🧙' },
    { id: 'accuracy_perfect', name: '정확도 왕', desc: '100% 정확도로 낱말을 입력했어요!', icon: '🎯' },
    { id: 'falling_rookie', name: '풍선 사냥꾼', desc: '풍선 게임에서 300점을 얻었어요!', icon: '🎈' },
    { id: 'falling_master', name: '풍선 대왕', desc: '풍선 게임에서 1000점을 얻었어요!', icon: '👑' }
];

let currentProfileName = 'bomi';
let currentProfileData = { ...DEFAULT_PROFILE };

export function setCurrentProfile(name) {
    currentProfileName = name;
    currentProfileData = loadProfile(name);
}

export function getCurrentProfileName() {
    return currentProfileName;
}

export function getCurrentProfile() {
    return currentProfileData;
}

export function loadProfile(name) {
    const raw = localStorage.getItem(STORAGE_KEY_PREFIX + name);
    if (!raw) {
        return { ...DEFAULT_PROFILE, badges: [] };
    }
    try {
        const parsed = JSON.parse(raw);
        // Ensure all default keys exist
        return { ...DEFAULT_PROFILE, ...parsed };
    } catch (e) {
        console.error('Error parsing profile data for ' + name, e);
        return { ...DEFAULT_PROFILE, badges: [] };
    }
}

export function saveProfile(name = currentProfileName, data = currentProfileData) {
    localStorage.setItem(STORAGE_KEY_PREFIX + name, JSON.stringify(data));
}

// Update numeric statistic and check if badges are unlocked
export function updateStat(name, key, value, mode = 'add') {
    const data = loadProfile(name);
    
    if (mode === 'add') {
        data[key] = (data[key] || 0) + value;
    } else if (mode === 'max') {
        data[key] = Math.max(data[key] || 0, value);
    } else if (mode === 'avg') {
        if (data[key] === 0) {
            data[key] = value;
        } else {
            data[key] = Math.round((data[key] + value) / 2);
        }
    } else if (mode === 'set') {
        data[key] = value;
    }

    // Check achievements
    const newlyUnlocked = [];
    BADGES.forEach(badge => {
        if (data.badges.includes(badge.id)) return;

        let unlock = false;
        if (badge.id === 'first_step' && data.explorerKeysPressed >= 5) unlock = true;
        if (badge.id === 'explorer_master' && data.explorerKeysPressed >= 30) unlock = true;
        if (badge.id === 'practice_start' && data.completedLessons >= 1) unlock = true;
        if (badge.id === 'speed_100' && data.maxWpm >= 100) unlock = true;
        if (badge.id === 'speed_200' && data.maxWpm >= 200) unlock = true;
        if (badge.id === 'accuracy_perfect' && key === 'avgAccuracy' && value === 100) unlock = true;
        if (badge.id === 'falling_rookie' && key === 'lastFallingScore' && value >= 300) unlock = true;
        if (badge.id === 'falling_master' && key === 'lastFallingScore' && value >= 1000) unlock = true;

        if (unlock) {
            data.badges.push(badge.id);
            newlyUnlocked.push(badge);
        }
    });

    saveProfile(name, data);
    
    if (name === currentProfileName) {
        currentProfileData = data;
    }

    return newlyUnlocked; // Return any new badges unlocked in this operation
}

// ----------------------------------------------------
// Option Page Settings & Custom Profiles List Methods
// ----------------------------------------------------

export function getProfilesList() {
    const raw = localStorage.getItem('kids_typing_profiles');
    if (!raw) {
        // Default initial profiles list
        const defaults = [
            { id: 'bomi', name: '보미', tag: '솜사탕 나라', emoji: '🌸', class: 'card-bomi' },
            { id: 'juni', name: '주니', tag: '우주 탐험선', emoji: '🚀', class: 'card-juni' }
        ];
        localStorage.setItem('kids_typing_profiles', JSON.stringify(defaults));
        return defaults;
    }
    return JSON.parse(raw);
}

export function saveProfilesList(list) {
    localStorage.setItem('kids_typing_profiles', JSON.stringify(list));
}

export function getStepOptions() {
    const raw = localStorage.getItem('kids_typing_step_options');
    const defaults = {
        1: { random: true, tts: true },
        2: { random: false, tts: true },
        3: { random: false, tts: true },
        4: { random: true, tts: true }
    };
    if (!raw) {
        localStorage.setItem('kids_typing_step_options', JSON.stringify(defaults));
        return defaults;
    }
    return JSON.parse(raw);
}

export function saveStepOptions(opts) {
    localStorage.setItem('kids_typing_step_options', JSON.stringify(opts));
}

export const DEFAULTS_WORD_BANKS = {
    2: {
        ko: ['나비', '두부', '구두', '나무', '어부', '머리', '다리', '소리', '아이', '가구', '나이', '고기', '바다', '모래'],
        en: ['cat', 'dog', 'box', 'sun', 'boy', 'toy', 'hat', 'cup', 'bed', 'red', 'fox', 'hen', 'pig', 'bag']
    },
    3: {
        ko: ["나비가 날아갑니다", "사과가 빨갛게 익었어요", "하늘에 구름이 떠 있어요", "토끼는 깡충깡충 뜁니다", "기차가 칙칙폭폭 달립니다", "오늘도 정말 행복해", "별들이 반짝반짝 빛나요", "사이좋게 지내자", "재미있는 타자 놀이", "우리는 가족입니다"],
        en: ["The sun shines bright", "I love my family", "A butterfly can fly", "The dog runs fast", "The apple is red", "The sky is blue", "A little yellow star", "Happy children play", "A cute green frog", "This is a fun game"]
    },
    4: {
        ko: ['하늘', '구름', '바람', '햇살', '여름', '바다', '나무', '나비', '강물', '친구', '가족', '사랑', '노래', '마음', '미소', '행복', '우주', '로봇', '과자', '우유', '사과', '포도', '바나나', '수박', '참외', '딸기', '토끼', '사자', '호랑이', '기린', '판다', '곰', '여우', '기차', '비행기', '자동차', '자전거', '피아노', '풍선', '인형'],
        en: ['sky', 'blue', 'wind', 'rain', 'star', 'sun', 'moon', 'cloud', 'tree', 'leaf', 'frog', 'duck', 'fish', 'bird', 'lion', 'bear', 'cake', 'milk', 'apple', 'grape', 'sweet', 'happy', 'smile', 'love', 'home', 'play', 'game', 'train', 'ship', 'cute', 'jump', 'song', 'baby', 'cat', 'dog', 'fox', 'deer', 'rose', 'star', 'gold']
    }
};

export function getCustomWordBank(step, lang = 'ko') {
    const key = `kids_typing_custom_bank_${step}_${lang}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : DEFAULTS_WORD_BANKS[step][lang];
}

export function saveCustomWordBank(step, lang, list) {
    const key = `kids_typing_custom_bank_${step}_${lang}`;
    localStorage.setItem(key, JSON.stringify(list));
}


