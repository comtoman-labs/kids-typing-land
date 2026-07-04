// js/keyboard.js
// Handles virtual keyboard drawing, layout switching (KR/EN), finger guidelines, and key press highlighting.

const FINGER_MAP = {
    // Left Hand
    'Digit1': 'finger-l-pinky', 'KeyQ': 'finger-l-pinky', 'KeyA': 'finger-l-pinky', 'KeyZ': 'finger-l-pinky', 'ShiftLeft': 'finger-l-pinky',
    'Digit2': 'finger-l-ring', 'KeyW': 'finger-l-ring', 'KeyS': 'finger-l-ring', 'KeyX': 'finger-l-ring',
    'Digit3': 'finger-l-middle', 'KeyE': 'finger-l-middle', 'KeyD': 'finger-l-middle', 'KeyC': 'finger-l-middle',
    'Digit4': 'finger-l-index', 'Digit5': 'finger-l-index', 'KeyR': 'finger-l-index', 'KeyT': 'finger-l-index',
    'KeyF': 'finger-l-index', 'KeyG': 'finger-l-index', 'KeyV': 'finger-l-index', 'KeyB': 'finger-l-index',
    
    // Thumbs
    'Space': 'finger-thumb',
    
    // Right Hand
    'Digit6': 'finger-r-index', 'Digit7': 'finger-r-index', 'KeyY': 'finger-r-index', 'KeyU': 'finger-r-index',
    'KeyH': 'finger-r-index', 'KeyJ': 'finger-r-index', 'KeyN': 'finger-r-index', 'KeyM': 'finger-r-index',
    'Digit8': 'finger-r-middle', 'KeyI': 'finger-r-middle', 'KeyK': 'finger-r-middle', 'Comma': 'finger-r-middle',
    'Digit9': 'finger-r-ring', 'KeyO': 'finger-r-ring', 'KeyL': 'finger-r-ring', 'Period': 'finger-r-ring',
    'Digit0': 'finger-r-pinky', 'Minus': 'finger-r-pinky', 'Equal': 'finger-r-pinky', 'KeyP': 'finger-r-pinky',
    'BracketLeft': 'finger-r-pinky', 'BracketRight': 'finger-r-pinky', 'Semicolon': 'finger-r-pinky',
    'Quote': 'finger-r-pinky', 'Slash': 'finger-r-pinky', 'Backspace': 'finger-r-pinky', 'Enter': 'finger-r-pinky',
    'ShiftRight': 'finger-r-pinky'
};

