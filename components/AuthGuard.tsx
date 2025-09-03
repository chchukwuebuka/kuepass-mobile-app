import { useAppSelector } from "@/store/hooks";
import React from "react";
import { ActivityIndicator, View } from "react-native";

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  // Commented out for Expo Go compatibility
  /*
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirect to onboarding if not authenticated
      router.replace("/onboarding");
    }
  }, [isAuthenticated, isLoading]);
  */

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#034230" />
      </View>
    );
  }

  // Commented out for Expo Go compatibility
  // if (!isAuthenticated) {
  //   return null;
  // }

  return <>{children}</>;
}
