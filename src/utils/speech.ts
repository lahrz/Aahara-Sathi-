import { LanguageCode } from '../types';

const LANG_BCP47: Record<LanguageCode, string[]> = {
  en: ['en-IN', 'en-GB', 'en-US', 'en'],
  kn: ['kn-IN', 'kn'],
  hi: ['hi-IN', 'hi'],
};

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(
  text: string,
  lang: LanguageCode,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (reason: string) => void
): void {
  if (!isSpeechSupported()) {
    onError?.('Audio playback is not supported on this browser.');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const candidates = LANG_BCP47[lang];

    let matchedVoice: SpeechSynthesisVoice | undefined;
    for (const tag of candidates) {
      matchedVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(tag.toLowerCase())
      );
      if (matchedVoice) break;
    }

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = candidates[0];
    }

    utterance.rate = 0.92;
    utterance.pitch = 1.0;

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => {
      onEnd?.();
      onError?.('Voice audio could not play on this device. You can still read the text above.');
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
    onError?.('Audio playback failed on this browser.');
  }
}
