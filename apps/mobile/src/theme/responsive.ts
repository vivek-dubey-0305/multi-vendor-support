import { Dimensions, PixelRatio } from 'react-native';

const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

export function getWindowDimensions() {
  return Dimensions.get('window');
}

export function hs(size: number): number {
  const { width } = getWindowDimensions();
  const clampedWidth = Math.min(width, 500);
  return PixelRatio.roundToNearestPixel((clampedWidth / BASE_WIDTH) * size);
}

export function vs(size: number): number {
  const { height } = getWindowDimensions();
  const clampedHeight = Math.min(height, 960);
  return PixelRatio.roundToNearestPixel((clampedHeight / BASE_HEIGHT) * size);
}

export function ms(size: number, factor = 0.4): number {
  return PixelRatio.roundToNearestPixel(size + (hs(size) - size) * factor);
}

export const CONTENT_MAX_WIDTH = 560;
