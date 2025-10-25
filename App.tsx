
import React, { useState } from 'react';
import { Header } from './components/Header';
import { GrammarCorrector } from './components/GrammarCorrector';
import { Translator } from './components/Translator';
import { WordDefiner } from './components/WordDefiner';
import { Summarizer } from './components/Summarizer';
import { ContentTranslator } from './components/ContentTranslator';
import { VerseExplorer } from './components/VerseExplorer';
import { DocumentEditor } from './components/DocumentEditor';
import { BottomNavBar } from './components/BottomNavBar';
import { ToolSelector } from './components/ToolSelector';
import { GrammarIcon, ContentTranslateIcon, VerseExplorerIcon, AutoTranslateIcon, WordDefinerIcon, SummarizerIcon } from './components/Icons';

export type View = 'editor' | 'tools-list' | 'corrector' | 'translator' | 'definer' | 'summarizer' | 'content-translator' | 'verse-explorer';
export type ViewMode = 'desktop' | 'mobile';

export const toolMapping: { view: View; label: string; icon: React.FC<{className?: string}>; description: string }[] = [
    { view: 'corrector', label: 'Grammar Corrector', icon: GrammarIcon, description: "Fix spelling, grammar, and punctuation with tone control." },
    { view: 'content-translator', label: 'Content Translator', icon: ContentTranslateIcon, description: "Rewrite text between English, Tagalog, and Taglish styles." },
    { view: 'verse-explorer', label: 'Verse Explorer', icon: VerseExplorerIcon, description: "Find contextually relevant Bible verses for any topic." },
    { view: 'translator', label: 'Auto Translator', icon: AutoTranslateIcon, description: "Get multiple translation options between English and Tagalog." },
    { view: 'definer', label: 'Word Definer', icon: WordDefinerIcon, description: "Look up definitions, synonyms, antonyms, and examples." },
    { view: 'summarizer', label: 'Text Summarizer', icon: SummarizerIcon, description: "Distill long articles and texts into key points." },
];

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('editor');
  const [viewMode, setViewMode] = useState<ViewMode>('desktop');

  const renderActiveView = () => {
    switch (activeView) {
      case 'editor':
        return <DocumentEditor viewMode={viewMode} />;
      case 'tools-list':
        return <ToolSelector toolMapping={toolMapping} setActiveView={setActiveView} />;
      case 'corrector':
        return <GrammarCorrector viewMode={viewMode} />;
      case 'content-translator':
        return <ContentTranslator viewMode={viewMode} />;
      case 'verse-explorer':
        return <VerseExplorer />;
      case 'translator':
        return <Translator viewMode={viewMode} />;
      case 'definer':
        return <WordDefiner />;
      case 'summarizer':
        return <Summarizer viewMode={viewMode} />;
      default:
        return <DocumentEditor viewMode={viewMode} />;
    }
  };

  const isToolSelected = activeView !== 'editor' && activeView !== 'tools-list';
  
  const getToolLabel = (view: View) => {
    return toolMapping.find(t => t.view === view)?.label || 'Tool';
  };

  return (
    <div className={`font-sans bg-base-100 transition-all duration-300 ${viewMode === 'mobile' ? 'p-0 sm:p-4' : ''}`}>
      <div className={`flex flex-col h-screen bg-base-200 ${viewMode === 'mobile' ? 'max-w-md mx-auto shadow-2xl rounded-lg border-4 border-gray-700 overflow-hidden relative' : ''}`}>
        <Header activeView={activeView} setActiveView={setActiveView} viewMode={viewMode} setViewMode={setViewMode} toolMapping={toolMapping} />
        <main className={`flex-grow container mx-auto flex flex-col min-h-0 ${viewMode === 'mobile' ? '' : 'p-4'}`}>
          {activeView === 'editor' ? (
              renderActiveView()
          ) : (
            <div className={`flex-grow flex flex-col ${viewMode === 'mobile' ? '' : 'bg-base-200 rounded-lg'}`}>
              {viewMode === 'mobile' && isToolSelected && (
                <div className="flex-shrink-0 border-b border-base-300 bg-base-200 flex items-center p-2">
                   <button onClick={() => setActiveView('tools-list')} className="p-2 rounded-full hover:bg-base-100">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                   </button>
                   <h2 className="text-lg font-bold ml-2">{getToolLabel(activeView)}</h2>
                </div>
              )}
              <div className={`flex-grow min-h-0 ${isToolSelected ? 'p-4 md:p-6' : ''}`}>
                  {renderActiveView()}
              </div>
            </div>
          )}
        </main>
        {viewMode === 'mobile' && <BottomNavBar activeView={activeView} setActiveView={setActiveView} />}
      </div>
    </div>
  );
};

export default App;
