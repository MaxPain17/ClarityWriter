
import React from 'react';
import type { View } from '../App';

const EditorIcon: React.FC<{isActive: boolean}> = ({ isActive }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={ "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.586a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"} />
    </svg>
);

const ToolsIcon: React.FC<{isActive: boolean}> = ({ isActive }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.096 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);


interface BottomNavBarProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeView, setActiveView }) => {
    const isToolsActive = activeView !== 'editor';

    return (
        <div className="flex-shrink-0 bg-base-200 border-t border-base-300">
            <nav className="flex justify-around items-center h-16">
                <button
                    onClick={() => setActiveView('editor')}
                    className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ${!isToolsActive ? 'text-brand-secondary' : 'text-gray-400 hover:text-content'}`}
                >
                    <EditorIcon isActive={!isToolsActive} />
                    <span className="text-xs font-medium">Editor</span>
                </button>
                <button
                    onClick={() => setActiveView('tools-list')}
                    className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ${isToolsActive ? 'text-brand-secondary' : 'text-gray-400 hover:text-content'}`}
                >
                    <ToolsIcon isActive={isToolsActive} />
                    <span className="text-xs font-medium">Tools</span>
                </button>
            </nav>
        </div>
    );
};
