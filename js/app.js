// js/app.js
// Main Application Controller. Coordinates profile view, menu dashboard, sub-games, and global physical keyboard hooks.

import { 
    setCurrentProfile, 
    getCurrentProfileName, 
    getCurrentProfile, 
    updateStat, 
    BADGES,
    getProfilesList,
    saveProfilesList,
    getStepOptions,
    saveStepOptions,
    getCustomWordBank,
    saveCustomWordBank
} from './state.js';

import { 
    toggleSound, 
    isSoundEnabled, 
    toggleTts, 
    isTtsEnabled, 
    playSound 
} from './sound.js';

import { 
    renderKeyboard, 
    pressKey, 
    releaseKey, 
    clearAllKeys, 
    highlightKey,
    getCharFromCode
} from './keyboard.js';

// Games imports
import { initExplorer, handleExplorerInput, setExplorerLanguage, cleanupExplorer } from './games/explorer.js';
import { initPractice, setPracticeLanguage, cleanupPractice } from './games/practice.js';
import { initSentence, setSentenceLanguage, cleanupSentence } from './games/sentence.js';
import { initFalling, cleanupFalling } from './games/falling.js';


// Application state variables
let currentLanguage = 'ko'; // 'ko' or 'en'
let currentView = 'profile-view';
let activeMode = null; // 'explorer', 'practice', 'sentence', 'falling'
let shiftActive = false;

// DOM Elements cache
const appEl = document.getElementById('app');
const profileView = document.getElementById('profile-view');
const menuView = document.getElementById('menu-view');
const gameView = document.getElementById('game-view');

const btnChangeProfile = document.getElementById('btn-change-profile');
const btnBackToMenu = document.getElementById('btn-back-to-menu');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const btnToggleTts = document.getElementById('btn-toggle-tts');
const btnToggleLang = document.getElementById('btn-toggle-lang');
const btnGlobalTheme = document.getElementById('btn-global-theme');


// Stats Elements
const statStars = document.getElementById('stat-stars');
const statWpm = document.getElementById('stat-wpm');
const statAccuracy = document.getElementById('stat-accuracy');
const badgesList = document.getElementById('badges-list');
const currentUserAvatar = document.getElementById('current-user-avatar');
const currentUserName = document.getElementById('current-user-name');

// Game subviews
const subviewExplorer = document.getElementById('game-sub-explorer');
const subviewPractice = document.getElementById('game-sub-practice');
const subviewSentence = document.getElementById('game-sub-sentence');
const subviewFalling = document.getElementById('game-sub-falling');
const gameModeBadge = document.getElementById('game-mode-badge');

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupProfileSelection();
    setupGlobalControls();
    setupKeyboardListeners();
    setupSettings();
});

function initTheme() {
    const themePref = localStorage.getItem('theme_pref');
    if (themePref === 'dark') {
        document.body.classList.add('dark-mode');
        if (btnGlobalTheme) btnGlobalTheme.textContent = '🌙';
    } else {
        document.body.classList.remove('dark-mode');
        if (btnGlobalTheme) btnGlobalTheme.textContent = '☀️';
    }

    if (btnGlobalTheme) {
        btnGlobalTheme.onclick = () => {
            playSound('keypress');
            const isDark = document.body.classList.toggle('dark-mode');
            btnGlobalTheme.textContent = isDark ? '🌙' : '☀️';
            localStorage.setItem('theme_pref', isDark ? 'dark' : 'light');
        };
    }
}


// 1. Profile View configuration
function setupProfileSelection() {
    const container = document.querySelector('.profile-cards');
    if (!container) return;
    container.innerHTML = '';
    
    const list = getProfilesList();
    list.forEach(p => {
        const card = document.createElement('div');
        card.className = `profile-card ${p.class || ''}`;
        card.dataset.profile = p.id;
        
        card.innerHTML = `
            <div class="avatar-wrapper">
                <span class="avatar-emoji">${p.emoji || '👤'}</span>
            </div>
            <h2 class="profile-name">${p.name}</h2>
            <span class="profile-tag">${p.tag || ''}</span>
        `;
        
        card.addEventListener('click', () => {
            selectProfile(p.id);
        });
        container.appendChild(card);
    });
}

function selectProfile(profileName) {
    setCurrentProfile(profileName);
    
    // Find profile details for theme class
    const list = getProfilesList();
    const p = list.find(x => x.id === profileName) || list[0];
    const themeSuffix = p.class ? p.class.replace('card-', '') : 'bomi';
    
    // Set visual theme classes
    document.body.className = `theme-${themeSuffix}`;
    
    // Update dashboard metrics
    updateDashboard();
    
    // Play enter sound
    playSound('correct');
    
    // Move to Menu
    switchView('menu-view');
}

