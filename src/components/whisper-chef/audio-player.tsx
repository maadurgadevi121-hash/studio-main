'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Play, Pause, Rewind, FastForward, Languages } from 'lucide-react';

type AudioPlayerProps = {
  steps: string[];
  onStepChange?: (step: number) => void;
  initialStep?: number;
};

type VoiceOption = {
  voice: SpeechSynthesisVoice;
  lang: string;
};

export function AudioPlayer({ steps, onStepChange, initialStep }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(initialStep || 0);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string | undefined>(undefined);
  const [translatedSteps, setTranslatedSteps] = useState<string[]>(steps);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  // Language selection removed; default to 'en'

  const populateVoiceList = useCallback(() => {
    const availableVoices = window.speechSynthesis.getVoices();
    const voiceOptions = availableVoices
        .map(voice => ({ voice: voice, lang: voice.lang }));
    setVoices(voiceOptions);
    const localeMapping: Record<string, string[]> = {
      en: ['en-US','en-GB'],
      hi: ['hi-IN','en-IN'],
      bn: ['bn-IN','bn-BD'],
      ta: ['ta-IN'],
      te: ['te-IN'],
      mr: ['mr-IN','hi-IN'],
    };
    // Prefer voices whose lang starts with the locale code (e.g. 'mr' matches 'mr-IN').
  const langPref = 'en';
    let defaultVoice = voiceOptions.find(v => {
      const l = (v.lang || '').toLowerCase();
      return l.startsWith(langPref.toLowerCase());
    });
    // If exact prefix not found, use mapping fallbacks (e.g., mr -> hi)
    if (!defaultVoice && (localeMapping as any)['en']) {
      const fallbacks: string[] = (localeMapping as any)['en'];
      defaultVoice = voiceOptions.find(v => fallbacks.includes(v.lang));
    }
    // Last-resort: prefer any English voice
    if (!defaultVoice) {
      defaultVoice = voiceOptions.find(v => v.lang?.toLowerCase().startsWith('en')) || voiceOptions[0];
    }
    if (defaultVoice) setSelectedVoice(defaultVoice.voice.name);
  }, []);

  useEffect(() => {
    populateVoiceList();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = populateVoiceList;
    }

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [populateVoiceList]);

  const speak = useCallback((stepIndex: number) => {
    if (stepIndex < 0 || stepIndex >= steps.length) {
      setIsPlaying(false);
      return;
    }
  const textToSpeak = `Step ${stepIndex + 1}: ${steps[stepIndex]}`;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utteranceRef.current = utterance;
    
    if (selectedVoice && voices.length > 0) {
      const voice = voices.find(v => v.voice.name === selectedVoice)?.voice;
      if (voice) {
        utterance.voice = voice;
        // Use the actual voice.lang when available (best for pronunciation).
        utterance.lang = (voice.lang as string) || utterance.lang;
      } else {
        utterance.lang = `en-IN`;
      }
    }

    utterance.onend = () => {
      if (currentStep < steps.length - 1) {
        const next = currentStep + 1;
        try { onStepChange?.(next); } catch (e) {}
        setCurrentStep(next);
      } else {
        setIsPlaying(false);
        try { onStepChange?.(0); } catch (e) {}
        setCurrentStep(0);
      }
    };
    
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  }, [steps, selectedVoice, voices, currentStep]);

  // Translate steps when locale changes or steps change
  useEffect(() => {
    let mounted = true;
  const key = `translated_steps_en_${encodeURIComponent(JSON.stringify(steps))}`;
    try {
      const cached = sessionStorage.getItem(key);
      if (cached) {
        setTranslatedSteps(JSON.parse(cached));
        return;
      }
    } catch (e) {
      // ignore
    }

    async function doTranslate() {
      setTranslatedSteps(steps);
      return;
      try {
        const res = await (await fetch(`/api/translate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: steps.join('\n'), locale: 'en' }),
        })).json();
        const translatedRaw = typeof res?.translatedText === 'string' ? res.translatedText : steps.join('\n');
        // Always split translated text into steps (by numbered lines or newlines)
        let translated: string[] = [];
        // Try numbered lines first (e.g., 1. ...\n2. ...)
        const numbered = translatedRaw.split(/\n(?=\d+\.)/g);
        if (numbered.length > 1) {
          translated = numbered.map((s: string) => s.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
        } else {
          // Otherwise, split on newlines
          const byNewline = translatedRaw
            .split(/\r?\n/)
            .map((s: string) => s.trim())
            .filter((s: string) => Boolean(s));
          if (byNewline.length >= 3) {
            translated = byNewline;
          } else {
            // Fallback: split into sentences
            translated = translatedRaw.split(/(?<=[.!?])\s+/).map((s: string): string => s.replace(/^\d+\.\s*/, '').trim()).filter((s: string): boolean => Boolean(s));
          }
        }
        if (!mounted) return;
        // If translation failed or is identical to input, show a warning
        const isUnchanged = translated.join('\n') === steps.join('\n');
        setTranslatedSteps(steps);
        setTranslationWarning('Translation not available. Showing original instructions.');
        try { sessionStorage.setItem(key, JSON.stringify(translated)); } catch(e){}
      } catch (err) {
        console.error('Translation error', err);
        setTranslatedSteps(steps);
        setTranslationWarning('Translation failed. Showing original instructions.');
      }
    }

    doTranslate();

    return () => { mounted = false };
  }, [steps]);

  const [translationWarning, setTranslationWarning] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isPlaying && !isPaused) {
      speak(currentStep);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, isPlaying, isPaused, speak]);


  const handlePlayPause = () => {
    if (isPlaying) {
      if(isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    } else {
      // Start speaking from the currentStep (allow user to navigate while paused)
      setIsPlaying(true);
      setIsPaused(false);
      // Trigger speak explicitly for the current step
      try { onStepChange?.(currentStep); } catch (e) {}
      speak(currentStep);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const next = currentStep + 1;
      try { onStepChange?.(next); } catch (e) {}
      setCurrentStep(next);
      // If currently playing, immediately speak the next step
      if (isPlaying && !isPaused) {
        speak(next);
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const next = currentStep - 1;
      try { onStepChange?.(next); } catch (e) {}
      setCurrentStep(next);
      if (isPlaying && !isPaused) {
        speak(next);
      }
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-accent/50 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" onClick={handlePrev} disabled={currentStep === 0}>
            <Rewind className="w-5 h-5" />
          </Button>
          <Button size="icon" onClick={handlePlayPause}>
            {isPlaying && !isPaused ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </Button>
          <Button size="icon" variant="ghost" onClick={handleNext} disabled={currentStep === steps.length - 1}>
            <FastForward className="w-5 h-5" />
          </Button>
        </div>
        {isPlaying && (
          <p className="text-sm font-medium text-muted-foreground">
            Step {currentStep + 1} / {steps.length}
          </p>
        )}
      </div>
      {voices.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="language-select" className="flex items-center gap-2">
            <Languages className="w-4 h-4"/>
            Voice Language
          </Label>
          <Select value={selectedVoice} onValueChange={setSelectedVoice}>
            <SelectTrigger id="language-select">
              <SelectValue placeholder={'Select language'} />
            </SelectTrigger>
            <SelectContent>
              {voices.map(({ voice, lang }) => (
                <SelectItem key={voice.name} value={voice.name}>
                  {voice.name} ({lang})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {/* Translation warning if translation failed or not available */}
      {translationWarning && (
        <p className="text-sm text-red-700 font-semibold">{translationWarning}</p>
      )}
      {/* Hint when selected locale has no matching voice (informational only) */}
      {(() => {
        const hasMatching = voices.some(v => v.lang?.toLowerCase().startsWith('en'));
        if (!hasMatching) {
          return (
            <p className="text-sm text-yellow-700">No matching browser TTS voice found. Playing fallback voice by default.</p>
          );
        }
        return null;
      })()}
    </div>
  );
}
