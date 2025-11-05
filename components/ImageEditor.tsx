import React, { useState, useRef, useEffect } from 'react';
import { Button } from './Button';
import { UndoIcon } from './icons';

interface ImageEditorProps {
  imageSrc: string;
  onConfirm: (maskBase64: string, prompt: string) => void;
  onCancel: () => void;
}

export const ImageEditor: React.FC<ImageEditorProps> = ({ imageSrc, onConfirm, onCancel }) => {
  const [prompt, setPrompt] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [paths, setPaths] = useState<Array<Array<{ x: number; y: number }>>>([]);
  const [brushSize, setBrushSize] = useState(40);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [imageBounds, setImageBounds] = useState({ top: 0, left: 0, width: 0, height: 0 });

  useEffect(() => {
    const updateBounds = () => {
        if (imageRef.current && containerRef.current) {
            const imageRect = imageRef.current.getBoundingClientRect();
            const containerRect = containerRef.current.getBoundingClientRect();
            setImageBounds({
                top: imageRect.top - containerRect.top,
                left: imageRect.left - containerRect.left,
                width: imageRect.width,
                height: imageRect.height,
            });
        }
    };

    const img = imageRef.current;
    if (img) {
        img.onload = updateBounds;
        if (img.complete) {
            updateBounds();
        }
    }
    
    window.addEventListener('resize', updateBounds);

    return () => {
        if (img) {
            img.removeEventListener('load', updateBounds);
        }
        window.removeEventListener('resize', updateBounds);
    };
  }, [imageSrc]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return null;

    return { x, y };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const coords = getCoords(e);
    if (!coords) return;
    
    setIsDrawing(true);
    setPaths(prevPaths => [...prevPaths, [coords]]);
  }

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoords(e);
    if (!coords) return;
    
    setPaths(prevPaths => {
      const newPaths = [...prevPaths];
      const lastPath = newPaths[newPaths.length - 1];
      lastPath.push(coords);
      return newPaths;
    });
  };
  
  const stopDrawing = () => {
    setIsDrawing(false);
  };
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || imageBounds.width === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = imageBounds.width;
    canvas.height = imageBounds.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    paths.forEach(path => {
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';

      if (path.length < 2) {
        ctx.beginPath();
        ctx.arc(path[0].x, path[0].y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i].x, path[i].y);
        }
        ctx.stroke();
      }
    });
  }, [paths, imageBounds, brushSize]);

  const handleConfirmClick = () => {
    if (paths.length === 0 || !prompt.trim() || !imageRef.current) {
      return;
    }
    
    const img = imageRef.current;
    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = img.naturalWidth;
    offscreenCanvas.height = img.naturalHeight;
    const ctx = offscreenCanvas.getContext('2d');
    if (!ctx) return;

    const scaleX = img.naturalWidth / imageBounds.width;
    const scaleY = img.naturalHeight / imageBounds.height;
    
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, offscreenCanvas.width, offscreenCanvas.height);
    
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    paths.forEach(path => {
        const scaledBrushSize = brushSize * scaleX;
        ctx.lineWidth = scaledBrushSize;
        ctx.strokeStyle = 'white';
        ctx.fillStyle = 'white';
        
        const scaledPath = path.map(p => ({ x: p.x * scaleX, y: p.y * scaleY }));

        if (scaledPath.length < 2) {
            ctx.beginPath();
            ctx.arc(scaledPath[0].x, scaledPath[0].y, scaledBrushSize / 2, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.moveTo(scaledPath[0].x, scaledPath[0].y);
            for (let i = 1; i < scaledPath.length; i++) {
                ctx.lineTo(scaledPath[i].x, scaledPath[i].y);
            }
            ctx.stroke();
        }
    });

    const maskBase64 = offscreenCanvas.toDataURL('image/png');
    onConfirm(maskBase64, prompt);
  };

  const handleClear = () => {
    setPaths([]);
  };

  return (
    <div className="flex flex-col gap-4 h-full w-full">
        <h2 className="text-2xl font-semibold text-center">Edit Thumbnail</h2>
        <div 
            ref={containerRef}
            className="relative aspect-video w-full cursor-crosshair bg-base-100 rounded-lg overflow-hidden touch-none"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
        >
            <img 
                ref={imageRef}
                src={imageSrc} 
                alt="Editing Thumbnail" 
                className="w-full h-full object-contain pointer-events-none"
                draggable={false}
            />
            <canvas 
                ref={canvasRef} 
                className="absolute pointer-events-none" 
                style={{
                    top: `${imageBounds.top}px`,
                    left: `${imageBounds.left}px`,
                    width: `${imageBounds.width}px`,
                    height: `${imageBounds.height}px`,
                }}
            />
        </div>
        <div className="flex items-center gap-4">
            <div className="flex-grow flex items-center gap-2">
                <label htmlFor="brush-size" className="text-sm font-medium whitespace-nowrap">Brush Size</label>
                <input 
                    id="brush-size"
                    type="range"
                    min="5"
                    max="80"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-full h-2 bg-base-300 rounded-lg appearance-none cursor-pointer"
                    aria-label="Brush size slider"
                />
            </div>
            <button 
                onClick={handleClear} 
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-base-300 hover:bg-base-300/80 rounded-lg transition-colors"
                aria-label="Clear selection"
            >
                <UndoIcon className="w-4 h-4" />
                Clear
            </button>
        </div>
        <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., 'make the sky a vibrant purple', 'add a pirate hat on the person'"
            className="w-full h-24 p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200 resize-none"
            aria-label="Edit description"
        />
        <div className="flex gap-4">
            <button onClick={onCancel} className="w-full text-lg font-semibold bg-base-300 hover:bg-base-300/80 rounded-lg px-6 py-3 transition-colors">
                Cancel
            </button>
            <Button onClick={handleConfirmClick} disabled={paths.length === 0 || !prompt.trim()}>
                Confirm Edit
            </Button>
        </div>
    </div>
  );
};