function updateDashboard() {
    const profile = getCurrentProfile();
    const name = getCurrentProfileName();
    
    // Find the profile details
    const list = getProfilesList();
    const p = list.find(x => x.id === name) || { name: '보미', emoji: '🌸' };
    
    // Update labels
    currentUserAvatar.textContent = p.emoji || '👤';
    currentUserName.textContent = p.name;
    
    statStars.textContent = profile.stars;
    statWpm.textContent = `${profile.maxWpm} 타`;
    statAccuracy.textContent = `${profile.avgAccuracy}%`;
    
    // Render badges
    badgesList.innerHTML = '';
    BADGES.forEach(badge => {
        const item = document.createElement('div');
        const isUnlocked = profile.badges.includes(badge.id);
        item.className = `badge-item ${isUnlocked ? '' : 'locked'}`;
        item.title = badge.desc;
        
        item.innerHTML = `
            <span class="badge-icon">${badge.icon}</span>
            <span class="badge-name">${badge.name}</span>
        `;
        badgesList.appendChild(item);
    });
}

// 2. Global controls configuration
function setupGlobalControls() {
    // Change profile
    btnChangeProfile.onclick = () => {
        playSound('keypress');
        switchView('profile-view');
        document.body.className = 'theme-default';
    };

    // Return to Menu
    btnBackToMenu.onclick = () => {
        playSound('keypress');
        exitGame();
    };

    // Toggle Audio
    btnToggleSound.onclick = () => {
        const enabled = toggleSound();
        btnToggleSound.textContent = enabled ? '🔊' : '🔇';
        btnToggleSound.classList.toggle('off', !enabled);
    };

    // Toggle Read-aloud Speech (TTS)
    btnToggleTts.onclick = () => {
        const enabled = toggleTts();
        btnToggleTts.textContent = enabled ? '🗣️' : '🔇';
        btnToggleTts.classList.toggle('off', !enabled);
    };

    // Toggle Keyboard Language layout
    btnToggleLang.onclick = () => {
        playSound('keypress');
        currentLanguage = currentLanguage === 'ko' ? 'en' : 'ko';
        btnToggleLang.textContent = currentLanguage.toUpperCase();
        
        // Refresh keyboard view
        renderKeyboard('virtual-keyboard', currentLanguage, shiftActive);
        
        // Let active game adjust
        if (activeMode === 'explorer') {
            setExplorerLanguage(currentLanguage);
        } else if (activeMode === 'practice') {
            setPracticeLanguage(currentLanguage);
        } else if (activeMode === 'sentence') {
            setSentenceLanguage(currentLanguage);
        } else if (activeMode === 'falling') {
            cleanupFalling();
            initFalling(getCurrentProfileName(), currentLanguage, handleBadgeUnlocked);
        }
    };

    // Menu mode selection cards
    const modeCards = document.querySelectorAll('.mode-card');
    modeCards.forEach(card => {
        card.addEventListener('click', () => {
            const mode = card.dataset.mode;
            enterGame(mode);
        });
    });
}

// Switch between full views
function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    currentView = viewId;
}

// 3. Game execution flows
function enterGame(mode) {
    activeMode = mode;
    switchView('game-view');
    clearAllKeys();
    
    // Hide all subviews
    subviewExplorer.classList.remove('active');
    subviewPractice.classList.remove('active');
    subviewSentence.classList.remove('active');
    subviewFalling.classList.remove('active');
    
    const keyboardWrapper = document.querySelector('.keyboard-wrapper');
    if (mode === 'falling') {
        gameView.classList.add('falling-active');
        keyboardWrapper.classList.add('hidden');
    } else {
        gameView.classList.remove('falling-active');
        keyboardWrapper.classList.remove('hidden');
    }
    
    // Draw initial keyboard
    renderKeyboard('virtual-keyboard', currentLanguage, shiftActive);
    
    // Init target game mode
    if (mode === 'explorer') {
        gameModeBadge.textContent = '1단계: 자판 익히기';
        subviewExplorer.classList.add('active');
        initExplorer(getCurrentProfileName(), currentLanguage, handleBadgeUnlocked);
    } else if (mode === 'practice') {
        gameModeBadge.textContent = '2단계: 단어 연습';
        subviewPractice.classList.add('active');
        initPractice(getCurrentProfileName(), currentLanguage, handleBadgeUnlocked);
    } else if (mode === 'sentence') {
        gameModeBadge.textContent = '3단계: 문장 연습';
        subviewSentence.classList.add('active');
        initSentence(getCurrentProfileName(), currentLanguage, handleBadgeUnlocked);
    } else if (mode === 'falling') {
        gameModeBadge.textContent = '4단계: 풍선 터뜨리기';
        subviewFalling.classList.add('active');
        initFalling(getCurrentProfileName(), currentLanguage, handleBadgeUnlocked);
    }
}


