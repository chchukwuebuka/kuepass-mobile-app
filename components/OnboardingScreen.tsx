import { FontFamily } from "@/constants/GlobalStyles";
import {
  borderRadius,
  fontSize,
  isTablet,
  margin,
  padding,
  spacing,
} from "@/utils/responsive";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function OnboardingScreen() {
  const handleGetStarted = () => {
    // Navigate to sign in screen
    router.push("/signin");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Main Content */}
      <View style={[styles.content, isTablet() && styles.contentTablet]}>
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image
            source={require("@/assets/images/onboearding.png")}
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        {/* Text Content */}
        <View style={styles.textContainer}>
          <Text style={styles.textLine}>
            <Text style={styles.regularText}>Your </Text>
            <Text style={styles.highlightedText}>Access</Text>
          </Text>
          <Text style={styles.textLine}>
            <Text style={styles.regularText}>Your </Text>
            <Text style={styles.controlText}>Control</Text>
          </Text>
        </View>
      </View>

      {/* Sign In Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.signInButton}
          onPress={handleGetStarted}
        >
          <Text style={styles.signInText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: padding.large,
  },
  contentTablet: {
    paddingHorizontal: padding.xlarge,
    maxWidth: 600,
    alignSelf: "center",
    width: "100%",
  },
  imageContainer: {
    marginBottom: padding.xlarge,
    alignItems: "center",
  },
  image: {
    width: isTablet() ? 500 : 400,
    height: isTablet() ? 500 : 400,
  },
  textContainer: {
    alignItems: "center",
  },
  textLine: {
    fontSize: fontSize(32),
    fontWeight: "600",
    lineHeight: spacing(40),
    marginBottom: margin.small,
    fontFamily: FontFamily.medium,
  },
  regularText: {
    color: "#000000",
    fontFamily: FontFamily.regular,
  },
  highlightedText: {
    color: "#2E7D32", // Dark green
    fontFamily: FontFamily.bold,
  },
  controlText: {
    color: "#FF8F00", // Orange/golden yellow
    fontFamily: FontFamily.bold,
  },
  buttonContainer: {
    paddingHorizontal: padding.large,
    paddingBottom: padding.xlarge,
    marginBottom: padding.xlarge,
  },
  signInButton: {
    backgroundColor: "#034230",
    borderRadius: borderRadius.large,
    paddingVertical: spacing(12),
    paddingHorizontal: padding.large,
    alignItems: "center",
    justifyContent: "center",
  },
  signInText: {
    color: "#ffffff",
    fontSize: fontSize(18),
    fontWeight: "600",
    fontFamily: FontFamily.medium,
  },
});
