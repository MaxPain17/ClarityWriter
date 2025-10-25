
import React, { useState, useCallback, useEffect } from 'react';
import { TextArea } from './TextArea';
import { Spinner } from './Spinner';
import { summarizeText, SummaryLength } from '../services/geminiService';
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

const DocumentTextIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

const LengthButton: React.FC<{label: string, length: SummaryLength, activeLength: SummaryLength, setLength: (length: SummaryLength) => void}> = ({label, length, activeLength, setLength}) => (
    <button onClick={() => setLength(length)} className={`flex-1 px-3 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 ${activeLength === length ? 'bg-brand-secondary text-white' : 'bg-base-300 text-content hover:bg-base-100'}`}>
        {label}
    </button>
)

interface SummarizerProps {
    viewMode: ViewMode;
}

export const Summarizer: React.FC<SummarizerProps> = ({ viewMode }) => {
  const [inputText, setInputText] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [summaryLength, setSummaryLength] = useState<SummaryLength>('medium');

  const handleSummarize = useCallback(async () => {
    if (!inputText.trim()) {
      setSummary('');
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await summarizeText(inputText, summaryLength);
      setSummary(result);
    } catch (err) {
      setError('Failed to get summary. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, summaryLength]);
  
  const handleCopy = () => {
    if (!summary || error) return;
    navigator.clipboard.writeText(summary).then(() => {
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
          label="Text to Summarize"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste your article, report, or any long text here..."
          isReadOnly={false}
        />
        <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
                 <label className="text-sm font-semibold text-gray-400 mb-2 block">Summary Length</label>
                 <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                    <LengthButton label="Short" length="short" activeLength={summaryLength} setLength={setSummaryLength} />
                    <LengthButton label="Medium" length="medium" activeLength={summaryLength} setLength={setSummaryLength} />
                    <LengthButton label="Bullet Points" length="bullets" activeLength={summaryLength} setLength={setSummaryLength} />
                 </div>
            </div>
            <button
                onClick={handleSummarize}
                disabled={!inputText || isLoading}
                className="flex items-center justify-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 bg-brand-primary text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-primary disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed w-full sm:w-auto"
                aria-label="Summarize text"
            >
                <DocumentTextIcon />
                <span>Summarize</span>
            </button>
        </div>
      </div>
      <div className={`w-full ${viewMode === 'desktop' ? 'md:w-px' : 'h-px'} bg-base-300 my-4 ${viewMode === 'desktop' ? 'md:my-4' : ''}`}></div>
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex flex-col relative">
          <TextArea
            label="AI-Generated Summary"
            value={error || summary}
            placeholder="Summary will appear here."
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
                  disabled={!summary || !!error || isLoading || isCopied}
                  className={`flex items-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 ${
                    isCopied
                      ? 'bg-green-600 text-white'
                      : 'bg-brand-secondary text-white hover:bg-blue-600 focus:ring-brand-secondary'
                  } disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed`}
                  aria-label="Copy summary to clipboard"
              >
                  {isCopied ? (
                      <>
                          <CheckIcon />
                          <span>Copied!</span>
                      </>
                  ) : (
                      <>
                          <ClipboardIcon />
                          <span>Copy Summary</span>
                      </>
                  )}
              </button>
          </div>
      </div>
    </div>
  );
};
