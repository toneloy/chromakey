import React from 'react';
import { Pipette, RotateCcw, Download, Droplets } from 'lucide-react';
import { Button } from './Button';
import { rgbToHex, hexToRgb } from '../utils/color';
import { RGB } from '../types';

interface ControlsProps {
  targetColor: RGB;
  setTargetColor: (color: RGB) => void;
  tolerance: number;
  setTolerance: (val: number) => void;
  smoothing: number;
  setSmoothing: (val: number) => void;
  isPicking: boolean;
  setIsPicking: (val: boolean) => void;
  onReset: () => void;
  onDownload: () => void;
  hasImage: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  targetColor,
  setTargetColor,
  tolerance,
  setTolerance,
  smoothing,
  setSmoothing,
  isPicking,
  setIsPicking,
  onReset,
  onDownload,
  hasImage
}) => {
  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTargetColor(hexToRgb(e.target.value));
  };

  return (
    <div className="space-y-6 p-6 bg-white rounded-xl shadow-sm border border-slate-200 h-full">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-1">Color Settings</h2>
        <p className="text-sm text-slate-500 mb-4">Choose the color you want to remove.</p>
        
        <div className="flex items-center gap-3 mb-4">
          <div className="relative group">
            <input
              type="color"
              value={rgbToHex(targetColor)}
              onChange={handleColorChange}
              className="h-10 w-10 p-0 border-0 rounded-lg overflow-hidden cursor-pointer shadow-sm ring-1 ring-slate-200"
              disabled={!hasImage}
            />
          </div>
          <div className="flex-1">
            <input 
              type="text" 
              value={rgbToHex(targetColor)}
              readOnly
              className="w-full text-sm font-mono border border-slate-300 rounded-md px-3 py-2 bg-slate-50 text-slate-600"
            />
          </div>
          <Button
            variant={isPicking ? 'primary' : 'secondary'}
            onClick={() => setIsPicking(!isPicking)}
            disabled={!hasImage}
            title="Pick color from image"
            className="px-3"
          >
            <Pipette className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              Tolerance
            </label>
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{tolerance}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={tolerance}
            onChange={(e) => setTolerance(Number(e.target.value))}
            disabled={!hasImage}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <p className="text-xs text-slate-400 mt-1">Controls how strict the color matching is.</p>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <Droplets className="h-3 w-3" /> Smoothing
            </label>
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{smoothing}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            value={smoothing}
            onChange={(e) => setSmoothing(Number(e.target.value))}
            disabled={!hasImage}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <p className="text-xs text-slate-400 mt-1">Softens the edges of the transparent area.</p>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-100 flex flex-col gap-3">
        <Button 
          variant="primary" 
          onClick={onDownload} 
          disabled={!hasImage}
          className="w-full justify-center"
          icon={<Download className="h-5 w-5" />}
        >
          Download PNG
        </Button>
        <Button 
          variant="ghost" 
          onClick={onReset} 
          disabled={!hasImage}
          className="w-full justify-center text-slate-500 hover:text-red-600"
          icon={<RotateCcw className="h-4 w-4" />}
        >
          Reset Image
        </Button>
      </div>
    </div>
  );
};