const KEYBOARD_ROWS = [
    [
        { code: 'Backquote', en: '`', enShift: '~', ko: '`', koShift: '~' },
        { code: 'Digit1', en: '1', enShift: '!', ko: '1', koShift: '!' },
        { code: 'Digit2', en: '2', enShift: '@', ko: '2', koShift: '@' },
        { code: 'Digit3', en: '3', enShift: '#', ko: '3', koShift: '#' },
        { code: 'Digit4', en: '4', enShift: '$', ko: '4', koShift: '$' },
        { code: 'Digit5', en: '5', enShift: '%', ko: '5', koShift: '%' },
        { code: 'Digit6', en: '6', enShift: '^', ko: '6', koShift: '^' },
        { code: 'Digit7', en: '7', enShift: '&', ko: '7', koShift: '&' },
        { code: 'Digit8', en: '8', enShift: '*', ko: '8', koShift: '*' },
        { code: 'Digit9', en: '9', enShift: '(', ko: '9', koShift: '(' },
        { code: 'Digit0', en: '0', enShift: ')', ko: '0', koShift: ')' },
        { code: 'Minus', en: '-', enShift: '_', ko: '-', koShift: '_' },
        { code: 'Equal', en: '=', enShift: '+', ko: '=', koShift: '+' },
        { code: 'Backspace', en: '←', enShift: '←', ko: '←', koShift: '←', type: 'wide' }
    ],
    [
        { code: 'Tab', en: 'Tab', enShift: 'Tab', ko: 'Tab', koShift: 'Tab', type: 'wide' },
        { code: 'KeyQ', en: 'q', enShift: 'Q', ko: 'ㅂ', koShift: 'ㅃ' },
        { code: 'KeyW', en: 'w', enShift: 'W', ko: 'ㅈ', koShift: 'ㅉ' },
        { code: 'KeyE', en: 'e', enShift: 'E', ko: 'ㄷ', koShift: 'ㄸ' },
        { code: 'KeyR', en: 'r', enShift: 'R', ko: 'ㄱ', koShift: 'ㄲ' },
        { code: 'KeyT', en: 't', enShift: 'T', ko: 'ㅅ', koShift: 'ㅆ' },
        { code: 'KeyY', en: 'y', enShift: 'Y', ko: 'ㅛ', koShift: 'ㅛ' },
        { code: 'KeyU', en: 'u', enShift: 'U', ko: 'ㅕ', koShift: 'ㅕ' },
        { code: 'KeyI', en: 'i', enShift: 'I', ko: 'ㅑ', koShift: 'ㅑ' },
        { code: 'KeyO', en: 'o', enShift: 'O', ko: 'ㅐ', koShift: 'ㅒ' },
        { code: 'KeyP', en: 'p', enShift: 'P', ko: 'ㅔ', koShift: 'ㅖ' },
        { code: 'BracketLeft', en: '[', enShift: '{', ko: '[', koShift: '{' },
        { code: 'BracketRight', en: ']', enShift: '}', ko: ']', koShift: '}' },
        { code: 'Backslash', en: '\\', enShift: '|', ko: '\\', koShift: '|' }
    ],
    [
        { code: 'CapsLock', en: 'Caps', enShift: 'Caps', ko: 'Caps', koShift: 'Caps', type: 'wide' },
        { code: 'KeyA', en: 'a', enShift: 'A', ko: 'ㅁ', koShift: 'ㅁ' },
        { code: 'KeyS', en: 's', enShift: 'S', ko: 'ㄴ', koShift: 'ㄴ' },
        { code: 'KeyD', en: 'd', enShift: 'D', ko: 'ㅇ', koShift: 'ㅇ' },
        { code: 'KeyF', en: 'f', enShift: 'F', ko: 'ㄹ', koShift: 'ㄹ' },
        { code: 'KeyG', en: 'g', enShift: 'G', ko: 'ㅎ', koShift: 'ㅎ' },
        { code: 'KeyH', en: 'h', enShift: 'H', ko: 'ㅗ', koShift: 'ㅗ' },
        { code: 'KeyJ', en: 'j', enShift: 'J', ko: 'ㅓ', koShift: 'ㅓ' },
        { code: 'KeyK', en: 'k', enShift: 'K', ko: 'ㅏ', koShift: 'ㅏ' },
        { code: 'KeyL', en: 'l', enShift: 'L', ko: 'ㅣ', koShift: 'ㅣ' },
        { code: 'Semicolon', en: ';', enShift: ':', ko: ';', koShift: ':' },
        { code: 'Quote', en: '\'', enShift: '"', ko: '\'', koShift: '"' },
        { code: 'Enter', en: 'Enter', enShift: 'Enter', ko: 'Enter', koShift: 'Enter', type: 'wide' }
    ],
    [
        { code: 'ShiftLeft', en: 'Shift', enShift: 'Shift', ko: 'Shift', koShift: 'Shift', type: 'wide' },
        { code: 'KeyZ', en: 'z', enShift: 'Z', ko: 'ㅋ', koShift: 'ㅋ' },
        { code: 'KeyX', en: 'x', enShift: 'X', ko: 'ㅌ', koShift: 'ㅌ' },
        { code: 'KeyC', en: 'c', enShift: 'C', ko: 'ㅊ', koShift: 'ㅊ' },
        { code: 'KeyV', en: 'v', enShift: 'V', ko: 'ㅍ', koShift: 'ㅍ' },
        { code: 'KeyB', en: 'b', enShift: 'B', ko: 'ㅠ', koShift: 'ㅠ' },
        { code: 'KeyN', en: 'n', enShift: 'N', ko: 'ㅜ', koShift: 'ㅜ' },
        { code: 'KeyM', en: 'm', enShift: 'M', ko: 'ㅡ', koShift: 'ㅡ' },
        { code: 'Comma', en: ',', enShift: '<', ko: ',', koShift: '<' },
        { code: 'Period', en: '.', enShift: '>', ko: '.', koShift: '>' },
        { code: 'Slash', en: '/', enShift: '?', ko: '/', koShift: '?' },
        { code: 'ShiftRight', en: 'Shift', enShift: 'Shift', ko: 'Shift', koShift: 'Shift', type: 'wide' }
    ],
    [
        { code: 'ControlLeft', en: 'Ctrl', enShift: 'Ctrl', ko: 'Ctrl', koShift: 'Ctrl' },
        { code: 'AltLeft', en: 'Alt', enShift: 'Alt', ko: '한/영', koShift: '한/영', type: 'wide' },
        { code: 'Space', en: 'Space', enShift: 'Space', ko: '스페이스바', koShift: '스페이스바', type: 'space' },
        { code: 'AltRight', en: 'Alt', enShift: 'Alt', ko: '한자', koShift: '한자', type: 'wide' },
        { code: 'ControlRight', en: 'Ctrl', enShift: 'Ctrl', ko: 'Ctrl', koShift: 'Ctrl' }
    ]
];

