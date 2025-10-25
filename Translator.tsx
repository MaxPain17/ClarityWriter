
import React, { useState, useEffect, useCallback } from 'react';
import { TextArea } from './TextArea';
import { Spinner } from './Spinner';
import { translateText } from '../services/geminiService';
import type { ViewMode } from '../App';

const SwapIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
);

interface TranslatorProps {
    viewMode: ViewMode;
}

export const Translator: React.FC<TranslatorProps> = ({ viewMode }) => {
    const [sourceLang, setSourceLang] = useState<'en' | 'tl'>('en');
    const [targetLang, setTargetLang] = useState<'en' | 'tl'>('tl');
    const [inputText, setInputText] = useState('');
    const [outputText, setOutputText] = useState('');
    const [translationOptions, setTranslationOptions] = useState<string[]>([]);
    const [isTranslating, setIsTranslating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleTranslate = useCallback(async (text: string) => {
        if (!text.trim()) {
            setOutputText('');
            setTranslationOptions([]);
            setError(null);
            return;
        }

        setIsTranslating(true);
        setError(null);
        try {
            const results = await translateText(text, sourceLang, targetLang);
            if (results && results.length > 0) {
                setOutputText(results[0]);
                setTranslationOptions(results);
            } else {
                setOutputText('');
                setTranslationOptions([]);
            }
        } catch (err) {
            setError('Translation failed. Please try again.');
            setOutputText('');
            setTranslationOptions([]);
            console.error(err);
        } finally {
            setIsTranslating(false);
        }
    }, [sourceLang, targetLang]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (inputText) {
                handleTranslate(inputText);
            } else {
                setOutputText('');
                setTranslationOptions([]);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [inputText, handleTranslate]);

    const handleSwapLanguages = () => {
        setSourceLang(targetLang);
        setTargetLang(sourceLang);
        setInputText(outputText);
        setOutputText('');
        setTranslationOptions([]);
    };

    const getLangName = (langCode: 'en' | 'tl') => {
        return langCode === 'en' ? 'English' : 'Tagalog';
    };

    return (
        <section className="flex flex-col h-full">
            <div className="flex items-center justify-center gap-2 sm:gap-4 mb-4">
                <span className="font-semibold text-lg px-4 py-2 rounded-lg bg-base-100 w-32 text-center">{getLangName(sourceLang)}</span>
                <button
                    onClick={handleSwapLanguages}
                    className="p-2 rounded-full bg-base-300 text-content hover:bg-brand-secondary hover:text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-secondary"
                    aria-label="Swap languages"
                >
                    <SwapIcon />
                </button>
                 <span className="font-semibold text-lg px-4 py-2 rounded-lg bg-base-100 w-32 text-center">{getLangName(targetLang)}</span>
            </div>

            <div className={`flex-grow flex flex-col ${viewMode === 'desktop' ? 'md:flex-row' : ''} gap-4 md:gap-8 min-h-0`}>
                <div className="flex-1 flex flex-col">
                     <TextArea
                        label={`Source (${getLangName(sourceLang)})`}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Enter text to translate..."
                        isReadOnly={false}
                    />
                </div>
                 <div className="flex-1 flex flex-col">
                    <div className="flex-grow flex flex-col relative">
                        <TextArea
                            label={`Translation (${getLangName(targetLang)})`}
                            value={error || outputText}
                            placeholder="Translation will appear here."
                            isReadOnly={true}
                            hasError={!!error}
                        />
                        {isTranslating && (
                            <div className="absolute inset-0 bg-base-200 bg-opacity-75 flex items-center justify-center rounded-lg">
                                <Spinner />
                            </div>
                        )}
                    </div>
                    {translationOptions.length > 1 && !isTranslating && !error && (
                      <div className="mt-4 overflow-y-auto">
                        <p className="text-sm font-semibold text-gray-400 mb-2">Other options:</p>
                        <ul className="flex flex-col gap-2">
                          {translationOptions.map((option, index) => (
                            <li key={index}>
                              <button
                                onClick={() => setOutputText(option)}
                                className={`w-full text-left p-3 rounded-lg transition-colors duration-200 text-lg ${
                                  option === outputText
                                    ? 'bg-brand-primary text-white'
                                    : 'bg-base-300 hover:bg-base-100'
                                }`}
                                disabled={option === outputText}
                              >
                                {option}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
            </div>
        </section>
    );
};
