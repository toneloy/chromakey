import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Layers, Wand2 } from 'lucide-react';
import { Controls } from './components/Controls';
import { DropArea } from './components/DropArea';
import { RGB } from './types';
import { processImage } from './utils/color';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [targetColor, setTargetColor] = useState<RGB>({ r: 255, g: 255, b: 255 });
  const [tolerance, setTolerance] = useState<number>(20);
  const [smoothing, setSmoothing] = useState<number>(5);
  const [isPicking, setIsPicking] = useState<boolean>(false);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load image from file
  const handleImageSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setOriginalImage(img);
        setProcessedUrl(null);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Main processing loop
  const updateCanvas = useCallback(() => {
    if (!originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Reset canvas dimensions to match image
    canvas.width = originalImage.width;
    canvas.height = originalImage.height;

    // Draw original
    ctx.drawImage(originalImage, 0, 0);

    // Process
    const processedData = processImage(
      ctx,
      canvas.width,
      canvas.height,
      targetColor,
      tolerance,
      smoothing
    );

    ctx.putImageData(processedData, 0, 0);
  }, [originalImage, targetColor, tolerance, smoothing]);

  // Effect to trigger updates
  useEffect(() => {
    if (originalImage) {
      // Use requestAnimationFrame for smoother UI during slider drag
      const animationId = requestAnimationFrame(updateCanvas);
      return () => cancelAnimationFrame(animationId);
    }
  }, [originalImage, targetColor, tolerance, smoothing, updateCanvas]);

  // Handle picking color from canvas
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPicking || !originalImage || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Calculate scale if canvas is resized by CSS
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // We must sample from the ORIGINAL image, not the processed one (which might have transparency)
    // To do this efficiently without redrawing, we can create a temp canvas or just pick from the processed one 
    // IF we assume the user picks a non-transparent pixel. 
    // BUT better UX: Draw the original frame to a temp canvas or keep it in memory.
    // For simplicity: Let's create a temp canvas or use the original Image object.
    
    // Quick trick: Create a temporary canvas 1x1 to draw just that pixel from source
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 1;
    tempCanvas.height = 1;
    const tempCtx = tempCanvas.getContext('2d');
    if (tempCtx) {
      tempCtx.drawImage(originalImage, -x, -y);
      const pixel = tempCtx.getImageData(0, 0, 1, 1).data;
      setTargetColor({ r: pixel[0], g: pixel[1], b: pixel[2] });
      setIsPicking(false); // Turn off picker mode after selection
    }
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'processed-image.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const handleReset = () => {
    setOriginalImage(null);
    setProcessedUrl(null);
    setTolerance(20);
    setSmoothing(5);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Wand2 className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">ChromaKey Pro</h1>
          </div>
          <div className="flex items-center gap-4">
             <a href="#" className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">How it works</a>
             <div className="h-4 w-px bg-slate-200"></div>
             <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-600">
                <span className="sr-only">GitHub</span>
                <Layers className="h-5 w-5" />
             </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)] min-h-[600px]">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-3 h-full flex flex-col gap-6">
            <Controls 
              targetColor={targetColor}
              setTargetColor={setTargetColor}
              tolerance={tolerance}
              setTolerance={setTolerance}
              smoothing={smoothing}
              setSmoothing={setSmoothing}
              isPicking={isPicking}
              setIsPicking={setIsPicking}
              onReset={handleReset}
              onDownload={handleDownload}
              hasImage={!!originalImage}
            />
          </div>

          {/* Right Column: Preview Area */}
          <div className="lg:col-span-9 h-full flex flex-col bg-slate-200/50 rounded-2xl border border-slate-200/60 overflow-hidden relative">
            <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium text-slate-600 shadow-sm border border-slate-200 pointer-events-none">
              {originalImage ? 'Click image to pick color' : 'Preview Area'}
            </div>

            <div 
              ref={containerRef}
              className={`w-full h-full flex items-center justify-center overflow-auto p-8 ${originalImage ? 'bg-checkerboard' : 'bg-white'}`}
            >
              {!originalImage ? (
                <div className="w-full max-w-md aspect-video">
                  <DropArea onImageSelect={handleImageSelect} />
                </div>
              ) : (
                <div className={`relative shadow-2xl rounded-lg overflow-hidden transition-cursor ${isPicking ? 'cursor-crosshair' : 'cursor-default'}`}>
                  <canvas 
                    ref={canvasRef}
                    onClick={handleCanvasClick}
                    className="max-w-full max-h-[70vh] block"
                    style={{ maxHeight: 'calc(100vh - 12rem)' }}
                  />
                  {isPicking && (
                    <div className="absolute top-4 right-4 bg-black/75 text-white text-xs px-3 py-1.5 rounded-full pointer-events-none animate-pulse">
                      Picking mode active
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;