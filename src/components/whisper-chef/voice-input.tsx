'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, StopCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getIngredientsFromVoice } from '@/app/actions';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';

type VoiceInputProps = {
  addIngredients: (ingredients: string[]) => void; // Will be passed as Add_Ingredients
};

export function VoiceInput({ addIngredients }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();



  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const { t } = useI18nContext();

  const handleStartRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast({
        variant: 'destructive',
        title: t('voice.notSupportedTitle', 'Audio Recording Not Supported'),
        description: t('voice.notSupportedDesc', 'Your browser does not support audio recording.'),
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      if (typeof MediaRecorder === 'undefined') {
        toast({
          variant: 'destructive',
          title: t('voice.apiNotAvailableTitle', 'Recording API Not Available'),
          description: t('voice.apiNotAvailableDesc', 'MediaRecorder is not available in this browser.'),
        });
        console.error('MediaRecorder is undefined on this platform');
        return;
      }

      // Pick a supported mimeType for the MediaRecorder. Some browsers (Safari) have
      // different supported types. Try the common ones in order.
      const possibleTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
        'audio/mpeg',
      ];
      let selectedType: string | undefined = undefined;
      try {
        for (const t of possibleTypes) {
          // @ts-ignore - isTypeSupported exists on some platforms
          if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) {
            selectedType = t;
            break;
          }
        }
      } catch (err) {
        console.warn('Error while probing MediaRecorder types', err);
      }

      const options = selectedType ? { mimeType: selectedType } : undefined;
      const mediaRecorder = options ? new MediaRecorder(stream, options) : new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        // Use the selected mime type if available so the created Blob matches the recorder
        const blobType = mediaRecorder.mimeType || (selectedType ?? 'audio/webm');
        const audioBlob = new Blob(audioChunksRef.current, { type: blobType });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = reader.result as string;
          setIsLoading(true);
          try {
            const result = await getIngredientsFromVoice(base64Data);
            if (result.ingredients.length > 0) {
              addIngredients(result.ingredients);
              toast({
                title: t('voice.transcribedTitle', 'Ingredients Transcribed!'),
                description: `${t('voice.addedIngredientsPrefix', 'Added:')} ${result.ingredients.join(', ')}`,
              });
            } else {
              toast({
                title: t('voice.noneHeardTitle', 'No Ingredients Heard'),
                description: t('voice.noneHeardDesc', 'Could not transcribe any ingredients from the audio.'),
              });
            }
          } catch (error) {
            toast({
              variant: 'destructive',
              title: t('voice.transcriptionFailedTitle', 'Transcription Failed'),
              description: (error as Error).message,
            });
          } finally {
            setIsLoading(false);
          }
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error starting recording', err);
      // Distinguish permission denial from other errors when possible
      const message = (err && (err as Error).name === 'NotAllowedError')
        ? t('voice.microphoneDenied', 'Microphone access was denied. Please allow access to use this feature.')
        : t('voice.couldNotStart', 'Could not start audio recording. Your browser may not support the selected audio format or permissions were blocked.');
      toast({
        variant: 'destructive',
        title: t('voice.recordingFailedTitle', 'Recording Failed'),
        description: message,
      });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  if (!isMounted) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-300 to-pink-300 flex items-center justify-center shadow-md">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
              <path d="M12 2C13 5 16 6 17 9C18 12 15 14 15 17C15 20 12 22 12 22C12 22 9 20 9 17C9 14 6 12 7 9C8 6 11 5 12 2Z" fill="#fff" opacity="0.95"/>
            </svg>
          </div>
          <div>
            <CardTitle className="text-lg font-extrabold text-gray-900 dark:text-yellow-200">{t('voice.title', '"Whisper" Your Ingredients')}</CardTitle>
            <div className="h-1 mt-2 rounded-full w-36 bg-gradient-to-r from-amber-200 via-amber-100 to-transparent" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-6 min-h-[150px]">
        {isRecording && (
          <div className="flex items-end justify-center h-10 gap-1">
            <div className="w-1.5 h-4 bg-primary rounded-full waveform-bar" />
            <div className="w-1.5 h-8 bg-primary rounded-full waveform-bar" style={{ animationDelay: '0.2s' }} />
            <div className="w-1.5 h-6 bg-primary rounded-full waveform-bar" style={{ animationDelay: '0.4s' }} />
            <div className="w-1.5 h-10 bg-primary rounded-full waveform-bar" style={{ animationDelay: '0.1s' }} />
            <div className="w-1.5 h-5 bg-primary rounded-full waveform-bar" style={{ animationDelay: '0.3s' }} />
          </div>
        )}
        {isLoading && <Loader2 className="h-10 w-10 animate-spin text-primary" />}
        {!isRecording && !isLoading && (
          <p className="text-muted-foreground">{t('voice.tapToRecord', 'Tap the microphone to start recording.')}</p>
        )}
        <Button
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          disabled={isLoading}
          size="lg"
          className={isRecording
            ? 'font-bold text-base bg-red-600 text-white dark:text-white shadow-lg hover:bg-red-700 transition-colors'
            : 'font-bold text-base bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-white dark:text-white shadow-lg hover:from-yellow-500 hover:to-lime-500 transition-colors'}
        >
          {isRecording ? (
            <StopCircle className="mr-2 h-5 w-5" />
          ) : (
            <Mic className="mr-2 h-5 w-5" />
          )}
          {isRecording ? t('voice.stopRecording', 'Stop Recording') : t('voice.startRecording', 'Start Recording')}
        </Button>
      </CardContent>
    </Card>
  );
}