// Quick mapping for looking up key code by char
let charToKeyMap = {};
function rebuildCharToKeyMap() {
    charToKeyMap = {};
    
    // Default Space mapping
    charToKeyMap[' '] = { code: 'Space', shift: false };
    
    KEYBOARD_ROWS.forEach(row => {
        row.forEach(key => {
            // Map EN
            if (key.en) charToKeyMap[key.en.toLowerCase()] = { code: key.code, shift: false, lang: 'en' };
            if (key.enShift) charToKeyMap[key.enShift] = { code: key.code, shift: true, lang: 'en' };
            
            // Map KO
            if (key.ko) charToKeyMap[key.ko] = { code: key.code, shift: false, lang: 'ko' };
            if (key.koShift) charToKeyMap[key.koShift] = { code: key.code, shift: true, lang: 'ko' };
        });
    });
}
rebuildCharToKeyMap();

// Custom Korean layout helper: Deconstruct letters into components
// Since kids type "사과" as "ㅅ", "ㅏ", "ㄱ", "ㅗ", "ㅏ", we need to map input key strokes.
// When showing the next letter to target, if the target is "ㅅ", we highlight "ㅅ" (KeyA).
// If the target is "사", the next keystroke depends on context. But wait!
// Usually in typing apps, we either:
// A) Show individual letters to press (for explorer/beginner level, e.g., "ㄱ", "ㄴ", "ㅏ")
// B) In word practice, we type words. If we type words, the keyboard highlights the *current constituent key* to press.
// To highlight the exact key to press for Hangeul: we need to decompose "사과" into keystrokes ("ㅅ", "ㅏ", "ㄱ", "ㅗ", "ㅏ").
// We can use a simple decomposition library or write a small decomp helper that splits Hangeul syllables into constituent keyboard keys!
// This is actually quite straightforward using unicode mathematics!
// Let's write a Hangeul decomposer in JS.

export function decomposeHangeul(syllable) {
    const code = syllable.charCodeAt(0);
    // Standard Hangul syllable range: 0xAC00 to 0xD7A3
    if (code < 0xAC00 || code > 0xD7A3) {
        return [syllable];
    }
    
    const offset = code - 0xAC00;
    
    const tailIndex = offset % 28;
    const vowelIndex = ((offset - tailIndex) / 28) % 21;
    const leadIndex = Math.floor(((offset - tailIndex) / 28) / 21);
    
    // Consonant and vowel arrays
    const leads = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    const vowels = [
        'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 
        'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'
    ];
    const tails = [
        '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 
        'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'
    ];
    
    const result = [];
    result.push(leads[leadIndex]);
    
    // Complex vowels can be decomposed further if we want, but Dubeolsik keyboard has combined keys like 'ㅘ' mapped to 'ㅗ' + 'ㅏ'.
    // Wait, on a physical Dubeolsik keyboard, keys like 'ㅘ', 'ㅙ', 'ㅚ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅢ' are typed by typing their parts!
    // Vowel decomposition for Dubeolsik typing:
    const vowelDecomp = {
        'ㅘ': ['ㅗ', 'ㅏ'],
        'ㅙ': ['ㅗ', 'ㅐ'],
        'ㅚ': ['ㅗ', 'ㅣ'],
        'ㅝ': ['ㅜ', 'ㅓ'],
        'ㅞ': ['ㅜ', 'ㅔ'],
        'ㅟ': ['ㅜ', 'ㅣ'],
        'ㅢ': ['ㅡ', 'ㅣ']
    };
    
    const v = vowels[vowelIndex];
    if (vowelDecomp[v]) {
        result.push(...vowelDecomp[v]);
    } else {
        result.push(v);
    }
    
    if (tails[tailIndex]) {
        const t = tails[tailIndex];
        // Complex tails (e.g. 'ㄳ' is 'ㄱ' + 'ㅅ')
        const tailDecomp = {
            'ㄳ': ['ㄱ', 'ㅅ'],
            'ㄵ': ['ㄴ', 'ㅈ'],
            'ㄶ': ['ㄴ', 'ㅎ'],
            'ㄺ': ['ㄹ', 'ㄱ'],
            'ㄻ': ['ㄹ', 'ㅁ'],
            'ㄼ': ['ㄹ', 'ㅂ'],
            'ㄽ': ['ㄹ', 'ㅅ'],
            'ㄾ': ['ㄹ', 'ㅌ'],
            'ㄿ': ['ㄹ', 'ㅍ'],
            'ㅀ': ['ㄹ', 'ㅎ'],
            'ㅄ': ['ㅂ', 'ㅅ']
        };
        
        if (tailDecomp[t]) {
            result.push(...tailDecomp[t]);
        } else {
            result.push(t);
        }
    }
    
    return result;
}