function exitGame() {
    // Terminate loops & event binds
    if (activeMode === 'explorer') {
        cleanupExplorer();
    } else if (activeMode === 'practice') {
        cleanupPractice();
    } else if (activeMode === 'sentence') {
        cleanupSentence();
    } else if (activeMode === 'falling') {
        cleanupFalling();
    }
    
    gameView.classList.remove('falling-active');
    document.querySelector('.keyboard-wrapper').classList.remove('hidden');
    
    activeMode = null;
    updateDashboard(); // reload stats
    switchView('menu-view');
}


// 4. Physical Keyboard hooks
function setupKeyboardListeners() {
    document.addEventListener('keydown', (e) => {
        if (currentView !== 'game-view') return;
        
        // Highlight visual keys on virtual keyboard
        pressKey(e.code);
        
        // Manage Shift status changes
        if (e.key === 'Shift') {
            shiftActive = true;
            renderKeyboard('virtual-keyboard', currentLanguage, shiftActive);
            return;
        }

        // Special handling for key explorer to intercept inputs without an active input element
        if (activeMode === 'explorer') {
            // Prevent default browser behavior for Space/Backspace/Tab/Enter
            if (e.code === 'Space' || e.code === 'Tab' || e.code === 'Enter') {
                e.preventDefault();
            }
            
            // Map character based on physical key code and selected app language
            const getChar = getCharFromCode(e.code, currentLanguage, shiftActive);
            if (getChar) {
                handleExplorerInput(getChar);
            }
        }

    });

    document.addEventListener('keyup', (e) => {
        if (currentView !== 'game-view') return;
        
        releaseKey(e.code);
        
        if (e.key === 'Shift') {
            shiftActive = false;
            renderKeyboard('virtual-keyboard', currentLanguage, shiftActive);
        }
    });
}

