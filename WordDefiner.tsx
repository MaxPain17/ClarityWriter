
import React, { useState, useCallback, useEffect } from 'react';
import { Spinner } from './Spinner';
import { getWordInfo, WordInfo } from '../services/geminiService';

const BookIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);

const InfoCard: React.FC<{ title: string; children: React.ReactNode; hasError?: boolean }> = ({ title, children, hasError }) => (
    <div className={`bg-base-100 p-4 rounded-lg ${hasError ? 'border border-red-500' : ''}`}>
        <h3 className="text-sm font-semibold text-gray-400 mb-2">{title}</h3>
        <div className={`text-lg ${hasError ? 'text-red-400' : 'text-content'}`}>
            {children}
        </div>
    </div>
);


export const WordDefiner: React.FC = () => {
    const [word, setWord] = useState('');
    const [wordInfo, setWordInfo] = useState<WordInfo | null>(null);
    const [definitionLanguage, setDefinitionLanguage] = useState<'en' | 'tl'>('en');
    const [isDefining, setIsDefining] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDefine = useCallback(async () => {
        if (!word.trim()) {
            setWordInfo(null);
            setError(null);
            return;
        }

        setIsDefining(true);
        setError(null);
        setWordInfo(null);
        try {
            const result = await getWordInfo(word, definitionLanguage);
            setWordInfo(result);
        } catch (err) {
            setError('Failed to get word info. Please try again.');
            console.error(err);
        } finally {
            setIsDefining(false);
        }
    }, [word, definitionLanguage]);

    const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            handleDefine();
        }
    };
    
    return (
        <section className="flex flex-col h-full">
            {/* Input and Controls */}
            <div className="flex-shrink-0 flex flex-col gap-4">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label htmlFor="word-input" className="text-sm font-semibold text-gray-400">Word to Define</label>
                    </div>
                    <div className="flex gap-2">
                        <input
                            id="word-input"
                            type="text"
                            value={word}
                            onChange={(e) => setWord(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Enter a word..."
                            className="w-full bg-base-100 border border-base-300 rounded-lg p-3 text-content text-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary"
                        />
                        <button
                            onClick={handleDefine}
                            disabled={!word || isDefining}
                            className="flex items-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 bg-brand-secondary text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-secondary disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed"
                            aria-label="Define word"
                        >
                            <BookIcon className="h-5 w-5" />
                            <span>Analyze</span>
                        </button>
                    </div>
                </div>
                <div>
                    <label className="text-sm font-semibold text-gray-400 mb-2 block">Language</label>
                    <div className="flex gap-2">
                            <button
                            onClick={() => setDefinitionLanguage('en')}
                            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors duration-200 ${definitionLanguage === 'en' ? 'bg-brand-secondary text-white' : 'bg-base-300 text-content hover:bg-base-100'}`}
                        >
                            English
                        </button>
                        <button
                            onClick={() => setDefinitionLanguage('tl')}
                            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors duration-200 ${definitionLanguage === 'tl' ? 'bg-brand-secondary text-white' : 'bg-base-300 text-content hover:bg-base-100'}`}
                        >
                            Tagalog
                        </button>
                    </div>
                </div>
            </div>

            <div className="my-4 border-t border-base-300"></div>

            {/* Output */}
            <div className="flex-1 flex flex-col relative min-h-0">
                <div className="flex-grow flex flex-col gap-4 overflow-y-auto pr-2">
                    {isDefining && <div className="absolute inset-0 bg-base-200 bg-opacity-75 flex items-center justify-center rounded-lg z-10"><Spinner /></div>}
                    
                    {!wordInfo && !error && !isDefining && (
                            <div className="h-full flex items-center justify-center text-gray-400">
                            Definition, synonyms, antonyms, and examples will appear here.
                            </div>
                    )}

                    {error && (
                        <InfoCard title="Error" hasError={true}>
                            {error}
                        </InfoCard>
                    )}
                    
                    {wordInfo && (
                        <>
                            <InfoCard title="Definition">
                                <p>{wordInfo.definition}</p>
                            </InfoCard>
                            {wordInfo.synonyms?.length > 0 && (
                                    <InfoCard title="Synonyms">
                                    <div className="flex flex-wrap gap-2">
                                        {wordInfo.synonyms.map((s, i) => (
                                            <span key={i} className="bg-base-300 px-3 py-1 rounded-full text-base">{s}</span>
                                        ))}
                                    </div>
                                </InfoCard>
                            )}
                            {wordInfo.antonyms?.length > 0 && (
                                    <InfoCard title="Antonyms">
                                    <div className="flex flex-wrap gap-2">
                                        {wordInfo.antonyms.map((a, i) => (
                                            <span key={i} className="bg-base-300 px-3 py-1 rounded-full text-base">{a}</span>
                                        ))}
                                    </div>
                                </InfoCard>
                            )}
                            {wordInfo.examples?.length > 0 && (
                                <InfoCard title="Example Sentences">
                                    <ul className="list-disc list-inside space-y-2">
                                        {wordInfo.examples.map((ex, i) => (
                                            <li key={i}>{ex}</li>
                                        ))}
                                    </ul>
                                </InfoCard>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
};
