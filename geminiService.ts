import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export type Tone = 'professional' | 'casual' | 'confident' | 'friendly' | 'academic' | 'inspirational' | 'plain';

export const correctGrammar = async (text: string, tone: Tone): Promise<string> => {
  if (!text.trim()) {
    return "";
  }

  let systemInstruction: string;

  if (tone === 'plain') {
    systemInstruction = `
      You are a meticulous proofreader. Your sole task is to correct the user's text.
      1.  **Correct all grammar, spelling, and punctuation errors ONLY.**
      2.  **Do NOT alter the tone, style, or phrasing.** The user's original voice must be preserved.
      3.  **Handle Taglish:** Translate any Tagalog into neutral, correct English, integrating it seamlessly without changing the overall tone.
      4.  **Preserve Core Meaning:** Do not alter the original message.
      5.  **Output Only the Corrected Text:** Do not add explanations or preambles.
      `;
  } else {
    systemInstruction = `
      You are an expert editor. Revise the user's text to match the requested tone: "${tone}".
      1.  **Correct all grammar, spelling, and punctuation errors.**
      2.  **Adopt the Tone:** Adjust vocabulary, phrasing, and sentence structure to be ${tone}. For 'inspirational' tone, make the text more uplifting and motivational.
      3.  **Prioritize Clarity:** Ensure the text is clear, concise, and readable.
      4.  **Handle Taglish:** Translate any Tagalog into ${tone} English, integrating it seamlessly.
      5.  **Preserve Core Meaning:** Do not alter the original message.
      6.  **Output Only Revised Text:** Do not add explanations or preambles.
      `;
  }


  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: text,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.5,
        topP: 0.95,
      }
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error calling Gemini API for correction:", error);
    throw new Error("Failed to communicate with the AI model.");
  }
};

export const explainCorrection = async (originalText: string, correctedText: string): Promise<string> => {
    const systemInstruction = `You are a helpful writing tutor. The user will provide two versions of a text: an original and a corrected version. Your task is to explain the changes made.
    1.  **Be Concise:** Provide a brief, easy-to-understand explanation.
    2.  **Use Bullet Points:** Format your explanation as a bulleted list for readability.
    3.  **Focus on "Why":** Explain the grammatical rules or stylistic reasons behind the key changes.
    4.  **Be Encouraging:** Maintain a positive and helpful tone.
    Example output:
    - Corrected a spelling error ('seperate' to 'separate').
    - Improved sentence flow by rephrasing the second clause for better clarity.
    - Replaced 'a lot of' with 'numerous' for a more formal tone.
    `;

    const prompt = `Please explain the changes between these two texts:\n\n**Original:**\n"${originalText}"\n\n**Corrected:**\n"${correctedText}"`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                temperature: 0.3,
            }
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error calling Gemini API for explanation:", error);
        throw new Error("Failed to get an explanation from the AI model.");
    }
};

