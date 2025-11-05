import React from 'react';

interface TextStyleSelectorProps {
  selectedStyle: string;
  onStyleChange: (style: string) => void;
}

const textStyles = ['Bold & Punchy', 'Elegant Script', 'Neon Glow', 'Minimalist', 'Comic Book', 'Graffiti'];

export const TextStyleSelector: React.FC<TextStyleSelectorProps> = ({ selectedStyle, onStyleChange }) => {
  return (
    <div>
      <h3 className="text-lg font-medium text-text-primary mb-3">Choose a Text Style</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {textStyles.map((style) => (
          <button
            key={style}
            onClick={() => onStyleChange(style)}
            className={`p-3 text-center text-sm font-semibold rounded-lg transition-all duration-200 border-2 ${
              selectedStyle === style
                ? 'bg-brand-secondary border-brand-secondary text-white'
                : 'bg-base-300 border-transparent hover:border-brand-secondary'
            }`}
          >
            {style}
          </button>
        ))}
      </div>
    </div>
  );
};