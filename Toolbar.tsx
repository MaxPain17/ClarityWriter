import React, { useState, useRef, useEffect } from 'react';
import type { ViewMode } from '../App';

export interface EditorState {
    isBold: boolean;
    isItalic: boolean;
    isUnderline: boolean;
    fontName: string;
    fontSize: string;
    isJustifyLeft: boolean;
    isJustifyCenter: boolean;
    isJustifyRight: boolean;
}

interface ToolbarProps {
    onCommand: (command: string, value?: string) => void;
    onDownloadPdf: () => void;
    onDownloadDocx: () => void;
    zoom: number;
    setZoom: (zoom: number) => void;
    editorState: EditorState;
    viewMode: ViewMode;
}

const FONT_FACES = ['Arial', 'Helvetica', 'Verdana', 'Tahoma', 'Times New Roman', 'Georgia', 'Garamond', 'Courier New', 'Comic Sans MS'];
const FONT_SIZES = [
    { label: '8 pt', value: '1' },
    { label: '10 pt', value: '2' },
    { label: '12 pt', value: '3' },
    { label: '14 pt', value: '4' },
    { label: '18 pt', value: '5' },
    { label: '24 pt', value: '6' },
    { label: '36 pt', value: '7' },
];

const ToolbarButton: React.FC<{ onClick: () => void, children: React.ReactNode, title: string, isActive?: boolean }> = ({ onClick, children, title, isActive }) => (
    <button
        onClick={onClick}
        onMouseDown={e => e.preventDefault()}
        className={`p-2 rounded transition-colors whitespace-nowrap ${isActive ? 'bg-brand-secondary text-white' : 'hover:bg-base-100/50'}`}
        title={title}
    >
        {children}
    </button>
);

const ToolbarSelect: React.FC<{ value: any, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void, children: React.ReactNode, title: string, className?: string }> = ({ value, onChange, children, title, className = 'w-32' }) => (
    <select
        value={value}
        onChange={onChange}
        className={`bg-base-300 border border-base-100 rounded p-1 text-sm focus:outline-none focus:ring-1 focus:ring-brand-secondary ${className}`}
        title={title}
    >
        {children}
    </select>
);

const ToolbarColorInput: React.FC<{ onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, title: string, children: React.ReactNode }> = ({ onChange, title, children }) => (
    <div className="relative p-2 rounded hover:bg-base-100/50 transition-colors" title={title}>
        {children}
        <input
            type="color"
            onChange={onChange}
            onMouseDown={e => e.preventDefault()}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
    </div>
);