export const translateText = async (
  text: string,
  sourceLang: 'en' | 'tl',
  targetLang: 'en' | 'tl'
): Promise<string[]> => {
  if (!text.trim()) {
    return [];
  }
  if (sourceLang === targetLang) {
    return [text];
  }

  const sourceLanguageName = sourceLang === 'en' ? 'English' : 'Tagalog';
  const targetLanguageName = targetLang === 'en' ? 'English' : 'Tagalog';

  const translationSystemInstruction = `You are an expert translator. Your task is to translate text accurately from ${sourceLanguageName} to ${targetLanguageName}.
- Provide three distinct translation options that preserve the original meaning and context.
- Your output MUST be a JSON object with a single key "translations" which is an array of 3 strings. For example: {"translations": ["Translation 1", "Translation 2", "Translation 3"]}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: text,
      config: {
        systemInstruction: translationSystemInstruction,
        temperature: 0.5,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            translations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'An array of three distinct translation strings.'
            }
          },
          required: ['translations']
        }
      }
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    if (result.translations && Array.isArray(result.translations) && result.translations.length > 0) {
        return result.translations;
    }
    
    throw new Error("Invalid or empty JSON structure from API");

  } catch (error) {
    console.error("Error calling Gemini API for translation:", error);
    if (error instanceof Error && error.message.includes("JSON")) {
        throw new Error("Failed to get valid translation options from the AI model.");
    }
    throw new Error("Failed to communicate with the AI model for translation.");
  }
};

export interface WordInfo {
    definition: string;
    synonyms: string[];
    antonyms: string[];
    examples: string[];
}

export const getWordInfo = async (
  word: string,
  definitionLanguage: 'en' | 'tl'
): Promise<WordInfo> => {
  if (!word.trim()) {
    return { definition: '', synonyms: [], antonyms: [], examples: [] };
  }

  const languageName = definitionLanguage === 'en' ? 'English' : 'Tagalog';

  const systemInstruction = `You are a concise lexicographer. For the given word, provide a definition, a list of 3-5 synonyms, a list of 3-5 antonyms, and 2 example sentences.
- The user provides a word in English or Tagalog.
- You MUST provide the definition, synonyms, antonyms, and examples in ${languageName}.
- The definition must be clear and brief.
- The output must be a JSON object with keys "definition", "synonyms" (an array of strings), "antonyms" (an array of strings), and "examples" (an array of strings).`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Get info for the word: "${word}"`,
      config: {
        systemInstruction,
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            definition: { type: Type.STRING },
            synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
            antonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
            examples: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['definition', 'synonyms', 'antonyms', 'examples'],
        }
      }
    });

    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as WordInfo;
  } catch (error) {
    console.error("Error calling Gemini API for word info:", error);
    throw new Error("Failed to get word information from the AI model.");
  }
};

export type SummaryLength = 'short' | 'medium' | 'bullets';

export const summarizeText = async (text: string, length: SummaryLength): Promise<string> => {
  if (!text.trim()) {
    return "";
  }
  
  let lengthInstruction = '';
  switch (length) {
    case 'short':
      lengthInstruction = 'Provide a very brief, one-paragraph summary.';
      break;
    case 'medium':
      lengthInstruction = 'Provide a medium-length summary, covering the main points in a few paragraphs.';
      break;
    case 'bullets':
      lengthInstruction = 'Summarize the text as a list of key bullet points.';
      break;
  }

  const systemInstruction = `You are an expert at summarizing text. Your task is to distill the provided content into a concise and accurate summary.
- Read the entire text carefully to understand its core message.
- ${lengthInstruction}
- The summary must be clear, coherent, and written in neutral, professional language.
- Do not add new information or your own opinions.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro', // Using a more powerful model for better summarization
      contents: text,
      config: {
        systemInstruction,
        temperature: 0.3,
      }
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error calling Gemini API for summarization:", error);
    throw new Error("Failed to communicate with the AI model for summarization.");
  }
};

export type TargetStyle = 'english' | 'tagalog' | 'taglish';

export const translateContentStyle = async (text: string, style: TargetStyle): Promise<string> => {
    if (!text.trim()) {
        return "";
    }

    let styleDescription = '';

    switch (style) {
        case 'english':
            styleDescription = "fluent and natural-sounding English. Translate any Tagalog words into appropriate English counterparts.";
            break;
        case 'tagalog':
            styleDescription = "fluent and natural-sounding Tagalog. Translate any English words into appropriate Tagalog counterparts.";
            break;
        case 'taglish':
            styleDescription = "conversational, natural-sounding Taglish. Fluently mix English and Tagalog words and phrases as a native Filipino speaker would. The tone should be casual but clear.";
            break;
    }

    const systemInstruction = `
      You are an expert language stylist. The user will provide text that might be in English, Tagalog, or a mix of both (Taglish).
      Your task is to rewrite the entire text into ${styleDescription}.
      1.  **Analyze the Input:** Understand the core meaning and context of the original text, regardless of the language mix.
      2.  **Preserve Meaning:** The rewritten text must retain the exact original meaning. Do not add or remove information.
      3.  **Rewrite to Style:** Apply the target style consistently throughout the text.
      4.  **Output Only the Result:** Do not include any preambles, explanations, or quotes. Output only the final, rewritten text.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: text,
            config: {
                systemInstruction,
                temperature: 0.6,
            }
        });

        return response.text.trim();
    } catch (error) {
        console.error("Error calling Gemini API for content translation:", error);
        throw new Error("Failed to communicate with the AI model for content translation.");
    }
};

