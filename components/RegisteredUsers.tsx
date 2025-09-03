import { FontFamily } from "@/constants/GlobalStyles";
import { store } from "@/store";
import {
  borderRadius,
  flexFontSize,
  margin,
  padding,
} from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

interface Attendee {
  id: string;
  event: string;
  user: number;
  email: string;
  name: string;
  phone_number: string;
  registration_date: string;
  responses: any[];
  is_validated: boolean;
  validated_at: string | null;
  ticket_type: string | null;
  payment_status: string;
  ticket_code: string;
}

interface RegisteredUsersProps {
  eventId: string;
}

const RegisteredUsers: React.FC<RegisteredUsersProps> = ({ eventId }) => {
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredAttendees, setFilteredAttendees] = useState<Attendee[]>([]);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [selectedAttendee, setSelectedAttendee] = useState<Attendee | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

  // Fetch attendees from backend
  const fetchAttendees = async () => {
    try {
      setIsLoading(true);

      // Get access token from Redux state
      const state = store.getState() as any;
      const accessToken = state.auth.accessToken;

      const response = await fetch(`${API_BASE_URL}/attendees/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter attendees for this specific event
        const eventAttendees = data.filter(
          (attendee: Attendee) => attendee.event === eventId
        );
        setAttendees(eventAttendees);
        setFilteredAttendees(eventAttendees);
      } else {
        console.error("Failed to fetch attendees");
      }
    } catch (error) {
      console.error("Error fetching attendees:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendees();
  }, [eventId]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === "") {
      setFilteredAttendees(attendees);
    } else {
      const filtered = attendees.filter(
        (attendee) =>
          attendee.name.toLowerCase().includes(query.toLowerCase()) ||
          attendee.email.toLowerCase().includes(query.toLowerCase()) ||
          attendee.phone_number.includes(query)
      );
      setFilteredAttendees(filtered);
    }
  };

  const openValidationModal = (attendee: Attendee) => {
    setSelectedAttendee(attendee);
    setShowValidationModal(true);
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeValidationModal = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setShowValidationModal(false);
      setSelectedAttendee(null);
    });
  };

  const handleValidateUser = async () => {
    if (!selectedAttendee) return;

    try {
      // Get access token from Redux state
      const state = store.getState() as any;
      const accessToken = state.auth.accessToken;

      console.log("Validating attendee:", selectedAttendee.id);
      console.log("Using access token:", accessToken ? "Present" : "Missing");

      const response = await fetch(
        `${API_BASE_URL}/attendees/${selectedAttendee.id}/validate/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      console.log("Validation response status:", response.status);
      const result = await response.json();
      console.log("Validation response:", result);

      if (response.ok) {
        // Update local state
        setAttendees((prevAttendees) =>
          prevAttendees.map((attendee) =>
            attendee.id === selectedAttendee.id
              ? {
                  ...attendee,
                  is_validated: true,
                  validated_at: new Date().toISOString(),
                }
              : attendee
          )
        );

        setFilteredAttendees((prevFiltered) =>
          prevFiltered.map((attendee) =>
            attendee.id === selectedAttendee.id
              ? {
                  ...attendee,
                  is_validated: true,
                  validated_at: new Date().toISOString(),
                }
              : attendee
          )
        );

        Alert.alert("Success", "Attendee validated successfully!");
        closeValidationModal();
        // Refresh attendees data to ensure UI is in sync
        await fetchAttendees();
      } else {
        console.error("Validation failed:", result);
        Alert.alert(
          "Error",
          result.message || result.error || "Failed to validate attendee"
        );
      }
    } catch (error) {
      console.error("Error validating attendee:", error);
      Alert.alert("Error", "Network error occurred. Please try again.");
    }
  };

  const handleDevalidateUser = async () => {
    if (!selectedAttendee) return;

    try {
      // Get access token from Redux state
      const state = store.getState() as any;
      const accessToken = state.auth.accessToken;

      console.log("Devalidating attendee:", selectedAttendee.id);
      console.log("Using access token:", accessToken ? "Present" : "Missing");

      // Try to update the attendee directly instead of using the validation endpoint
      let response = await fetch(
        `${API_BASE_URL}/attendees/${selectedAttendee.id}/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            is_validated: false,
            validated_at: null,
          }),
        }
      );

      console.log("Devalidation response status:", response.status);
      let result = await response.json();
      console.log("Devalidation response:", result);

      // If direct PATCH doesn't work, try the validation endpoint with different approach
      if (!response.ok) {
        console.log(
          "Direct PATCH failed, trying validation endpoint with different approach"
        );

        response = await fetch(
          `${API_BASE_URL}/attendees/${selectedAttendee.id}/validate/`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              action: "devalidate",
              is_validated: false,
            }),
          }
        );

        console.log(
          "Validation endpoint devalidation response status:",
          response.status
        );
        result = await response.json();
        console.log("Validation endpoint devalidation response:", result);
      }

      if (response.ok) {
        // Update local state
        setAttendees((prevAttendees) =>
          prevAttendees.map((attendee) =>
            attendee.id === selectedAttendee.id
              ? { ...attendee, is_validated: false, validated_at: null }
              : attendee
          )
        );

        setFilteredAttendees((prevFiltered) =>
          prevFiltered.map((attendee) =>
            attendee.id === selectedAttendee.id
              ? { ...attendee, is_validated: false, validated_at: null }
              : attendee
          )
        );

        Alert.alert("Success", "Attendee devalidated successfully!");
        closeValidationModal();
        // Refresh attendees data to ensure UI is in sync
        await fetchAttendees();
      } else {
        console.error("Devalidation failed:", result);

        // Check if the backend actually supports devalidation
        if (result.detail && result.detail.includes("already validated")) {
          Alert.alert(
            "Devalidation Not Supported",
            "The backend does not support devalidating attendees. Once an attendee is validated, they cannot be devalidated.",
            [{ text: "OK" }]
          );
        } else {
          Alert.alert(
            "Error",
            result.message || result.error || "Failed to devalidate attendee"
          );
        }

        // Refresh data to ensure UI is in sync with backend
        await fetchAttendees();
      }
    } catch (error) {
      console.error("Error devalidating attendee:", error);
      Alert.alert("Error", "Network error occurred. Please try again.");
    }
  };

  const handleValidateSearch = () => {
    if (searchQuery.trim() === "") {
      Alert.alert("Error", "Please enter a search query");
      return;
    }

    const foundAttendee = attendees.find(
      (attendee) =>
        attendee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        attendee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        attendee.phone_number.includes(searchQuery)
    );

    if (foundAttendee) {
      openValidationModal(foundAttendee);
    } else {
      Alert.alert(
        "Not Found",
        "No attendee found with the provided search criteria"
      );
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={styles.container}>
        {/* Search Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search User"
              placeholderTextColor="#BFBFBF"
              value={searchQuery}
              onChangeText={handleSearch}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.validateButton}
              onPress={handleValidateSearch}
              activeOpacity={0.8}
            >
              <Text style={styles.validateButtonText}>Search</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.usersList}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading attendees...</Text>
            </View>
          ) : filteredAttendees.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                No attendees found for this event
              </Text>
            </View>
          ) : (
            filteredAttendees.map((attendee) => (
              <View key={attendee.id} style={styles.userCard}>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{attendee.name}</Text>
                  <Text style={styles.userPhone}>{attendee.phone_number}</Text>
                  <Text style={styles.userEmail}>{attendee.email}</Text>
                  <Text style={styles.userStatus}>
                    Payment: {attendee.payment_status}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.userValidateButton,
                    attendee.is_validated && styles.validatedButton,
                  ]}
                  onPress={() => openValidationModal(attendee)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.userValidateButtonText,
                      attendee.is_validated && styles.validatedButtonText,
                    ]}
                  >
                    {attendee.is_validated ? "Validated" : "Validate"}
                  </Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>

        {/* Validation Modal */}
        <Modal
          visible={showValidationModal}
          transparent={true}
          animationType="none"
          onRequestClose={closeValidationModal}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={closeValidationModal}
            />
            <Animated.View
              style={[
                styles.modalContainer,
                {
                  transform: [
                    {
                      translateY: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [400, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.modalContent}>
                {/* Drag Handle */}
                <TouchableOpacity
                  style={styles.dragHandle}
                  onPress={closeValidationModal}
                  activeOpacity={0.8}
                />

                {/* Header */}
                <View style={styles.modalHeader}>
                  <View style={styles.modalIconContainer}>
                    <Ionicons name="warning" size={24} color="#000000" />
                  </View>
                  <Text style={styles.modalTitle}>
                    {selectedAttendee?.is_validated
                      ? "Devalidate attendee"
                      : "Validate attendee"}
                  </Text>
                </View>

                {/* Content */}
                <View style={styles.modalBody}>
                  <Text style={styles.modalMessage}>
                    Are you sure you want to{" "}
                    {selectedAttendee?.is_validated ? "devalidate" : "validate"}{" "}
                    this attendee
                  </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={closeValidationModal}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      selectedAttendee?.is_validated
                        ? styles.modalDevalidateButton
                        : styles.modalValidateButton,
                    ]}
                    onPress={
                      selectedAttendee?.is_validated
                        ? handleDevalidateUser
                        : handleValidateUser
                    }
                    activeOpacity={0.8}
                  >
                    <Text style={styles.modalActionButtonText}>
                      {selectedAttendee?.is_validated
                        ? "Devalidate Attendee"
                        : "Validate Attendee"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          </View>
        </Modal>
      </View>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  searchSection: {
    borderRadius: 30,
    backgroundColor: "#F2F2F2",
    borderBottomColor: "#E6E6E6",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEEEEE",
    borderRadius: borderRadius.large,
    paddingHorizontal: padding.small,
    paddingVertical: padding.small,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  searchInput: {
    flex: 1,
    fontSize: flexFontSize(14, true),
    color: "#151515",
    fontFamily: FontFamily.regular,
    paddingVertical: 0,
  },
  validateButton: {
    backgroundColor: "#f5b645",
    borderRadius: borderRadius.medium,
    paddingHorizontal: padding.medium,
    paddingVertical: padding.small,
    width: 100, // Fixed width instead of minWidth
    alignItems: "center",
  },
  validateButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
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
  },
  userEmail: {
    fontSize: flexFontSize(12, true),
    color: "#999999",
    fontFamily: FontFamily.regular,
    marginTop: 2,
  },
  userStatus: {
    fontSize: flexFontSize(12, true),
    color: "#999999",
    fontFamily: FontFamily.regular,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  loadingText: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    fontFamily: FontFamily.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    fontFamily: FontFamily.medium,
  },
  userValidateButton: {
    backgroundColor: "#EEEEEE",
    borderRadius: borderRadius.medium,
    paddingHorizontal: padding.medium,
    paddingVertical: padding.small,
    width: 100,
    alignItems: "center",
  },
  validatedButton: {
    backgroundColor: "#4FFF40",
    paddingHorizontal: padding.medium,
    width: 100,
  },
  userValidateButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  validatedButtonText: {
    color: "#FFFFFF",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: borderRadius.large,
    borderTopRightRadius: borderRadius.large,
    padding: padding.large,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalContent: {
    width: "100%",
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#BFBFBF",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: margin.medium,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: margin.medium,
  },
  modalIconContainer: {
    marginRight: margin.small,
  },
  modalTitle: {
    fontSize: flexFontSize(18, true),
    fontWeight: "600",
    color: "#000000",
    fontFamily: FontFamily.medium,
  },
  modalBody: {
    marginBottom: margin.large,
  },
  modalMessage: {
    fontSize: flexFontSize(14, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
    textAlign: "center",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: margin.medium,
  },
  cancelButton: {
    backgroundColor: "#EEEEEE",
    borderRadius: 38,
    paddingHorizontal: padding.large,
    paddingVertical: padding.large,
    width: 140,
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.bold,
  },
  actionButton: {
    backgroundColor: "#f5b645",
    borderRadius: borderRadius.medium,
    paddingHorizontal: padding.medium,
    paddingVertical: padding.small,
    width: 120,
    alignItems: "center",
  },
  actionButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  modalValidateButton: {
    backgroundColor: "#4FFF40",
    borderRadius: 38,
    paddingHorizontal: padding.large,
    paddingVertical: padding.large,
    width: 140,
    alignItems: "center",
  },
  modalDevalidateButton: {
    backgroundColor: "#FF4444",
    borderRadius: 38,
    paddingHorizontal: padding.large,
    paddingVertical: padding.large,
    width: 140,
    alignItems: "center",
  },
  modalActionButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.bold,
  },
  devalidateButton: {
    backgroundColor: "#FF4444",
  },
  devalidateButtonText: {
    color: "#FFFFFF",
  },
});

export default RegisteredUsers;
