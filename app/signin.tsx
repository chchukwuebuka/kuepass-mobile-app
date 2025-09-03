import { FontFamily } from "@/constants/GlobalStyles";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { signIn } from "@/store/slices/authSlice";
import {
  borderRadius,
  fontSize,
  isTablet,
  margin,
  padding,
  spacing,
} from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function SignInScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  // --- Google Sign-In Implementation ---
  // TODO: Complete Google authentication later
  const handleGoogleSignIn = async () => {
    Alert.alert(
      "Google Sign-In",
      "Google Sign-In will be implemented later. Please use manual sign-in for now."
    );
  };

  // --- Manual Username/Password Sign-In ---
  const handleSignIn = async () => {
    // Basic validation
    if (!username.trim()) {
      Alert.alert("Error", "Please enter your username");
      return;
    }

    if (!password.trim()) {
      Alert.alert("Error", "Please enter your password");
      return;
    }

    try {
      await dispatch(signIn({ username, password })).unwrap();
      router.replace("/events");
    } catch (error) {
      console.error("Sign in error:", error);
      // Error is already handled by Redux state
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleFacebookSignIn = () => {
    // TODO: Implement Facebook sign-in
    console.log("Facebook sign-in pressed");
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        {/* Header */}
        {/* <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons
              name="arrow-back"
              size={isTablet() ? 28 : 24}
              color="#000000"
            />
          </TouchableOpacity>
        </View> */}

        {/* Main Content */}
        <View style={[styles.content, isTablet() && styles.contentTablet]}>
          {/* Logo and Title */}
          <View style={styles.logoSection}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.mainTitle}>Log in to kuepass</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Username<Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                Password<Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showPassword ? "eye-off" : "eye"}
                    size={isTablet() ? 24 : 20}
                    color="#666666"
                  />
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Error Display */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Social Sign In */}
          <View style={styles.socialSection}>
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Or Sign In With</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialButtons}>
              <TouchableOpacity
                style={styles.socialButton}
                onPress={handleGoogleSignIn}
              >
                <View style={styles.socialButtonContent}>
                  <Image
                    source={require("@/assets/images/google.png")}
                    style={styles.socialIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.socialButtonText}>
                    Continue with Google
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Main Sign In Button */}
          <TouchableOpacity
            style={[
              styles.signInButton,
              isLoading && styles.signInButtonDisabled,
            ]}
            onPress={handleSignIn}
            disabled={isLoading}
          >
            <Text style={styles.signInButtonText}>
              {isLoading ? "Signing In..." : "Sign In"}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: padding.large,
    paddingVertical: padding.medium,
  },
  backButton: {
    marginRight: margin.medium,
  },
  content: {
    flex: 1,
    paddingHorizontal: padding.large,
    paddingTop: padding.xlarge,
  },
  contentTablet: {
    paddingHorizontal: padding.xlarge,
    maxWidth: 500,
    alignSelf: "center",
    width: "100%",
  },
  logoSection: {
    alignItems: "center",
    marginBottom: padding.xlarge,
    marginTop: padding.xlarge,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: margin.medium,
  },
  logoTop: {
    width: 40,
    height: 30,
    backgroundColor: "#034230",
    borderRadius: borderRadius.small,
    position: "absolute",
    top: 0,
    left: 10,
  },
  logoBottom: {
    width: 40,
    height: 30,
    backgroundColor: "#FF8C00",
    borderRadius: borderRadius.small,
    position: "absolute",
    bottom: 0,
    right: 10,
  },
  mainTitle: {
    fontSize: fontSize(24),
    fontWeight: "bold",
    color: "#000000",
    fontFamily: FontFamily.bold,
  },

  form: {
    marginBottom: padding.xlarge,
    gap: padding.small,
  },
  inputContainer: {
    marginBottom: padding.large,
  },
  label: {
    fontSize: fontSize(14),
    fontWeight: "600",
    color: "#000000",
    marginBottom: margin.small,
    fontFamily: FontFamily.bold,
  },
  required: {
    color: "#FF0000",
  },
  input: {
    borderColor: "#E0E0E0",
    borderRadius: 20,
    paddingHorizontal: padding.medium,
    paddingVertical: spacing(14),
    fontSize: fontSize(16),
    backgroundColor: "#F8F8F8",
    fontFamily: FontFamily.regular,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#E0E0E0",
    borderRadius: 20,
    backgroundColor: "#F8F8F8",
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: padding.medium,
    paddingVertical: spacing(14),
    fontSize: fontSize(16),
    fontFamily: FontFamily.regular,
  },
  eyeButton: {
    paddingHorizontal: padding.medium,
    paddingVertical: spacing(14),
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginTop: margin.small,
  },
  forgotPasswordText: {
    color: "#666666",
    fontSize: fontSize(14),
    fontFamily: FontFamily.regular,
  },
  socialSection: {
    marginBottom: padding.xlarge,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: padding.xlarge,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#D9D9D9",
  },
  dividerText: {
    marginHorizontal: margin.medium,
    color: "#D9D9D9",
    fontSize: fontSize(14),
    fontFamily: FontFamily.regular,
  },
  socialButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: margin.large,
  },
  socialButton: {
    width: 320,
    height: 50,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    paddingVertical: padding.medium,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  socialButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: margin.small,
  },
  socialIcon: {
    width: 24,
    height: 24,
  },
  socialButtonText: {
    fontSize: fontSize(16),
    fontWeight: "600",
    fontFamily: FontFamily.medium,
  },
  signInButton: {
    backgroundColor: "#F5B645",
    borderRadius: 20,
    paddingVertical: padding.medium,
    alignItems: "center",
    marginBottom: padding.xlarge,
  },
  signInButtonDisabled: {
    backgroundColor: "#9E9E9E",
  },
  signInButtonText: {
    color: "#151515",
    fontSize: fontSize(18),
    fontWeight: "600",
    fontFamily: FontFamily.medium,
  },
  signUpSection: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: padding.xlarge,
  },
  signUpText: {
    fontSize: fontSize(16),
    color: "#666666",
    fontFamily: FontFamily.regular,
  },
  signUpLink: {
    fontSize: fontSize(16),
    color: "#034230",
    fontWeight: "600",
    fontFamily: FontFamily.medium,
  },
  errorContainer: {
    backgroundColor: "#FFEBEE",
    borderColor: "#F44336",
    borderWidth: 1,
    borderRadius: borderRadius.medium,
    padding: padding.medium,
    marginBottom: padding.large,
  },
  errorText: {
    color: "#D32F2F",
    fontSize: fontSize(14),
    textAlign: "center",
    fontFamily: FontFamily.regular,
  },
});
