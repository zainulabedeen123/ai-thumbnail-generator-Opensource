
import React, { useRef, useCallback } from 'react';
import { UploadCloudIcon, XIcon } from './icons';

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  previewUrl: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, previewUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      onImageSelect(new File([], '')); // A way to signal removal
      if(fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  }

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {previewUrl ? (
        <div className="relative group aspect-video rounded-lg overflow-hidden">
            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                    onClick={handleRemoveImage}
                    className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
                    aria-label="Remove image"
                >
                    <XIcon className="w-6 h-6"/>
                </button>
            </div>
        </div>
      ) : (
        <div
          onClick={handleUploadClick}
          className="aspect-video w-full border-2 border-dashed border-base-300 rounded-lg flex flex-col items-center justify-center text-center cursor-pointer hover:border-brand-primary hover:bg-base-100/50 transition-colors"
        >
          <UploadCloudIcon className="w-12 h-12 text-text-secondary mb-2" />
          <p className="font-semibold text-text-primary">Click to upload</p>
          <p className="text-sm text-text-secondary">PNG, JPG, or WEBP</p>
        </div>
      )}
    </div>
  );
};
