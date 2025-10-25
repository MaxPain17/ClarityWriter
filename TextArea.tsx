import React, { useRef, useEffect } from 'react';

interface TextAreaProps {
  label: string;
  value: string;
  onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  isReadOnly: boolean;
  hasError?: boolean;
}

export const TextArea: React.FC<TextAreaProps> = ({ label, value, onChange, placeholder, isReadOnly, hasError = false }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // Reset height to recalculate
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`; // Set to scroll height
    }
  }, [value]);
  
  const baseClasses = "w-full bg-base-200 border rounded-lg p-4 text-content text-lg leading-relaxed focus:outline-none resize-none overflow-hidden";
  const readOnlyClasses = "cursor-default";
  const errorClasses = "border-red-500 text-red-400";
  const focusClasses = "focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary";
  const borderClasses = `border-base-300`;

  const combinedClasses = `
    ${baseClasses}
    ${isReadOnly ? readOnlyClasses : focusClasses}
    ${hasError ? errorClasses : borderClasses}
  `;

  return (
    <div className="flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-semibold text-gray-400">{label}</label>
      </div>
      <textarea
        ref={textareaRef}
        rows={4}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={isReadOnly}
        className={combinedClasses}
      />
    </div>
  );
};