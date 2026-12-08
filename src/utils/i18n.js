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
