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

// Text-to-speech helper in Hindi
export const speakHindi = (text, onEnd) => {
  if (!('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'hi-IN';
  utterance.rate = 0.92;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
};

export const stopSpeech = () => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};
