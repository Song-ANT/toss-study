import { useState, useRef, useCallback, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';

interface BrowserSpeechRecognitionEvent {
  results: {
    length: number;
    [index: number]: {
      0: { transcript: string };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const isNative = Capacitor.isNativePlatform();
  const webRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const latestTextRef = useRef<string>('');
  const committedTextRef = useRef<string>('');
  const activeRef = useRef<boolean>(false);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    latestTextRef.current = '';
    committedTextRef.current = '';
    setError(null);
  }, []);

  const stopListening = useCallback(async (): Promise<string> => {
    activeRef.current = false;
    setIsListening(false);
    if (isNative) {
      try {
        await SpeechRecognition.stop();
        await SpeechRecognition.removeAllListeners();
      } catch {
        // ignore
      }
    } else if (webRecRef.current) {
      try {
        webRecRef.current.stop();
      } catch {
        // ignore
      }
      webRecRef.current = null;
    }
    return latestTextRef.current.trim();
  }, [isNative]);

  const startListening = useCallback(async () => {
    resetTranscript();
    activeRef.current = true;

    if (isNative) {
      try {
        const { available } = await SpeechRecognition.available();
        if (!available) {
          setError('기기에 Google 음성 인식이 비활성화되어 있습니다. 종료 후 아래 입력칸에 직접 적어 채점할 수 있습니다.');
          return false;
        }
        const perm = await SpeechRecognition.checkPermissions();
        if (perm.speechRecognition !== 'granted') {
          const req = await SpeechRecognition.requestPermissions();
          if (req.speechRecognition !== 'granted') {
            setError('마이크/음성인식 권한이 필요합니다. 허용 후 다시 시도해 주세요.');
            return false;
          }
        }

        await SpeechRecognition.removeAllListeners();
        await SpeechRecognition.addListener('partialResults', (data: { matches: string[] }) => {
          const partial = data.matches?.[0] || '';
          if (partial) {
            const combined = committedTextRef.current
              ? `${committedTextRef.current} ${partial}`
              : partial;
            latestTextRef.current = combined;
            setTranscript(combined);
          }
        });

        await SpeechRecognition.addListener('listeningState', async (state: { status: 'started' | 'stopped' }) => {
          if (state.status === 'stopped' && activeRef.current) {
            committedTextRef.current = latestTextRef.current;
            try {
              await SpeechRecognition.start({
                language: 'en-US',
                maxResults: 2,
                partialResults: true,
                popup: false,
              });
            } catch {
              // ignore restart error
            }
          }
        });

        setIsListening(true);
        await SpeechRecognition.start({
          language: 'en-US',
          maxResults: 2,
          partialResults: true,
          popup: false,
        });
        return true;
      } catch {
        setIsListening(false);
        setError('음성 인식을 시작하지 못했습니다. 권한을 확인하거나 종료 후 직접 입력해 채점해 보세요.');
        return false;
      }
    }

    // Web Browser fallback
    const SpeechRecCtor =
      (window as unknown as { SpeechRecognition?: new () => BrowserSpeechRecognition }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => BrowserSpeechRecognition }).webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      setError('이 브라우저에서는 실시간 음성인식이 지원되지 않습니다. 종료 후 직접 입력해 채점할 수 있습니다.');
      return false;
    }

    try {
      const rec = new SpeechRecCtor();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        const chunks: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const piece = event.results[i]?.[0]?.transcript;
          if (piece) chunks.push(piece);
        }
        const full = chunks.join(' ').trim();
        latestTextRef.current = full;
        setTranscript(full);
      };
      rec.onerror = () => {
        setError('마이크 음성 인식이 잠시 중단되었습니다.');
      };
      rec.onend = () => {
        if (activeRef.current) {
          try {
            rec.start();
          } catch {
            setIsListening(false);
          }
        } else {
          setIsListening(false);
        }
      };
      webRecRef.current = rec;
      rec.start();
      setIsListening(true);
      return true;
    } catch {
      setError('마이크 권한을 허용해 주세요.');
      return false;
    }
  }, [isNative, resetTranscript]);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      if (isNative) {
        SpeechRecognition.stop().catch(() => {});
        SpeechRecognition.removeAllListeners().catch(() => {});
      } else if (webRecRef.current) {
        try {
          webRecRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, [isNative]);

  return {
    isListening,
    transcript,
    setTranscript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
