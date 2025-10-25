
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Toolbar, EditorState } from './Toolbar';
import type { ViewMode } from '../App';

const Page: React.FC<{ contentRef: React.RefObject<HTMLDivElement>, onContentChange: () => void, zoom: number, viewMode: ViewMode }> = ({ contentRef, onContentChange, zoom, viewMode }) => {
    return (
        <div className={`flex-grow bg-base-200 overflow-y-auto ${viewMode === 'mobile' ? 'p-0' : 'p-8'}`} style={{ scrollbarGutter: 'stable' }}>
            <div 
                className={`mx-auto bg-white text-black transition-all duration-200 ${viewMode === 'mobile' ? '' : 'shadow-lg'}`}
                style={{ 
                    width: viewMode === 'desktop' ? '8.5in' : '100%', 
                    minHeight: viewMode === 'desktop' ? '11in' : '100%', 
                    padding: viewMode === 'desktop' ? `1cm` : '16px',
                    transform: viewMode === 'desktop' ? `scale(${zoom / 100})` : 'none',
                    transformOrigin: 'top center',
                }}
            >
                <div
                    ref={contentRef}
                    contentEditable={true}
                    onInput={onContentChange}
                    className="w-full h-full outline-none"
                    style={{ lineHeight: '1.5', fontSize: '12pt' }}
                />
            </div>
        </div>
    );
};

const StatusBar: React.FC<{ wordCount: number, charCount: number }> = ({ wordCount, charCount }) => (
    <div className="flex-shrink-0 bg-base-200 px-4 py-1 text-xs text-gray-400 border-t border-base-300 flex justify-end gap-4">
        <span>Words: {wordCount}</span>
        <span>Characters: {charCount}</span>
    </div>
);

const INITIAL_EDITOR_STATE: EditorState = {
    isBold: false,
    isItalic: false,
    isUnderline: false,
    fontName: '',
    fontSize: '3',
    isJustifyLeft: false,
    isJustifyCenter: false,
    isJustifyRight: false,
};

interface DocumentEditorProps {
    viewMode: ViewMode;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({ viewMode }) => {
    const [zoom, setZoom] = useState(100);
    const [wordCount, setWordCount] = useState(0);
    const [charCount, setCharCount] = useState(0);
    const [editorState, setEditorState] = useState<EditorState>(INITIAL_EDITOR_STATE);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        document.execCommand('styleWithCSS', false, 'true');
    }, []);

    const handleCommand = (command: string, value?: string) => {
        document.execCommand(command, false, value);
        contentRef.current?.focus();
        updateToolbarState(); // Immediately update toolbar after a command
    };

    const handleDownloadPdf = () => {
        window.print();
    };

    const handleDownloadDocx = () => {
        if (!contentRef.current) return;

        const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
            <head>
                <meta charset='utf-8'>
                <title>Export HTML to Word Document</title>
                <style>
                    @page { size: 8.5in 11in; margin: 1in; }
                    body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; }
                </style>
            </head>
            <body>`;
        const footer = "</body></html>";
        const sourceHTML = header + contentRef.current.innerHTML + footer;

        const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
        const fileDownload = document.createElement("a");
        document.body.appendChild(fileDownload);
        fileDownload.href = source;
        fileDownload.download = 'document.docx';
        fileDownload.click();
        document.body.removeChild(fileDownload);
    };
    
    const updateCounts = useCallback(() => {
        if (contentRef.current) {
            const text = contentRef.current.innerText || '';
            setCharCount(text.length);
            const words = text.trim().split(/\s+/).filter(Boolean);
            setWordCount(text.trim() === '' ? 0 : words.length);
        }
    }, []);

    const updateToolbarState = useCallback(() => {
        setEditorState({
            isBold: document.queryCommandState('bold'),
            isItalic: document.queryCommandState('italic'),
            isUnderline: document.queryCommandState('underline'),
            fontName: document.queryCommandValue('fontName').replace(/['"]/g, ''),
            fontSize: document.queryCommandValue('fontSize'),
            isJustifyLeft: document.queryCommandState('justifyLeft'),
            isJustifyCenter: document.queryCommandState('justifyCenter'),
            isJustifyRight: document.queryCommandState('justifyRight'),
        });
    }, []);

    useEffect(() => {
        const editor = contentRef.current;
        document.addEventListener('selectionchange', updateToolbarState);
        editor?.addEventListener('keyup', updateToolbarState);
        editor?.addEventListener('click', updateToolbarState);

        return () => {
            document.removeEventListener('selectionchange', updateToolbarState);
            editor?.removeEventListener('keyup', updateToolbarState);
            editor?.removeEventListener('click', updateToolbarState);
        };
    }, [updateToolbarState]);

    useEffect(() => {
        updateCounts(); // Initial count
    }, [updateCounts]);


    return (
        <div className="flex flex-col h-full bg-base-300 rounded-lg overflow-hidden">
            <Toolbar 
                onCommand={handleCommand}
                onDownloadPdf={handleDownloadPdf}
                onDownloadDocx={handleDownloadDocx}
                zoom={zoom}
                setZoom={setZoom}
                editorState={editorState}
                viewMode={viewMode}
            />
            <Page contentRef={contentRef} onContentChange={updateCounts} zoom={zoom} viewMode={viewMode} />
            <StatusBar wordCount={wordCount} charCount={charCount} />
        </div>
    );
};
