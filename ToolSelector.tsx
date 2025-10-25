
import React from 'react';
import type { View } from '../App';

interface ToolSelectorProps {
    toolMapping: { view: View; label: string; description: string }[];
    setActiveView: (view: View) => void;
}

const ArrowRightIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);

export const ToolSelector: React.FC<ToolSelectorProps> = ({ toolMapping, setActiveView }) => {
    return (
        <div className="h-full bg-base-200 overflow-y-auto">
            <div className="p-4">
                <h2 className="text-2xl font-bold mb-4 text-content">AI Tools</h2>
                <ul className="space-y-3">
                    {toolMapping.map(({ view, label, description }) => (
                        <li key={view}>
                            <button
                                onClick={() => setActiveView(view)}
                                className="w-full flex items-center justify-between p-4 bg-base-300 rounded-lg hover:bg-base-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-secondary text-left"
                            >
                                <div>
                                    <span className="text-lg font-semibold text-content">{label}</span>
                                    <p className="text-sm text-gray-400 mt-1">{description}</p>
                                </div>
                                <ArrowRightIcon />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
