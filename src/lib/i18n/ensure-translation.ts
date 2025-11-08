/**
 * Client-side function to ensure text is translated
 * @param text Text to translate
 * @param locale Target locale
 * @returns Translated text
 */
export async function ensureTranslated(text: string, locale: string): Promise<string> {
  if (!text || locale === 'en') return text;
  
  try {
    // Use the API endpoint instead of direct function call
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, target: locale }),
    });
    
    if (!res.ok) throw new Error('Translation API error');
    const data = await res.json();
    return data.translation || text;
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Fallback to original text
  }
}

/**
 * Client-side function to ensure an array of texts are translated
 * @param texts Array of texts to translate
 * @param locale Target locale
 * @returns Array of translated texts
 */
export async function ensureArrayTranslated(texts: string[], locale: string): Promise<string[]> {
  if (!texts?.length || locale === 'en') return texts;
  
  try {
    // Use batch API endpoint
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts, target: locale }),
    });
    
    if (!res.ok) throw new Error('Batch translation API error');
    const data = await res.json();
    return data.translations || texts;
  } catch (error) {
    console.error('Batch translation error:', error);
    return texts; // Fallback to original texts
  }
}