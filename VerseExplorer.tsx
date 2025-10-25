
import React, { useState, useCallback, useEffect } from 'react';
import { Spinner } from './Spinner';
import { findContextualVerses, getVersesInTranslation, BibleVerse, BibleTranslation } from '../services/geminiService';

const ClipboardIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const CheckIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const SearchIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const VerseCard: React.FC<{ verse: BibleVerse }> = ({ verse }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        if (isCopied) return;
        const textToCopy = `"${verse.text}" - ${verse.verse}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(err => {
            console.error('Failed to copy verse: ', err);
        });
    };

    return (
        <div className="bg-base-100 p-4 rounded-lg shadow">
            <blockquote className="border-l-4 border-brand-secondary pl-4">
                <p className="text-lg italic text-content">"{verse.text}"</p>
            </blockquote>
            <div className="flex justify-between items-center mt-2">
                 <cite className="font-semibold text-blue-400">{verse.verse}</cite>
                 <button 
                    onClick={handleCopy}
                    disabled={isCopied}
                    className={`p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 ${
                        isCopied 
                        ? 'text-green-400 cursor-default' 
                        : 'text-gray-400 hover:bg-base-300/50 hover:text-white focus:ring-brand-secondary'
                    }`}
                    aria-label={isCopied ? "Copied" : "Copy verse"}
                    title={isCopied ? "Copied!" : "Copy verse"}
                 >
                    {isCopied ? <CheckIcon /> : <ClipboardIcon />}
                 </button>
            </div>
        </div>
    );
};

const TranslationButton: React.FC<{
    version: BibleTranslation;
    activeVersion: BibleTranslation;
    onClick: (version: BibleTranslation) => void;
    disabled?: boolean;
}> = ({ version, activeVersion, onClick, disabled }) => (
    <button
        onClick={() => onClick(version)}
        disabled={disabled || activeVersion === version}
        className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors duration-200 ${
            activeVersion === version
                ? 'bg-brand-secondary text-white'
                : 'bg-base-300 text-content hover:bg-base-100'
        } disabled:bg-base-300 disabled:text-gray-500 disabled:cursor-not-allowed`}
    >
        {version}
    </button>
);

const BIBLE_VERSIONS: BibleTranslation[] = ['NIV', 'NKJV', 'NASB', 'NLT', 'MBB'];

export const VerseExplorer: React.FC = () => {
    const [topic, setTopic] = useState('');
    const [verses, setVerses] = useState<BibleVerse[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTranslation, setActiveTranslation] = useState<BibleTranslation>('NIV');

    const handleFindVerses = useCallback(async () => {
        if (!topic.trim()) {
            setVerses([]);
            setError(null);
            return;
        }

        setIsLoading(true);
        setError(null);
        setVerses([]);
        try {
            const result = await findContextualVerses(topic, activeTranslation);
            setVerses(result);
        } catch (err) {
            setError('Failed to find verses. Please try a different topic.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [topic, activeTranslation]);

    const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            handleFindVerses();
        }
    };

    const handleTranslationChange = async (newTranslation: BibleTranslation) => {
        if (verses.length === 0) {
            setActiveTranslation(newTranslation);
            return;
        }

        const currentVerseRefs = verses.map(v => v.verse);
        setActiveTranslation(newTranslation);
        setIsLoading(true);
        setError(null);

        try {
            const result = await getVersesInTranslation(currentVerseRefs, newTranslation);
            setVerses(result);
        } catch(err) {
            setError('Failed to change translation. Please try again.');
            console.error(err);
            // Optionally revert translation state if it fails
            // setActiveTranslation(activeTranslation); 
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="flex flex-col h-full">
            {/* Input and Controls */}
            <div className="flex-shrink-0 flex flex-col gap-4">
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label htmlFor="topic-input" className="text-sm font-semibold text-gray-400">
                            Enter a Word or Theme
                        </label>
                    </div>
                    <div className="flex gap-2">
                        <input
                            id="topic-input"
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="e.g., Forgiveness, Hope..."
                            className="w-full bg-base-100 border border-base-300 rounded-lg p-3 text-content text-lg focus:outline-none focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary"
                        />
                        <button
                            onClick={handleFindVerses}
                            disabled={!topic || isLoading}
                            className="flex items-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 bg-brand-secondary text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-secondary disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed"
                            aria-label="Find verses"
                        >
                            <SearchIcon className="h-5 w-5" />
                            <span>Explore</span>
                        </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Find verses related to the context of your word or phrase.</p>
                </div>
                <div className="flex-shrink-0">
                    <label className="text-sm font-semibold text-gray-400 mb-2 block">
                        Bible Version
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {BIBLE_VERSIONS.map(version => (
                            <TranslationButton 
                                key={version}
                                version={version}
                                activeVersion={activeTranslation}
                                onClick={handleTranslationChange}
                                disabled={isLoading}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="my-4 border-t border-base-300"></div>

            {/* Output */}
            <div className="flex-1 flex flex-col relative min-h-0">
                <div className="flex-grow flex flex-col gap-4 overflow-y-auto pr-2 relative">
                    {isLoading && (
                        <div className="absolute inset-0 bg-base-200 bg-opacity-75 flex items-center justify-center rounded-lg z-10">
                            <Spinner />
                        </div>
                    )}
                    
                    {!verses.length && !error && !isLoading && (
                            <div className="h-full flex items-center justify-center text-center text-gray-400">
                            Contextually relevant verses will appear here.
                            </div>
                    )}

                    {error && (
                        <div className="bg-red-900/50 border border-red-500 p-4 rounded-lg text-red-300">
                            <h3 className="font-bold">Error</h3>
                            <p>{error}</p>
                        </div>
                    )}
                    
                    {verses.length > 0 && (
                        <div className="space-y-4">
                            {verses.map((v, i) => (
                                <VerseCard key={`${v.verse}-${i}`} verse={v} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};
