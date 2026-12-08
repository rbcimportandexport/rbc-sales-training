import hiData from '../locales/hi.json';

// Simple translation helper
export const t = (path, params = {}) => {
  const keys = path.split('.');
  let current = hiData;
  for (const key of keys) {
    if (current && current[key] !== undefined) {
      current = current[key];
    } else {
      return path;
    }
  }
  if (typeof current === 'string') {
    let result = current;
    for (const [pKey, pVal] of Object.entries(params)) {
      result = result.replace(`{${pKey}}`, pVal);
    }
    return result;
  }
  return current;
};

// Safely encode local asset paths (preserves & and + for Vite static server)
export const safeAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return encodeURI(path);
};

// Pick the best available Hindi voice
function getHindiVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'hi-IN' && v.name.toLowerCase().includes('google')) ||
    voices.find((v) => v.lang.startsWith('hi')) ||
    null
  );
}

let activeSpeechToken = 0;

// Sentence-chunked Hindi text-to-speech (prevents 15s browser cutoff on long lessons)
export const speakHindi = (text, onEnd) => {
  if (!('speechSynthesis' in window) || !text) {
    if (onEnd) onEnd();
    return false;
  }

  window.speechSynthesis.cancel();
  const token = ++activeSpeechToken;

  const chunks = text
    .split(/[।.\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (chunks.length === 0) {
    if (onEnd) onEnd();
    return false;
  }

  const hindiVoice = getHindiVoice();
  let idx = 0;

  const speakNext = () => {
    if (token !== activeSpeechToken) return;
    if (idx >= chunks.length) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.lang = 'hi-IN';
    if (hindiVoice) utterance.voice = hindiVoice;
    utterance.rate = 0.92;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      idx += 1;
      speakNext();
    };
    utterance.onerror = () => {
      if (token === activeSpeechToken && onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  };

  speakNext();
  return true;
};

export const stopSpeech = () => {
  activeSpeechToken += 1;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};

const MODEL_WORD_MAP = [
  [/\bRBC\b/gi, 'आरबीसी'],
  [/\bRAMA\b/gi, 'रामा'],
  [/\bBLACK\b/gi, 'ब्लैक'],
  [/\bGOLDEN\b/gi, 'गोल्डन'],
  [/\bGOLD\b/gi, 'गोल्ड'],
  [/\bSILVER\b/gi, 'सिल्वर'],
  [/\bWHITE\b/gi, 'व्हाइट'],
  [/\bBROWN\b/gi, 'ब्राउन'],
  [/\bRED\b/gi, 'रेड'],
  [/\bBLUE\b/gi, 'ब्लू'],
  [/\bPINK\b/gi, 'पिंक'],
  [/\bGREEN\b/gi, 'ग्रीन'],
  [/\bGREY\b/gi, 'ग्रे'],
  [/\bGRAY\b/gi, 'ग्रे'],
  [/\bKIDS\b/gi, 'किड्स'],
  [/\bELECTRIC\b/gi, 'इलेक्ट्रिक'],
  [/\bIMPORTED\b/gi, 'इंपोर्टेड'],
  [/\bSHAMPOO\b/gi, 'शैम्पू'],
  [/\bMANI\s*PEDI\b/gi, 'मैनी-पेडी'],
  [/\bMENI\s*PEDI\b/gi, 'मैनी-पेडी'],
  [/\bPEDICURE\b/gi, 'पेडीक्योर'],
  [/\bMANICURE\b/gi, 'मैनीक्योर'],
  [/\bBED\b/gi, 'बेड'],
  [/\bTROLLEY\b/gi, 'ट्रॉली'],
  [/\bSTOOL\b/gi, 'स्टूल'],
  [/\bCHAIR\b/gi, 'चेयर'],
  [/\bSOFA\b/gi, 'सोफा'],
  [/\bSTATION\b/gi, 'स्टेशन'],
  [/\bHYDRAULIC\b/gi, 'हाइड्रोलिक'],
  [/\bMASSAGER\b/gi, 'मसाजर'],
  [/\bPART\b/gi, 'पार्ट'],
  [/\bPARTS\b/gi, 'पार्ट्स'],
  [/\bNEW\b/gi, 'नया'],
  [/\bFINAL\b/gi, 'फाइनल'],
  [/\bMODEL\b/gi, 'मॉडल'],
];

export const toHindiModelName = (name) => {
  if (!name) return '';
  let out = String(name);
  for (const [pattern, replacement] of MODEL_WORD_MAP) {
    out = out.replace(pattern, replacement);
  }
  return out;
};