// Decompose a whole Korean word into keystrokes
export function wordToKeystrokes(word) {
    const result = [];
    for (let char of word) {
        result.push(...decomposeHangeul(char));
    }
    return result;
}

// Keyboard renderer
export function renderKeyboard(containerId, lang = 'ko', shiftPressed = false) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    KEYBOARD_ROWS.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'keyboard-row';
        
        row.forEach(key => {
            const keyDiv = document.createElement('div');
            keyDiv.className = 'key';
            keyDiv.dataset.code = key.code;
            
            // Add finger class
            if (FINGER_MAP[key.code]) {
                keyDiv.classList.add(FINGER_MAP[key.code]);
            }
            
            // Add size modifier
            if (key.type) {
                keyDiv.classList.add(`key-${key.type}`);
            }
            
            // Determine labels based on current language and shift
            let primaryLabel = '';
            let secondaryLabel = '';
            
            if (lang === 'ko') {
                primaryLabel = shiftPressed ? key.koShift : key.ko;
                secondaryLabel = key.en;
            } else {
                primaryLabel = shiftPressed ? key.enShift : key.en;
                secondaryLabel = key.ko;
            }
            
            // Render content
            if (key.type === 'space') {
                keyDiv.innerHTML = `<span class="key-main">${lang === 'ko' ? '스페이스바' : 'Space'}</span>`;
            } else if (key.type === 'wide') {
                keyDiv.innerHTML = `<span class="key-main">${primaryLabel}</span>`;
            } else {
                keyDiv.innerHTML = `
                    <span class="key-main">${primaryLabel}</span>
                    <span class="key-sub">${secondaryLabel !== primaryLabel ? secondaryLabel : ''}</span>
                `;
            }
            
            rowDiv.appendChild(keyDiv);
        });
        
        container.appendChild(rowDiv);
    });
}

// Highlight the target key to guide the user
let lastHighlightCode = null;

export function highlightKey(char, currentLang = 'ko') {
    // Clear last highlight
    if (lastHighlightCode) {
        const prevKey = document.querySelector(`.key[data-code="${lastHighlightCode}"]`);
        if (prevKey) prevKey.classList.remove('highlight');
        lastHighlightCode = null;
    }
    
    if (!char) return;
    
    const keyInfo = charToKeyMap[char] || charToKeyMap[char.toLowerCase()];
    if (keyInfo) {
        const targetKey = document.querySelector(`.key[data-code="${keyInfo.code}"]`);
        if (targetKey) {
            targetKey.classList.add('highlight');
            lastHighlightCode = keyInfo.code;
            
            // If the key requires Shift, we highlight ShiftLeft or ShiftRight too!
            if (keyInfo.shift) {
                const shiftKey = document.querySelector('.key[data-code="ShiftLeft"]');
                if (shiftKey) shiftKey.classList.add('highlight');
            } else {
                const shiftKeys = document.querySelectorAll('.key[data-code="ShiftLeft"], .key[data-code="ShiftRight"]');
                shiftKeys.forEach(k => k.classList.remove('highlight'));
            }
        }
    }
}

// Press/Release styling
export function pressKey(code) {
    const key = document.querySelector(`.key[data-code="${code}"]`);
    if (key) {
        key.classList.add('pressed');
    }
}

export function releaseKey(code) {
    const key = document.querySelector(`.key[data-code="${code}"]`);
    if (key) {
        key.classList.remove('pressed');
    }
}

export function clearAllKeys() {
    const keys = document.querySelectorAll('.key');
    keys.forEach(k => k.classList.remove('pressed', 'highlight'));
    lastHighlightCode = null;
}

export function getCharFromCode(code, lang = 'ko', shiftPressed = false) {
    if (code === 'Space') return ' ';
    for (let row of KEYBOARD_ROWS) {
        const key = row.find(k => k.code === code);
        if (key) {
            if (lang === 'ko') {
                return shiftPressed ? key.koShift : key.ko;
            } else {
                return shiftPressed ? key.enShift : key.en;
            }
        }
    }
    return null;
}