export const Toolbar: React.FC<ToolbarProps> = ({ onCommand, onDownloadPdf, onDownloadDocx, zoom, setZoom, editorState, viewMode }) => {
    const [isDownloadDropdownOpen, setIsDownloadDropdownOpen] = useState(false);
    const downloadDropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (downloadDropdownRef.current && !downloadDropdownRef.current.contains(event.target as Node)) {
                setIsDownloadDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    
    return (
        <div className="flex-shrink-0 bg-base-200 p-2 border-b border-base-300 flex flex-wrap items-center justify-between gap-2 text-content">
            <div className="flex flex-wrap items-center gap-2">
                {/* Undo/Redo */}
                <ToolbarButton onClick={() => onCommand('undo')} title="Undo"><UndoIcon /></ToolbarButton>
                <ToolbarButton onClick={() => onCommand('redo')} title="Redo"><RedoIcon /></ToolbarButton>
                <div className="w-px h-6 bg-base-300" />

                {/* Font Face & Size */}
                <ToolbarSelect 
                    onChange={(e) => onCommand('fontName', e.target.value)} 
                    title="Font" 
                    value={editorState.fontName || ''}
                >
                    <option value="">Font</option>
                    {FONT_FACES.map(font => <option key={font} value={font}>{font}</option>)}
                </ToolbarSelect>
                <ToolbarSelect 
                    onChange={(e) => onCommand('fontSize', e.target.value)}
                    title="Font Size" 
                    value={editorState.fontSize || '3'} 
                    className="w-24"
                >
                    {FONT_SIZES.map(size => <option key={size.value} value={size.value}>{size.label}</option>)}
                </ToolbarSelect>
                <div className="w-px h-6 bg-base-300" />
                
                {/* Style */}
                <ToolbarButton onClick={() => onCommand('bold')} title="Bold" isActive={editorState.isBold}><BoldIcon /></ToolbarButton>
                <ToolbarButton onClick={() => onCommand('italic')} title="Italic" isActive={editorState.isItalic}><ItalicIcon /></ToolbarButton>
                <ToolbarButton onClick={() => onCommand('underline')} title="Underline" isActive={editorState.isUnderline}><UnderlineIcon /></ToolbarButton>
                <div className="w-px h-6 bg-base-300" />

                {/* Color */}
                <ToolbarColorInput onChange={(e) => onCommand('foreColor', e.target.value)} title="Text Color"><TextColorIcon /></ToolbarColorInput>
                <ToolbarColorInput onChange={(e) => onCommand('hiliteColor', e.target.value)} title="Highlight Color"><HighlightIcon /></ToolbarColorInput>
                <div className="w-px h-6 bg-base-300" />

                {/* Alignment */}
                <ToolbarButton onClick={() => onCommand('justifyLeft')} title="Align Left" isActive={editorState.isJustifyLeft}><AlignLeftIcon /></ToolbarButton>
                <ToolbarButton onClick={() => onCommand('justifyCenter')} title="Align Center" isActive={editorState.isJustifyCenter}><AlignCenterIcon /></ToolbarButton>
                <ToolbarButton onClick={() => onCommand('justifyRight')} title="Align Right" isActive={editorState.isJustifyRight}><AlignRightIcon /></ToolbarButton>
                <div className="w-px h-6 bg-base-300" />

                {/* Lists */}
                <ToolbarButton onClick={() => onCommand('insertUnorderedList')} title="Bulleted List"><ListIcon /></ToolbarButton>
                <ToolbarButton onClick={() => onCommand('insertOrderedList')} title="Numbered List"><NumberListIcon /></ToolbarButton>
            </div>
            
            <div className="flex items-center gap-2">
                {/* Document Controls */}
                {viewMode === 'desktop' && (
                    <>
                        <div className="w-px h-6 bg-base-300" />
                        <div className="flex items-center gap-2" title="Zoom">
                            <ToolbarButton onClick={() => setZoom(Math.max(50, zoom - 10))} title="Zoom Out"><ZoomOutIcon /></ToolbarButton>
                            <span className="text-sm w-12 text-center">{zoom}%</span>
                            <ToolbarButton onClick={() => setZoom(Math.min(200, zoom + 10))} title="Zoom In"><ZoomInIcon /></ToolbarButton>
                        </div>
                    </>
                )}

                {/* Actions */}
                <div className="relative" ref={downloadDropdownRef}>
                    <button
                        onClick={() => setIsDownloadDropdownOpen(!isDownloadDropdownOpen)}
                        onMouseDown={e => e.preventDefault()}
                        className="p-2 rounded bg-brand-secondary text-white hover:bg-blue-600 transition-colors flex items-center gap-2"
                        title="Download document"
                    >
                        <DownloadIcon />
                        {viewMode === 'desktop' && <span>Download</span>}
                        <ChevronDownIcon />
                    </button>
                    {isDownloadDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-base-300 rounded-lg shadow-xl z-50 overflow-hidden">
                            <ul>
                                <li>
                                    <a
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            onDownloadPdf();
                                            setIsDownloadDropdownOpen(false);
                                        }}
                                        className="block px-4 py-3 text-md text-content hover:bg-base-100 transition-colors duration-200"
                                    >
                                        Download as PDF
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            onDownloadDocx();
                                            setIsDownloadDropdownOpen(false);
                                        }}
                                        className="block px-4 py-3 text-md text-content hover:bg-base-100 transition-colors duration-200"
                                    >
                                        Download as DOCX
                                    </a>
                                </li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// SVG Icon Components
const UndoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>;
const RedoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;
const BoldIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 4a1 1 0 011-1h2.5a3.5 3.5 0 013.5 3.5v.025A3.5 3.5 0 0112.5 10H10v2h2.5a3.5 3.5 0 013.5 3.5v.025A3.5 3.5 0 0112.5 19H10a1 1 0 01-1-1V4zm1 2v2h1.5a1.5 1.5 0 001.5-1.5v-.025A1.5 1.5 0 0011.5 6H10zm0 6h2.5a1.5 1.5 0 001.5-1.5v-.025A1.5 1.5 0 0012.5 12H10v2z" clipRule="evenodd" /></svg>;
const ItalicIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M11 5v1.333h-1.2l-2 6.667H9V14H6v-.667h1.2l2-6.667H8V5h3z"/></svg>;
const UnderlineIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M8 4v6a2 2 0 1 0 4 0V4h2v6a4 4 0 1 1-8 0V4h2zM4 16h12v2H4v-2z" /></svg>;
const TextColorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M4 2a1 1 0 00-1 1v2.101a1 1 0 00.428.825l4.148 2.963a1 1 0 01.428.826V16a1 1 0 001 1h2a1 1 0 001-1v-6.285a1 1 0 01.428-.826l4.148-2.963A1 1 0 0017 5.101V3a1 1 0 00-1-1H4z" /><path d="M3 18a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" /></svg>;
const HighlightIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>;
const AlignLeftIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 9a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 13a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>;
const AlignCenterIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 9a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM5 13a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" /></svg>;
const AlignRightIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 9a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM11 13a1 1 0 011-1h4a1 1 0 110 2h-4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>;
const ListIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>;
const NumberListIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M1 5h2V3H1v2zm2 6H1v-2h2v2zm-2 4h2v-2H1v2zM6 5H4v2h2V5zm12 0H8v2h10V5zm0 4H8v2h10V9zm0 4H8v2h10v-2z" transform="translate(-1, -1.5) scale(1.1)" /></svg>;
const ZoomOutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /><path fillRule="evenodd" d="M5 8a1 1 0 011-1h4a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" /></svg>;
const ZoomInIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /><path fillRule="evenodd" d="M8 5a1 1 0 011 1v1h1a1 1 0 110 2H9v1a1 1 0 11-2 0V9H6a1 1 0 110-2h1V6a1 1 0 011-1z" clipRule="evenodd" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.293a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;
const ChevronDownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;