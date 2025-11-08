'use client';

export type TranslateInput = {
  text: string;
  target: string;
};

export type TranslateOutput = {
  translated: string;
  target: string;
};

export async function translate(input: TranslateInput): Promise<TranslateOutput> {
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input.text, target: input.target }),
    });
    
    if (!res.ok) throw new Error('Translation API error');
    const data = await res.json();
    return { translated: data.translation || input.text, target: input.target };
  } catch (error) {
    console.error('Translation error:', error);
    return { translated: input.text, target: input.target };
  }
}

export async function batchTranslate(texts: string[], target: string): Promise<string[]> {
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts, target }),
    });
    
    if (!res.ok) throw new Error('Batch translation API error');
    const data = await res.json();
    return data.translations || texts;
  } catch (error) {
    console.error('Batch translation error:', error);
    return texts;
  }
}