// 5. Reward unlock popups
function handleBadgeUnlocked(badge) {
    playSound('levelup');
    
    // Create a beautiful achievement alert card on screen
    const alertDiv = document.createElement('div');
    alertDiv.className = 'card-glass pop';
    alertDiv.style.position = 'fixed';
    alertDiv.style.top = '20px';
    alertDiv.style.left = '50%';
    alertDiv.style.transform = 'translateX(-50%)';
    alertDiv.style.zIndex = '999';
    alertDiv.style.padding = '20px 40px';
    alertDiv.style.display = 'flex';
    alertDiv.style.alignItems = 'center';
    alertDiv.style.gap = '20px';
    alertDiv.style.boxShadow = '0 20px 48px rgba(0,0,0,0.15)';
    alertDiv.style.border = '4px solid #feca57';
    alertDiv.style.background = 'white';
    
    alertDiv.innerHTML = `
        <span style="font-size: 3.5rem;">${badge.icon}</span>
        <div>
            <h3 style="color:#2d3748; margin-bottom: 4px; font-size: 1.5rem;">🎉 도전 과제 완료!</h3>
            <p style="color:#4a5568; font-size: 1.1rem; font-weight: bold;">[${badge.name}] ${badge.desc}</p>
        </div>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Remove after 4 seconds
    setTimeout(() => {
        alertDiv.style.opacity = '0';
        alertDiv.style.transition = 'opacity 0.5s';
        setTimeout(() => alertDiv.remove(), 500);
    }, 4000);
}

// ⚙️ settings page controller logic
function setupSettings() {
    const btnProfileSettings = document.getElementById('btn-profile-settings');
    const btnMenuSettings = document.getElementById('btn-menu-settings');
    const btnSettingsClose = document.getElementById('btn-settings-close');
    const btnSettingsCancel = document.getElementById('btn-settings-cancel');
    const btnSettingsSave = document.getElementById('btn-settings-save');
    const btnAddProfile = document.getElementById('btn-add-profile');
    
    const settingsView = document.getElementById('settings-view');
    const tabButtons = document.querySelectorAll('.settings-tabs .tab-btn');
    const tabContents = document.querySelectorAll('.settings-main .tab-content');
    
    const profilesListContainer = document.getElementById('profiles-settings-list');
    
    const wordsLangSelect = document.getElementById('settings-words-lang');
    const wordsStepSelect = document.getElementById('settings-words-step');
    const wordsTextarea = document.getElementById('settings-words-textarea');
    
    // State variables for settings edits
    let tempProfiles = [];
    let tempOptions = {};
    let tempWordBanks = {}; // Key: "step_lang" -> string list
    let settingsPrevView = 'profile-view';
    
    let currentWordsLang = 'ko';
    let currentWordsStep = '2';
    
    // Open settings view
    const openSettings = () => {
        // Record current view to return to it later
        settingsPrevView = currentView;
        switchView('settings-view');
        
        // Load deep copies of settings state
        tempProfiles = JSON.parse(JSON.stringify(getProfilesList()));
        tempOptions = JSON.parse(JSON.stringify(getStepOptions()));
        tempWordBanks = {};
        
        // Initialize words edit inputs
        currentWordsLang = 'ko';
        currentWordsStep = '2';
        wordsLangSelect.value = 'ko';
        wordsStepSelect.value = '2';
        
        // Load initial words selection
        const initialKey = `2_ko`;
        const initialBank = getCustomWordBank(2, 'ko');
        tempWordBanks[initialKey] = initialBank.join(',\n');
        wordsTextarea.value = tempWordBanks[initialKey];
        
        // Load checkboxes options
        for (let step = 1; step <= 4; step++) {
            const randomChk = document.getElementById(`opt-${step}-random`);
            const ttsChk = document.getElementById(`opt-${step}-tts`);
            if (randomChk) randomChk.checked = tempOptions[step].random;
            if (ttsChk) ttsChk.checked = tempOptions[step].tts;
        }
        
        // Render profiles list editor
        renderProfilesEditor();
        
        // Activate first tab
        activateTab('tab-profiles');
    };
    
    if (btnProfileSettings) btnProfileSettings.onclick = openSettings;
    if (btnMenuSettings) btnMenuSettings.onclick = openSettings;
    
    // Close / Cancel settings view
    const closeSettings = () => {
        switchView(settingsPrevView);
    };
    
    if (btnSettingsClose) btnSettingsClose.onclick = closeSettings;
    if (btnSettingsCancel) btnSettingsCancel.onclick = closeSettings;
    
    // Tabs switching action
    tabButtons.forEach(btn => {
        btn.onclick = () => {
            const targetTab = btn.dataset.tab;
            activateTab(targetTab);
        };
    });
    
    function activateTab(tabId) {
        tabButtons.forEach(b => {
            b.classList.toggle('active', b.dataset.tab === tabId);
        });
        tabContents.forEach(c => {
            c.classList.toggle('active', c.id === tabId);
        });
    }
    
    // Profiles Editor rendering
    function renderProfilesEditor() {
        profilesListContainer.innerHTML = '';
        const cycleEmojis = ['🌸', '🚀', '⭐', '🧸', '🐱', '🐶', '🦄', '🦁', '🦖', '🍎', '🚗', '🤖'];
        
        tempProfiles.forEach((p, index) => {
            const item = document.createElement('div');
            item.className = 'profile-setting-item card-glass';
            
            // Delete button (must keep at least 1 profile)
            const showDelete = tempProfiles.length > 1;
            const deleteHtml = showDelete ? `<button class="btn-profile-delete" title="삭제">❌</button>` : '';
            
            item.innerHTML = `
                ${deleteHtml}
                <div class="profile-setting-avatar" title="이모지를 클릭해 변경해보세요!">${p.emoji || '👤'}</div>
                
                <div class="profile-input-group">
                    <label>이름</label>
                    <input type="text" class="profile-name-input" value="${p.name}" placeholder="사용자 이름">
                </div>
                <div class="profile-input-group">
                    <label>마을 / 탐험선 이름</label>
                    <input type="text" class="profile-tag-input" value="${p.tag || ''}" placeholder="예: 솜사탕 나라">
                </div>
            `;
            
            // Cycle emoji on click
            const avatarEl = item.querySelector('.profile-setting-avatar');
            avatarEl.onclick = () => {
                let currentIdx = cycleEmojis.indexOf(p.emoji);
                if (currentIdx === -1) currentIdx = 0;
                const nextIdx = (currentIdx + 1) % cycleEmojis.length;
                p.emoji = cycleEmojis[nextIdx];
                avatarEl.textContent = p.emoji;
            };
            
            // Sync input edits
            const nameInput = item.querySelector('.profile-name-input');
            nameInput.oninput = (e) => {
                p.name = e.target.value;
            };
            
            const tagInput = item.querySelector('.profile-tag-input');
            tagInput.oninput = (e) => {
                p.tag = e.target.value;
            };
            
            // Delete action
            if (showDelete) {
                const delBtn = item.querySelector('.btn-profile-delete');
                delBtn.onclick = () => {
                    tempProfiles.splice(index, 1);
                    renderProfilesEditor();
                };
            }
            
            profilesListContainer.appendChild(item);
        });
        
        // Hide add profile button if max reached (4)
        if (tempProfiles.length >= 4) {
            btnAddProfile.style.display = 'none';
        } else {
            btnAddProfile.style.display = 'block';
        }
    }
    
    // Add Profile button action
    if (btnAddProfile) {
        btnAddProfile.onclick = () => {
            if (tempProfiles.length >= 4) return;
            
            // Cycle default themes
            const themes = ['card-bomi', 'card-juni', 'card-orange', 'card-purple'];
            const usedThemes = tempProfiles.map(x => x.class);
            const freeTheme = themes.find(t => !usedThemes.includes(t)) || themes[tempProfiles.length % themes.length];
            const defaultEmojis = ['🧸', '🐱', '🐶', '🤖'];
            const freeEmoji = defaultEmojis[tempProfiles.length % defaultEmojis.length];
            
            const newProfile = {
                id: 'profile_' + Date.now(),
                name: `새 사용자`,
                tag: '솜사탕 나라',
                emoji: freeEmoji,
                class: freeTheme
            };
            
            tempProfiles.push(newProfile);
            renderProfilesEditor();
        };
    }
    
    // Word list text synchronization on option changes
    const syncWordBankLocal = () => {
        const key = `${currentWordsStep}_${currentWordsLang}`;
        tempWordBanks[key] = wordsTextarea.value;
    };
    
    const loadWordBankLocal = () => {
        const key = `${currentWordsStep}_${currentWordsLang}`;
        if (tempWordBanks[key] !== undefined) {
            wordsTextarea.value = tempWordBanks[key];
        } else {
            const bank = getCustomWordBank(Number(currentWordsStep), currentWordsLang);
            tempWordBanks[key] = bank.join(',\n');
            wordsTextarea.value = tempWordBanks[key];
        }
    };
    
    wordsLangSelect.onchange = (e) => {
        syncWordBankLocal();
        currentWordsLang = e.target.value;
        loadWordBankLocal();
    };
    
    wordsStepSelect.onchange = (e) => {
        syncWordBankLocal();
        currentWordsStep = e.target.value;
        loadWordBankLocal();
    };
    
    // Click Save action
    if (btnSettingsSave) {
        btnSettingsSave.onclick = () => {
            // 1. Validation
            const emptyName = tempProfiles.some(p => !p.name || p.name.trim() === '');
            if (emptyName) {
                alert('사용자 이름을 입력해주세요!');
                return;
            }
            
            // 2. Commit Words textarea changes
            syncWordBankLocal();
            
            // 3. Commit state options (read checkboxes)
            for (let step = 1; step <= 4; step++) {
                const randomChk = document.getElementById(`opt-${step}-random`);
                const ttsChk = document.getElementById(`opt-${step}-tts`);
                tempOptions[step].random = randomChk ? randomChk.checked : false;
                tempOptions[step].tts = ttsChk ? ttsChk.checked : false;
            }
            
            // 4. Save word banks to localstorage
            for (const key in tempWordBanks) {
                const [step, lang] = key.split('_');
                const list = tempWordBanks[key]
                    .split(/[,\n]/)
                    .map(x => x.trim())
                    .filter(Boolean);
                saveCustomWordBank(Number(step), lang, list);
            }
            
            // 5. Save profiles list and options
            saveProfilesList(tempProfiles);
            saveStepOptions(tempOptions);
            
            // 6. Reset profile if current active profile was deleted
            const activeId = getCurrentProfileName();
            const stillExists = tempProfiles.some(x => x.id === activeId);
            if (!stillExists) {
                // Pick first one
                setCurrentProfile(tempProfiles[0].id);
                // Also update settingsPrevView to profile-view because we exited their session
                settingsPrevView = 'profile-view';
            }
            
            // 7. Refresh components
            setupProfileSelection();
            
            // If active session is running, update theme class
            if (getCurrentProfileName()) {
                const list = getProfilesList();
                const p = list.find(x => x.id === getCurrentProfileName()) || list[0];
                const themeSuffix = p.class ? p.class.replace('card-', '') : 'bomi';
                document.body.className = `theme-${themeSuffix}`;
                updateDashboard();
            }
            
            // 8. Close and notify
            closeSettings();
            playSound('correct');
            alert('설정이 성공적으로 저장되었습니다!');
        };
    }
}

