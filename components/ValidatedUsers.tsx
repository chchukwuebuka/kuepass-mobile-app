import { FontFamily } from "@/constants/GlobalStyles";
import { store } from "@/store";
import {
  borderRadius,
  flexFontSize,
  margin,
  padding,
} from "@/utils/responsive";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

interface ValidatedUser {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  validationTime: string;
  validatedBy: string;
}

interface ValidatedUsersProps {
  eventId: string;
}

const ValidatedUsers: React.FC<ValidatedUsersProps> = ({ eventId }) => {
  const [validatedUsers, setValidatedUsers] = useState<ValidatedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

  useEffect(() => {
    fetchValidatedUsers();
  }, [eventId]);

  const fetchValidatedUsers = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Get access token from Redux state
      const state = store.getState() as any;
      const accessToken = state.auth.accessToken;

      if (!accessToken) {
        throw new Error("No access token available");
      }

      const response = await fetch(`${API_BASE_URL}/attendees/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch attendees: ${response.status}, message: ${errorText}`
        );
      }

      const data = await response.json();

      // Filter attendees for this specific event and only validated ones
      const eventAttendees = data.filter(
        (attendee: any) =>
          attendee.event === eventId && attendee.is_validated === true
      );

      // Transform the data to match our interface
      const transformedUsers: ValidatedUser[] = eventAttendees.map(
        (attendee: any) => ({
          id: attendee.id,
          firstName: attendee.name ? attendee.name.split(" ")[0] : "",
          lastName: attendee.name
            ? attendee.name.split(" ").slice(1).join(" ")
            : "",
          phoneNumber: attendee.phone_number || "",
          validationTime: formatValidationTime(attendee.validated_at),
          validatedBy: "Admin", // Default since backend doesn't provide this
        })
      );

      setValidatedUsers(transformedUsers);
    } catch (err) {
      console.error("Error fetching validated users:", err);
      setError("Failed to load validated users");
    } finally {
      setIsLoading(false);
    }
  };

  const formatValidationTime = (timeString: string): string => {
    if (!timeString) return "Unknown time";

    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch (error) {
      return "Invalid time";
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#034230" />
        <Text style={styles.loadingText}>Loading validated users...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (validatedUsers.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No validated users found</Text>
        <Text style={styles.emptySubtext}>
          Users will appear here once they are validated
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.usersList} showsVerticalScrollIndicator={false}>
        {validatedUsers.map((user) => (
          <View key={user.id} style={styles.userCard}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>
                {user.firstName} {user.lastName}
              </Text>
              <Text style={styles.userPhone}>{user.phoneNumber}</Text>
              <Text style={styles.validationInfo}>
                Validated at {user.validationTime} by {user.validatedBy}
              </Text>
            </View>
            <View style={styles.validatedBadge}>
              <Text style={styles.validatedBadgeText}>Validated</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: padding.xlarge,
  },
  loadingText: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
    marginTop: margin.medium,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: padding.xlarge,
  },
  errorText: {
    fontSize: flexFontSize(16, true),
    color: "#FF4810",
    fontFamily: FontFamily.regular,
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: padding.xlarge,
  },
  emptyText: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    fontFamily: FontFamily.medium,
    marginBottom: margin.small,
  },
  emptySubtext: {
    fontSize: flexFontSize(14, true),
    color: "#999999",
    fontFamily: FontFamily.regular,
    textAlign: "center",
  },
  usersList: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    marginTop: 10,
  },
  userCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: borderRadius.medium,
    padding: padding.small,
    marginBottom: 4,
    marginTop: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#E6E6E6",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#000000",
    fontFamily: FontFamily.medium,
    marginBottom: margin.small,
  },
  userPhone: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#666666",
    fontFamily: FontFamily.large,
    marginBottom: margin.small,
  },
  validationInfo: {
    fontSize: flexFontSize(12, true),
    color: "#999999",
    fontFamily: FontFamily.regular,
  },
  validatedBadge: {
    backgroundColor: "#4FFF40",
    borderRadius: borderRadius.medium,
    paddingHorizontal: padding.medium,
    paddingVertical: padding.small,
    width: 100,
    alignItems: "center",
  },
  validatedBadgeText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#FFFFFF",
    fontFamily: FontFamily.medium,
  },
});

export default ValidatedUsers;
