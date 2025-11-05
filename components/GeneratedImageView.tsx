import React from 'react';
import { LoaderIcon, AlertTriangleIcon, ImageIcon, WandSparklesIcon } from './icons';
import { ImageEditor } from './ImageEditor';

interface GeneratedImageViewProps {
  originalImage: string | null;
  generatedImage: string | null;
  isLoading: boolean;
  error: string | null;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onConfirmEdit: (maskBase64: string, prompt: string) => Promise<void>;
}

const LoadingState: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <LoaderIcon className="w-16 h-16 text-brand-primary animate-spin mb-4" />
        <h3 className="text-xl font-semibold text-text-primary">Working on it...</h3>
        <p className="text-text-secondary mt-2">The AI is thinking. This may take a moment!</p>
    </div>
);

const ErrorState: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex flex-col items-center justify-center h-full text-center bg-red-900/20 border border-red-500 rounded-lg p-4">
        <AlertTriangleIcon className="w-12 h-12 text-red-400 mb-4" />
        <h3 className="text-xl font-semibold text-red-300">Request Failed</h3>
        <p className="text-red-400 mt-2">{message}</p>
    </div>
);

const InitialState: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <ImageIcon className="w-20 h-20 text-base-300 mb-4" />
        <h3 className="text-xl font-semibold text-text-primary">Your generated thumbnail will appear here</h3>
        <p className="text-text-secondary mt-2">Fill out the form to get started.</p>
    </div>
);

export const GeneratedImageView: React.FC<GeneratedImageViewProps> = ({ 
    generatedImage, 
    isLoading, 
    error,
    isEditing,
    onStartEdit,
    onCancelEdit,
    onConfirmEdit
}) => {
    const renderContent = () => {
        if (isLoading) return <LoadingState />;
        if (error) return <ErrorState message={error} />;

        if (isEditing && generatedImage) {
            return (
                <ImageEditor 
                    imageSrc={generatedImage}
                    onConfirm={onConfirmEdit}
                    onCancel={onCancelEdit}
                />
            );
        }

        if (generatedImage) {
            return (
                <div className="flex flex-col gap-4 h-full w-full">
                    <div className="flex justify-between items-center mb-2">
                        <h2 className="text-2xl font-semibold">Result</h2>
                        <button 
                            onClick={onStartEdit}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-primary rounded-lg hover:bg-brand-primary/90 transition-colors"
                        >
                            <WandSparklesIcon className="w-4 h-4" />
                            Edit
                        </button>
                    </div>
                    <div className="relative aspect-video rounded-lg overflow-hidden shadow-2xl bg-base-100">
                        <img src={generatedImage} alt="Generated Thumbnail" className="w-full h-full object-contain" />
                    </div>
                </div>
            );
        }
        return <InitialState />;
    };
    
    return (
        <div className="w-full h-full flex items-center justify-center">
            {renderContent()}
        </div>
    );
};
