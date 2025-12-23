export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ProcessingOptions {
  targetColor: RGB;
  tolerance: number; // 0-100
  smoothing: number; // 0-100
}

export interface ImageDimensions {
  width: number;
  height: number;
}
