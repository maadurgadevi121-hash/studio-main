'use client';
import { useState, useRef, ChangeEvent } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Loader2, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useI18nContext } from '@/lib/i18n/TranslationProvider';
import { getIngredientsFromImage } from '@/app/actions';
import { PlaceHolderImages } from '@/lib/placeholder-images';

type ImageInputProps = {
  addIngredients: (ingredients: string[]) => void; // Will be passed as Add_Ingredients
  uploadTitle?: string;
  uploadButton?: string;
  previewText?: string;
  previewAlt?: string;
};

const placeholderImage = PlaceHolderImages.find(p => p.id === 'image-input-placeholder');

export function ImageInput({ addIngredients, previewAlt, uploadTitle, uploadButton, previewText }: ImageInputProps) {
  const { t } = useI18nContext();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if(file.size > 4 * 1024 * 1024) { // 4MB limit for Gemini
        toast({
          variant: 'destructive',
          title: t('image.tooLargeTitle', 'Image too large'),
          description: t('image.tooLargeDesc', 'Please upload an image smaller than 4MB.'),
        });
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
        handleDetectIngredients(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDetectIngredients = async (dataUrl: string) => {
    setIsLoading(true);
    try {
      const result = await getIngredientsFromImage(dataUrl);
      if (result.ingredients.length > 0) {
        addIngredients(result.ingredients);
        
        // Show detailed analysis
        toast({
          title: t('image.analysisCompleteTitle', 'Image Analysis Complete'),
          description: (
            <div className="space-y-2">
              <p><strong>{t('image.whatWeSee', 'What we see')}:</strong> {result.description}</p>
              <p><strong>{t('image.detectedIngredients', 'Detected ingredients')}:</strong> {result.ingredients.join(', ')}</p>
              <p><strong>{t('image.possibleDishes', 'Possible dishes')}:</strong> {result.possibleDishes.join(', ')}</p>
              <p><strong>{t('image.nutritionHints', 'Nutrition hints')}:</strong></p>
              <ul className="list-disc pl-4">
                {result.nutritionalHints.map((hint, i) => (
                  <li key={i}>{hint}</li>
                ))}
              </ul>
            </div>
          ),
          duration: 10000, // Show for 10 seconds since there's more content
        });
        toast({
          title: t('image.ingredientsDetectedTitle', 'Ingredients Detected!'),
          description: `${t('image.addedIngredientsPrefix', 'Added:')} ${result.ingredients.join(', ')}`,
        });
      } else {
        toast({
          title: t('image.noneFoundTitle', 'No Ingredients Found'),
          description: t('image.noneFoundDesc', 'Could not detect any ingredients in the image.'),
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: t('image.processingFailedTitle', 'Image Processing Failed'),
        description: (error as Error).message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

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
            <CardTitle className="text-lg font-extrabold text-gray-900 dark:text-yellow-200">{typeof uploadTitle === 'string' ? uploadTitle : t('image.uploadTitle', 'Upload a Photo of Your Ingredients')}</CardTitle>
            <div className="h-1 mt-2 rounded-full w-36 bg-gradient-to-r from-amber-200 via-amber-100 to-transparent" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-center">
        <div className="w-full aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden relative">
          {previewUrl ? (
            <Image src={previewUrl} alt={typeof previewAlt === 'string' ? previewAlt : 'Uploaded ingredients'} fill style={{ objectFit: 'contain' }} />
          ) : placeholderImage && (
            <Image 
              src={placeholderImage.imageUrl} 
              alt={typeof previewAlt === 'string' ? previewAlt : placeholderImage.description}
              data-ai-hint={placeholderImage.imageHint} 
              width={600}
              height={400}
              className="w-full h-full object-cover opacity-50"
             />
          )}
       {!previewUrl && (
      <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
        <Camera className="w-12 h-12 mb-2"/>
        <p>{typeof previewText === 'string' ? previewText : t('image.previewText', 'Image preview will appear here')}</p>
      </div>
       )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <Button
          onClick={triggerFileSelect}
          disabled={isLoading}
          size="lg"
          className="font-bold text-base bg-gradient-to-r from-yellow-400 via-pink-400 to-lime-400 text-white dark:text-white shadow-lg hover:from-yellow-500 hover:to-lime-500 transition-colors w-full md:w-auto"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          {isLoading
            ? (typeof uploadButton === 'string' ? uploadButton : t('image.detecting', 'Detecting...'))
            : (typeof uploadButton === 'string' ? uploadButton : t('image.uploadButton', 'Upload & Detect Ingredients'))}
        </Button>
      </CardContent>
    </Card>
  );
}
