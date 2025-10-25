
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TextArea } from './TextArea';
import { Spinner } from './Spinner';
import { Modal } from './Modal';
import { correctGrammar, explainCorrection, Tone } from '../services/geminiService';
import type { ViewMode } from '../App';

// ... (Icon components remain the same)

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

const SparklesIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 16l-4 4 4-4 5.293-5.293a1 1 0 011.414 0L21 12m-9-9l-2 2" />
    </svg>
);

const LightbulbIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
);

const ToneButton: React.FC<{label: string, tone: Tone, activeTone: Tone, setTone: (tone: Tone) => void}> = ({label, tone, activeTone, setTone}) => (
    <button onClick={() => setTone(tone)} className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors duration-200 ${activeTone === tone ? 'bg-brand-secondary text-white' : 'bg-base-300 text-content hover:bg-base-100'}`}>
        {label}
    </button>
)

interface GrammarCorrectorProps {
    viewMode: ViewMode;
}

export const GrammarCorrector: React.FC<GrammarCorrectorProps> = ({ viewMode }) => {
  const [originalText, setOriginalText] = useState<string>('');
  const [correctedText, setCorrectedText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [activeTone, setActiveTone] = useState<Tone>('professional');
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);
  const previousTextRef = useRef<string>('');

  const handleCorrection = useCallback(async (text: string) => {
    if (isLoading || !text.trim()) return;

    setIsLoading(true);
    setError(null);
    setCorrectedText('');
    try {
      const result = await correctGrammar(text, activeTone);
      setCorrectedText(result);
    } catch (err) {
      setError('Failed to get correction. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, activeTone]);

  useEffect(() => {
    const trimmedText = originalText.trim();
    if (trimmedText === '') {
      setCorrectedText('');
      setError(null);
      previousTextRef.current = '';
      return;
    }

    if (trimmedText.endsWith('.') && trimmedText !== previousTextRef.current) {
        previousTextRef.current = trimmedText;
        handleCorrection(trimmedText);
    }
  }, [originalText, handleCorrection]);

  const handleCopy = () => {
    if (!correctedText || error) return;
    navigator.clipboard.writeText(correctedText).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };
  
  const handleExplain = async () => {
    if (!originalText || !correctedText || isExplaining) return;
    setIsExplaining(true);
    setExplanation('');
    setIsExplainModalOpen(true);
    try {
        const result = await explainCorrection(originalText, correctedText);
        setExplanation(result);
    } catch (error) {
        setExplanation('Sorry, I was unable to generate an explanation.');
        console.error(error);
    } finally {
        setIsExplaining(false);
    }
  };

  return (
    <>
    <Modal isOpen={isExplainModalOpen} onClose={() => setIsExplainModalOpen(false)} title="Explanation of Changes">
        {isExplaining ? <Spinner /> : (
            <div className="text-content whitespace-pre-wrap">
                {explanation.split('\n').map((line, index) => {
                    if (line.startsWith('-') || line.startsWith('*')) {
                        return <p key={index} className="ml-4 my-1">{line}</p>;
                    }
                    return <p key={index}>{line}</p>;
                })}
            </div>
        )}
    </Modal>
    <div className={`flex-grow flex flex-col ${viewMode === 'desktop' ? 'md:flex-row' : ''} gap-4 md:gap-8`}>
      <div className="flex-1 flex flex-col">
        <TextArea
          label="Your Text"
          value={originalText}
          onChange={(e) => setOriginalText(e.target.value)}
          placeholder="Start writing here..."
          isReadOnly={false}
        />
        <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
                 <label className="text-sm font-semibold text-gray-400 mb-2 block">Tone</label>
                 <div className="flex flex-wrap gap-2">
                    <ToneButton label="Plain" tone="plain" activeTone={activeTone} setTone={setActiveTone} />
                    <ToneButton label="Professional" tone="professional" activeTone={activeTone} setTone={setActiveTone} />
                    <ToneButton label="Casual" tone="casual" activeTone={activeTone} setTone={setActiveTone} />
                    <ToneButton label="Confident" tone="confident" activeTone={activeTone} setTone={setActiveTone} />
                    <ToneButton label="Friendly" tone="friendly" activeTone={activeTone} setTone={setActiveTone} />
                    <ToneButton label="Academic" tone="academic" activeTone={activeTone} setTone={setActiveTone} />
                    <ToneButton label="Inspirational" tone="inspirational" activeTone={activeTone} setTone={setActiveTone} />
                 </div>
            </div>
            <button
                onClick={() => handleCorrection(originalText)}
                disabled={!originalText || isLoading}
                className="flex items-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 bg-brand-primary text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-primary disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed w-full sm:w-auto"
                aria-label="Correct text"
            >
                <SparklesIcon />
                <span>Correct Text</span>
            </button>
        </div>
      </div>
      <div className={`w-full ${viewMode === 'desktop' ? 'md:w-px' : 'h-px'} bg-base-300 my-4 ${viewMode === 'desktop' ? 'md:my-4' : ''}`}></div>
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex flex-col relative">
          <TextArea
            label="AI Corrected Text"
            value={error || correctedText}
            placeholder="Corrections will appear here."
            isReadOnly={true}
            hasError={!!error}
          />
          {isLoading && (
            <div className="absolute inset-0 bg-base-200 bg-opacity-75 flex items-center justify-center rounded-lg">
              <Spinner />
            </div>
          )}
        </div>
         <div className="mt-4 flex justify-end gap-2">
            <button
                  onClick={handleExplain}
                  disabled={!correctedText || !!error || isLoading || isExplaining}
                  className="flex items-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 bg-base-300 text-content hover:bg-base-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 focus:ring-brand-secondary disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed"
                  aria-label="Explain changes"
              >
                  <LightbulbIcon />
                  <span>Explain</span>
            </button>
            <button
                  onClick={handleCopy}
                  disabled={!correctedText || !!error || isLoading || isCopied}
                  className={`flex items-center gap-2 px-4 py-2 font-semibold rounded-lg shadow-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-100 ${
                    isCopied
                      ? 'bg-green-600 text-white'
                      : 'bg-brand-secondary text-white hover:bg-blue-600 focus:ring-brand-secondary'
                  } disabled:bg-base-300 disabled:text-gray-400 disabled:cursor-not-allowed`}
                  aria-label="Copy corrected text"
              >
                  {isCopied ? <><CheckIcon /><span>Copied!</span></> : <><ClipboardIcon /><span>Copy</span></>}
              </button>
          </div>
      </div>
    </div>
    </>
  );
};
