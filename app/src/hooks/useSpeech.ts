import { useState, useCallback, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [rate, setRate] = useState<0.8 | 1.0>(0.8);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const isNative = Capacitor.isNativePlatform();
  const webSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const supported = isNative || webSupported;

  const stop = useCallback(async () => {
    setIsSpeaking(false);
    if (isNative) {
      try {
        await TextToSpeech.stop();
      } catch {
        // ignore
      }
      return;
    }
    if (webSupported) {
      window.speechSynthesis.cancel();
    }
  }, [isNative, webSupported]);

  const speak = useCallback(
    async (text: string, customRate?: number) => {
      if (!text.trim()) return;
      setTtsError(null);
      const targetRate = customRate ?? rate;

      if (isNative) {
        try {
          setIsSpeaking(true);
          await TextToSpeech.stop().catch(() => {});
          await TextToSpeech.speak({
            text,
            lang: 'en-US',
            rate: targetRate,
            pitch: 1.0,
            volume: 1.0,
            category: 'ambient',
          });
        } catch {
          setTtsError('안드로이드 음성 엔진(Google TTS)을 확인해 주세요.');
        } finally {
          setIsSpeaking(false);
        }
        return;
      }

      if (webSupported) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = targetRate;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
      } else {
        setTtsError('이 환경에서는 음성 읽기가 지원되지 않습니다.');
      }
    },
    [isNative, webSupported, rate]
  );

  useEffect(() => {
    return () => {
      if (isNative) {
        TextToSpeech.stop().catch(() => {});
      } else if (webSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isNative, webSupported]);

  return { speak, stop, isSpeaking, rate, setRate, supported, ttsError };
}