export interface BibleVerse {
    verse: string;
    text: string;
}

export type BibleTranslation = 'NIV' | 'NKJV' | 'NASB' | 'NLT' | 'MBB';


export const findContextualVerses = async (topic: string, translation: BibleTranslation): Promise<BibleVerse[]> => {
    if (!topic.trim()) {
        return [];
    }

    const systemInstruction = `
        You are a theological assistant with deep knowledge of the Bible. Your task is to find Bible verses that are thematically and contextually related to the user's topic.
        1.  **Focus on Context, Not Keywords:** Do not simply search for the word. Analyze the *concept* or *theme* the user provides. For example, for "finding strength," you might return verses about God's power or overcoming adversity, even if they don't contain the word "strength."
        2.  **Provide 3-5 Relevant Verses:** Select a small, highly relevant set of verses.
        3.  **Use Specified Translation:** Provide the full text of each verse from the "${translation}" translation. For "MBB", use "Magandang Balita Biblia".
        4.  **Include Verse and Text:** For each verse, provide the standard reference (e.g., "John 3:16") and the full text.
        5.  **Output JSON:** Your output MUST be a JSON object with a single key "verses" which is an array of objects. Each object must have "verse" (string) and "text" (string) keys.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Find verses related to: "${topic}"`,
            config: {
                systemInstruction,
                temperature: 0.5,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        verses: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    verse: { type: Type.STRING, description: 'The Bible verse reference (e.g., "Proverbs 3:5-6")' },
                                    text: { type: Type.STRING, description: 'The full text of the Bible verse.' }
                                },
                                required: ['verse', 'text']
                            }
                        }
                    },
                    required: ['verses']
                }
            }
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);
        if (result.verses && Array.isArray(result.verses)) {
            return result.verses;
        }
        throw new Error("Invalid or empty JSON structure from API for verses.");

    } catch (error) {
        console.error("Error calling Gemini API for verse finding:", error);
        throw new Error("Failed to find verses from the AI model.");
    }
};

export const getVersesInTranslation = async (verseRefs: string[], translation: BibleTranslation): Promise<BibleVerse[]> => {
    if (verseRefs.length === 0) {
        return [];
    }

    const systemInstruction = `
        You are a Bible reference tool. The user will provide a JSON array of Bible verse references and a target translation. 
        Your task is to return the text for each of those exact verses in the specified translation.
        1.  **Use Specified Translation:** Provide the full text of each verse from the "${translation}" translation. For "MBB", use "Magandang Balita Biblia".
        2.  **Maintain Order:** Return the verses in the same order as the input references.
        3.  **Output JSON:** Your output MUST be a JSON object with a single key "verses" which is an array of objects. Each object must have "verse" (the original reference from the input) and "text" (the verse text in the new translation).
    `;

    const prompt = `Get the text for these verses: ${JSON.stringify(verseRefs)}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction,
                temperature: 0.1,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        verses: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    verse: { type: Type.STRING },
                                    text: { type: Type.STRING }
                                },
                                required: ['verse', 'text']
                            }
                        }
                    },
                    required: ['verses']
                }
            }
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);
        if (result.verses && Array.isArray(result.verses)) {
            return result.verses;
        }
        throw new Error("Invalid JSON structure from API for re-translation.");

    } catch (error) {
        console.error("Error calling Gemini API for verse re-translation:", error);
        throw new Error("Failed to re-translate verses from the AI model.");
    }
};
