import React, { useState, useCallback, useEffect } from 'react';
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from "@clerk/clerk-react";
import { ImageUploader } from './components/ImageUploader';
import { GeneratedImageView } from './components/GeneratedImageView';
import { Button } from './components/Button';
import { generateThumbnail, editThumbnail } from './services/geminiService';
import { ensureTableExists, saveThumbnailMetadata, insertUser } from './services/databaseService';
import { UploadCloudIcon, TextQuoteIcon, WandSparklesIcon, PersonStandingIcon, MountainIcon } from './components/icons';
import { StyleSelector } from './components/StyleSelector';
import { TextStyleSelector } from './components/TextStyleSelector';


interface ImageFile {
  file: File;
  base64: string;
}

const App: React.FC = () => {
  const { user, isSignedIn } = useUser();
  const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
  const [overlayText, setOverlayText] = useState<string>('');
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [selectedExpression, setSelectedExpression] = useState<string>('None');
  const [characterAction, setCharacterAction] = useState<string>('');
  const [backgroundDescription, setBackgroundDescription] = useState<string>('');
  const [textStyle, setTextStyle] = useState<string>('Bold & Punchy');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [dbInitialized, setDbInitialized] = useState<boolean>(false);

  useEffect(() => {
    const initializeDb = async () => {
      try {
        await ensureTableExists();
        setDbInitialized(true);
      } catch (e) {
        console.error("Failed to initialize database:", e);
        setError("Failed to connect to the database. Check MCP server configuration.");
      }
    };
    initializeDb();
  }, []);

  // Effect to insert user into the database upon sign-in and DB initialization
  useEffect(() => {
    if (dbInitialized && isSignedIn && user && user.id && user.primaryEmailAddress) {
      const userEmail = user.primaryEmailAddress.emailAddress;
      if (userEmail) {
        insertUser({ id: user.id, email: userEmail })
          .catch(e => console.error("Failed to insert user:", e));
      }
    }
  }, [dbInitialized, isSignedIn, user]);

  const handleImageSelect = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage({
        file,
        base64: reader.result as string,
      });
      setGeneratedImage(null);
      setIsEditing(false);
    };
    reader.onerror = () => {
        setError("Failed to read the image file.");
    };
    reader.readAsDataURL(file);
  }, []);
  
  const handleGenerateClick = async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }
    if (!selectedStyle) {
      setError('Please select a style for the thumbnail.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setIsEditing(false);

    if (!dbInitialized) {
      setError('Database is not initialized yet. Please wait.');
      setIsLoading(false);
      return;
    }

    try {
      const { base64, file } = originalImage;
      const base64Data = base64.split(',')[1];
      
      const { imageData, metadata } = await generateThumbnail(
        base64Data,
        file.type,
        selectedStyle,
        selectedExpression,
        overlayText,
        textStyle,
        characterAction,
        backgroundDescription,
      );
      
      // Save metadata to Neon database
      const thumbnailId = await saveThumbnailMetadata(metadata);
      console.log(`Thumbnail metadata saved with ID: ${thumbnailId}`);

      setGeneratedImage(`data:${file.type};base64,${imageData}`);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during generation.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmEdit = async (maskBase64: string, editPrompt: string) => {
    if (!generatedImage) {
      setError("No generated image to edit.");
      return;
    }
    if (!editPrompt.trim()) {
      setError("Please provide an edit description.");
      return;
    }
    
    setIsLoading(true);
    setError(null);

    try {
      const originalMimeType = generatedImage.split(';')[0].split(':')[1];
      const originalBase64Data = generatedImage.split(',')[1];
      const maskBase64Data = maskBase64.split(',')[1];
      
      const result = await editThumbnail(originalBase64Data, originalMimeType, maskBase64Data, editPrompt);
      setGeneratedImage(`data:${originalMimeType};base64,${result}`);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during editing.');
    } finally {
      setIsLoading(false);
    }
  };

  const isGenerateDisabled = isLoading || !originalImage || !selectedStyle || !dbInitialized;

  return (
    <div className="bg-base-100 min-h-screen text-text-primary font-sans antialiased">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex justify-end mb-4">
            <SignedOut>
              <SignInButton mode="modal" />
              <SignUpButton mode="modal" />
            </SignedOut>
            <SignedIn>
              <UserButton afterSignOutUrl="/" />
            </SignedIn>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary mb-2">
            AI Thumbnail Generator
          </h1>
          <p className="text-lg text-text-secondary">
            Create stunning thumbnails in seconds with the power of Gemini.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-base-200 p-6 rounded-2xl shadow-lg flex flex-col gap-6">
            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-3">
                <UploadCloudIcon className="w-7 h-7 text-brand-primary" />
                1. Upload Your Image
              </h2>
              <ImageUploader onImageSelect={handleImageSelect} previewUrl={originalImage?.base64 ?? null} />
            </section>
            
            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-3">
                <WandSparklesIcon className="w-7 h-7 text-brand-primary" />
                2. Customize Style
              </h2>
              <StyleSelector
                selectedStyle={selectedStyle}
                onStyleChange={setSelectedStyle}
                selectedExpression={selectedExpression}
                onExpressionChange={setSelectedExpression}
              />
            </section>
            
            <section className="flex flex-col gap-4">
               <h2 className="text-2xl font-semibold flex items-center gap-3">
                <PersonStandingIcon className="w-7 h-7 text-brand-primary" />
                3. Describe the Details
              </h2>
               <div>
                  <label htmlFor="character-action" className="block text-lg font-medium text-text-primary mb-2">Character Action</label>
                  <input
                    id="character-action"
                    type="text"
                    value={characterAction}
                    onChange={(e) => setCharacterAction(e.target.value)}
                    placeholder="e.g., 'holding a glowing orb', 'pointing at the screen'"
                    className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200"
                  />
               </div>
               <div>
                  <label htmlFor="background-desc" className="block text-lg font-medium text-text-primary mb-2">Background Description</label>
                   <input
                    id="background-desc"
                    type="text"
                    value={backgroundDescription}
                    onChange={(e) => setBackgroundDescription(e.target.value)}
                    placeholder="e.g., 'a futuristic cityscape at night', 'a magical forest'"
                    className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200"
                  />
               </div>
            </section>
            
            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-3">
                <TextQuoteIcon className="w-7 h-7 text-brand-primary" />
                4. Add Text & Style
              </h2>
              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  value={overlayText}
                  onChange={(e) => setOverlayText(e.target.value)}
                  placeholder="e.g., 'My Epic Adventure!'"
                  className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200"
                  aria-label="Text to display on thumbnail"
                />
                <TextStyleSelector selectedStyle={textStyle} onStyleChange={setTextStyle} />
              </div>
            </section>

            <Button onClick={handleGenerateClick} disabled={isGenerateDisabled} isLoading={isLoading}>
              Generate Thumbnail
            </Button>
          </div>
          
          <div className="bg-base-200 p-6 rounded-2xl shadow-lg">
             <GeneratedImageView
                originalImage={originalImage?.base64 ?? null}
                generatedImage={generatedImage}
                isLoading={isLoading}
                error={error}
                isEditing={isEditing}
                onStartEdit={() => setIsEditing(true)}
                onCancelEdit={() => setIsEditing(false)}
                onConfirmEdit={handleConfirmEdit}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;