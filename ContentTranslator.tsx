
import React, { useState, useCallback, useEffect } from 'react';
import { TextArea } from './TextArea';
import { Spinner } from './Spinner';
import { translateContentStyle, TargetStyle } from '../services/geminiService';
import type { ViewMode } from '../App';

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

const LanguageIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h-6.088m12-9a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const StyleButton: React.FC<{label: string, style: TargetStyle, activeStyle: TargetStyle, setStyle: (style: TargetStyle) => void}> = ({label, style, activeStyle, setStyle}) => (
    <button onClick={() => setStyle(style)} className={`flex-1 px-3 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 ${activeStyle === style ? 'bg-brand-secondary text-white' : 'bg-base-300 text-content hover:bg-base-100'}`}>
        {label}
    </button>
);

interface ContentTranslatorProps {
    viewMode: ViewMode;
}

export const ContentTranslator: React.FC<ContentTranslatorProps> = ({ viewMode }) => {
    const [inputText, setInputText] = useState('');
    const [outputText, setOutputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isCopied, setIsCopied] = useState(false);
    const [targetStyle, setTargetStyle] = useState<TargetStyle>('english');

    const handleTranslate = useCallback(async () => {
        if (!inputText.trim()) {
            setOutputText('');
            setError(null);
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const result = await translateContentStyle(inputText, targetStyle);
            setOutputText(result);
        } catch (err) {
            setError('Failed to translate content. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [inputText, targetStyle]);

    const handleCopy = () => {
        if (!outputText || error) return;
        navigator.clipboard.writeText(outputText).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    };

    return (
        <div className={`flex-grow flex flex-col ${viewMode === 'desktop' ? 'md:flex-row' : ''} gap-4 md:gap-8`}>
            <div className="flex-1 flex flex-col">
                <TextArea
                    label="Original Content"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Enter English, Tagalog, or Taglish text here..."
                    isReadOnly={false}
                />
                <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                        <label className="text-sm font-semibold text-gray-400 mb-2 block">Translate To</label>
                        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                            <StyleButton label="English" style="english" activeStyle={targetStyle} setStyle={setTargetStyle} />
                            <StyleButton label="Tagalog" style="tagalog" activeStyle={targetStyle} setStyle={setTargetStyle} />
                            <StyleButton label="Taglish" style="taglish" activeStyle={targetStyle} setStyle={setTargetStyle} />
                        </div>
                    </div>
                    <button
                        onClick={handleTranslate}
                        disabled={!inputText || isLoading}
                        className="flex items-center justify-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 bg-brand-primary text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-primary disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed w-full sm:w-auto"
                        aria-label="Translate content"
                    >
                        <LanguageIcon />
                        <span>Translate</span>
                    </button>
                </div>
            </div>
            <div className={`w-full ${viewMode === 'desktop' ? 'md:w-px' : 'h-px'} bg-base-300 my-4 ${viewMode === 'desktop' ? 'md:my-4' : ''}`}></div>
            <div className="flex-1 flex flex-col">
                <div className="flex-1 flex flex-col relative">
                    <TextArea
                        label="Translated Content"
                        value={error || outputText}
                        placeholder="Translated content will appear here."
                        isReadOnly={true}
                        hasError={!!error}
                    />
                    {isLoading && (
                        <div className="absolute inset-0 bg-base-200 bg-opacity-75 flex items-center justify-center rounded-lg">
                            <Spinner />
                        </div>
                    )}
                </div>
                <div className="mt-4 flex justify-end">
                    <button
                        onClick={handleCopy}
                        disabled={!outputText || !!error || isLoading || isCopied}
                        className={`flex items-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 ${
                          isCopied
                            ? 'bg-green-600 text-white'
                            : 'bg-brand-secondary text-white hover:bg-blue-600 focus:ring-brand-secondary'
                        } disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed`}
                        aria-label="Copy translated content to clipboard"
                    >
                        {isCopied ? (
                            <><CheckIcon /><span>Copied!</span></>
                        ) : (
                            <><ClipboardIcon /><span>Copy</span></>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};
