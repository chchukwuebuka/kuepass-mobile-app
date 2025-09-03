import { StyleSheet } from "react-native";

export const GlobalStyles = StyleSheet.create({
  // Default text styles with DM Sans
  text: {
    fontFamily: "DMSans-Regular",
  },
  textMedium: {
    fontFamily: "DMSans-Medium",
  },
  textBold: {
    fontFamily: "DMSans-Bold",
  },
  // Common text sizes
  textSmall: {
    fontFamily: "DMSans-Regular",
    fontSize: 12,
  },
  textRegular: {
    fontFamily: "DMSans-Regular",
    fontSize: 14,
  },
  textMediumSize: {
    fontFamily: "DMSans-Medium",
    fontSize: 16,
  },
  textLarge: {
    fontFamily: "DMSans-Medium",
    fontSize: 18,
  },
  textTitle: {
    fontFamily: "DMSans-Bold",
    fontSize: 24,
  },
  textHeading: {
    fontFamily: "DMSans-Bold",
    fontSize: 28,
  },
});

// Font family constants for easy reference
export const FontFamily = {
  regular: "DMSans-Regular",
  medium: "DMSans-Medium",
  bold: "DMSans-Bold",
  large: "DMSans-Bold",
} as const;
