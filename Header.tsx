
import React from 'react';
import type { View, ViewMode } from '../App';
import { EditorIcon } from './Icons';

const DesktopComputerIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

const DevicePhoneMobileIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75A2.25 2.25 0 0015.75 1.5h-2.25m-3.75 0V3h3.75V1.5m-3.75 0h3.75m-3.75 0H9m7.5 0h-3.75M11.25 4.5h1.5m-1.5 12h1.5m-1.5 0h1.5m0 0h1.5m-1.5 0h1.5M12 21a.75.75 0 110-1.5.75.75 0 010 1.5z" />
    </svg>
);

interface HeaderProps {
    activeView: View;
    setActiveView: (view: View) => void;
    viewMode: ViewMode;
    setViewMode: (mode: ViewMode) => void;
    toolMapping: { view: View; label: string; icon: React.FC<{className?: string}> }[];
}

export const Header: React.FC<HeaderProps> = ({ activeView, setActiveView, viewMode, setViewMode, toolMapping }) => {
  return (
    <header className="bg-base-200 shadow-md flex-shrink-0 z-10">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div 
            className="flex items-center gap-4 cursor-pointer flex-shrink-0"
            onClick={() => setActiveView('editor')}
        >
            <EditorIcon className="h-8 w-8 text-brand-secondary" />
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-500 text-transparent bg-clip-text">
              Clarity Writer AI
            </h1>
        </div>
        <div className="flex items-center gap-4 min-w-0">
            {viewMode === 'desktop' && (
                <nav className="flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] pr-2">
                    <button
                        onClick={() => setActiveView('editor')}
                        className={`flex items-center gap-2 px-3 py-2 text-md font-semibold rounded-md transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-200 focus:ring-brand-secondary ${
                            activeView === 'editor' ? 'bg-brand-primary text-white' : 'bg-base-300 text-gray-300 hover:bg-base-100 group'
                        }`}
                    >
                        <EditorIcon className="h-5 w-5 flex-shrink-0" />
                        <span className={`whitespace-nowrap overflow-hidden transition-all duration-200 ease-out ${
                            activeView === 'editor' ? 'max-w-xs pr-1' : 'max-w-0 group-hover:max-w-xs group-hover:pr-1'
                        }`}>
                            Editor
                        </span>
                    </button>
                    <div className="w-px h-6 bg-base-300 flex-shrink-0" />
                    {toolMapping.map(({ view, label, icon: Icon }) => (
                         <button
                            key={view}
                            onClick={() => setActiveView(view)}
                            className={`flex items-center gap-2 px-3 py-2 text-md font-semibold rounded-md transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-200 focus:ring-brand-secondary ${
                                activeView === view ? 'bg-brand-primary text-white' : 'bg-base-300 text-gray-300 hover:bg-base-100 group'
                            }`}
                        >
                            <Icon className="h-5 w-5 flex-shrink-0" />
                            <span className={`whitespace-nowrap overflow-hidden transition-all duration-200 ease-out ${
                                activeView === view ? 'max-w-xs pr-1' : 'max-w-0 group-hover:max-w-xs group-hover:pr-1'
                            }`}>
                                {label}
                            </span>
                        </button>
                    ))}
                </nav>
            )}
            <button
                onClick={() => setViewMode(viewMode === 'desktop' ? 'mobile' : 'desktop')}
                className="p-2 rounded-full bg-base-300 text-content hover:bg-brand-secondary hover:text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-200 focus:ring-brand-secondary"
                title={`Switch to ${viewMode === 'desktop' ? 'Mobile' : 'Desktop'} View`}
            >
                {viewMode === 'desktop' ? <DevicePhoneMobileIcon /> : <DesktopComputerIcon />}
            </button>
        </div>
      </div>
    </header>
  );
};
