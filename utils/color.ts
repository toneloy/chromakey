import { RGB } from '../types';

export const hexToRgb = (hex: string): RGB => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
};

export const rgbToHex = ({ r, g, b }: RGB): string => {
  return (
    "#" +
    ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()
  );
};

export const processImage = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  targetColor: RGB,
  tolerance: number,
  smoothing: number
) => {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  
  // Pre-calculate squared tolerance for performance optimization (avoiding sqrt in loop if possible, 
  // but we need actual distance for smoothing, so we'll use linear distance)
  
  const toleranceVal = tolerance; 
  const smoothVal = smoothing; 

  // Max distance in RGB space is sqrt(255^2 * 3) approx 441.
  // We normalize tolerance input (0-100) to this scale.
  const maxDist = 442;
  const threshold = (toleranceVal / 100) * maxDist;
  const smoothThreshold = threshold + (smoothVal / 100) * 100; // Extra buffer for smoothing

  const { r: tr, g: tg, b: tb } = targetColor;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Alpha is data[i+3]

    // Euclidean distance
    const dist = Math.sqrt(
      (r - tr) * (r - tr) +
      (g - tg) * (g - tg) +
      (b - tb) * (b - tb)
    );

    if (dist < threshold) {
      // Complete transparency
      data[i + 3] = 0;
    } else if (dist < smoothThreshold && smoothVal > 0) {
      // Ramp transparency (Anti-aliasing / Smoothing)
      const factor = (dist - threshold) / (smoothThreshold - threshold);
      data[i + 3] = Math.floor(data[i + 3] * factor);
    }
    // Else leave original alpha
  }

  return imageData;
};