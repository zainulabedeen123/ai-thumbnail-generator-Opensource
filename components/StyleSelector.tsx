import React from 'react';
import { FaceSmileIcon } from './icons';

interface StyleSelectorProps {
  selectedStyle: string | null;
  onStyleChange: (style: string) => void;
  selectedExpression: string;
  onExpressionChange: (expression: string) => void;
}

const styles = ['Cinematic', 'Vintage', 'Neon Punk', 'Minimalist', 'Anime', 'Graffiti'];
const expressions = ['None', 'Happy', 'Surprised', 'Serious', 'Joyful', 'Winking'];

export const StyleSelector: React.FC<StyleSelectorProps> = ({
  selectedStyle,
  onStyleChange,
  selectedExpression,
  onExpressionChange
}) => {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-lg font-medium text-text-primary mb-3">Choose a Style</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {styles.map((style) => (
            <button
              key={style}
              onClick={() => onStyleChange(style)}
              className={`p-3 text-center font-semibold rounded-lg transition-all duration-200 border-2 ${
                selectedStyle === style
                  ? 'bg-brand-primary border-brand-primary text-white'
                  : 'bg-base-300 border-transparent hover:border-brand-secondary'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-lg font-medium text-text-primary mb-3 flex items-center gap-2">
            <FaceSmileIcon className="w-5 h-5" />
            Facial Expression (Optional)
        </h3>
        <div className="relative">
            <select
            value={selectedExpression}
            onChange={(e) => onExpressionChange(e.target.value)}
            className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200 appearance-none"
            aria-label="Select facial expression"
            >
            {expressions.map((exp) => (
                <option key={exp} value={exp}>
                {exp}
                </option>
            ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-text-secondary">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
        </div>
      </div>
    </div>
  );
};