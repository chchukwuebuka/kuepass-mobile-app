import { Dimensions, PixelRatio } from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Base dimensions (iPhone 12 Pro - 390x844)
const baseWidth = 390;
const baseHeight = 844;

// Tablet breakpoint
const tabletBreakpoint = 768;

// Check if device is tablet
export const isTablet = () => {
  return SCREEN_WIDTH >= tabletBreakpoint;
};

// Responsive width calculation
export const wp = (percentage: number) => {
  const elemWidth =
    typeof percentage === "number" ? percentage : parseFloat(percentage);
  return PixelRatio.roundToNearestPixel((SCREEN_WIDTH * elemWidth) / 100);
};

// Responsive height calculation
export const hp = (percentage: number) => {
  const elemHeight =
    typeof percentage === "number" ? percentage : parseFloat(percentage);
  return PixelRatio.roundToNearestPixel((SCREEN_HEIGHT * elemHeight) / 100);
};

// Responsive font size
export const fontSize = (size: number) => {
  const scale = SCREEN_WIDTH / baseWidth;
  const newSize = size * scale;

  if (isTablet()) {
    return Math.min(newSize * 1.2, size * 1.5); // Scale up for tablet but cap at 1.5x
  }

  return Math.min(newSize, size * 1.2); // Cap at 1.2x for mobile
};

// Responsive spacing
export const spacing = (size: number) => {
  if (isTablet()) {
    return size * 1.5; // 50% more spacing on tablet
  }
  return size;
};

// Flexible spacing - you can choose responsive or fixed
export const flexSpacing = (size: number, useResponsive: boolean = true) => {
  return useResponsive ? spacing(size) : size;
};

// Flexible font size - you can choose responsive or fixed
export const flexFontSize = (size: number, useResponsive: boolean = true) => {
  return useResponsive ? fontSize(size) : size;
};

// Responsive padding
export const padding = {
  small: spacing(8),
  medium: spacing(16),
  large: spacing(16),
  xlarge: spacing(32),
};

// Responsive margins
export const margin = {
  small: spacing(8),
  medium: spacing(16),
  large: spacing(24),
  xlarge: spacing(32),
};

// Responsive border radius
export const borderRadius = {
  small: spacing(4),
  medium: spacing(8),
  large: spacing(12),
  xlarge: spacing(16),
};

// Screen dimensions
export const screenDimensions = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isTablet: isTablet(),
};

// Responsive container width
export const containerWidth = () => {
  if (isTablet()) {
    return Math.min(SCREEN_WIDTH * 0.8, 600); // Max 600px on tablet
  }
  return SCREEN_WIDTH * 0.9; // 90% of screen width on mobile
};

// Conditional responsive values
export const conditionalSpacing = (
  mobileValue: number,
  tabletValue: number
) => {
  return isTablet() ? tabletValue : mobileValue;
};

export const conditionalFontSize = (
  mobileValue: number,
  tabletValue: number
) => {
  return isTablet() ? tabletValue : mobileValue;
};
