import { FontFamily } from "@/constants/GlobalStyles";
import ValidationService from "@/services/ValidationService";
import { RootState, store } from "@/store";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import {
  borderRadius,
  flexFontSize,
  margin,
  padding,
} from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

const API_BASE_URL = "https://keupass-48c2ae65f897.herokuapp.com/api";

interface AttendanceProps {
  eventId: string;
}

const Attendance: React.FC<AttendanceProps> = ({ eventId }) => {
  const dispatch = useDispatch();
  const { tickets, isLoading } = useSelector(
    (state: RootState) => state.tickets
  );
  const [showAddAttendeeForm, setShowAddAttendeeForm] = useState(false);
  const [showValidationDetails, setShowValidationDetails] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [validationHistory, setValidationHistory] = useState<any[]>([]);
  const [attendanceStats, setAttendanceStats] = useState({
    totalTickets: 0,
    attendance: 0,
    percentage: 0,
  });
  const [isAddingAttendee, setIsAddingAttendee] = useState(false);

  // Fetch tickets and validation history
  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch tickets
        await dispatch(fetchTickets() as any);

        // Get access token from Redux state
        const state = store.getState() as any;
        const accessToken = state.auth.accessToken;

        // Fetch validation history
        const validationService = ValidationService.getInstance();
        const history = await validationService.getValidationHistory(
          eventId,
          accessToken
        );
        setValidationHistory(history);
      } catch (error) {
        console.error("Error loading attendance data:", error);
      }
    };

    loadData();
  }, [dispatch, eventId]);

  // Calculate attendance statistics
  useEffect(() => {
    if (tickets.length > 0) {
      // Calculate total tickets for this event
      const eventTickets = tickets.filter((ticket) => ticket.event === eventId);
      const totalTickets = eventTickets.reduce((total, ticket) => {
        const quantity = parseInt(ticket.quantity || "0", 10);
        return total + quantity;
      }, 0);

      // Calculate attendance (validated attendees from validation history)
      const validatedAttendees = validationHistory.filter(
        (attendee) => attendee.is_validated === true
      );
      const attendance = validatedAttendees.length;

      // Calculate percentage
      const percentage =
        totalTickets > 0 ? Math.round((attendance / totalTickets) * 100) : 0;

      setAttendanceStats({
        totalTickets,
        attendance,
        percentage,
      });
    }
  }, [tickets, validationHistory, eventId]);

  const handleAddAttendee = async () => {
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !phone.trim()
    ) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    const phoneRegex = /^\d{10,}$/;
    if (!phoneRegex.test(phone.replace(/\D/g, ""))) {
      Alert.alert("Error", "Please enter a valid phone number");
      return;
    }

    setIsAddingAttendee(true);

    try {
      // Get access token from Redux state
      const state = store.getState() as any;
      const accessToken = state.auth.accessToken;

      // Find an existing ticket for this event to use
      const eventTickets = tickets.filter((ticket) => ticket.event === eventId);

      if (eventTickets.length === 0) {
        Alert.alert(
          "Error",
          "No tickets found for this event. Please create a ticket type first."
        );
        return;
      }

      // Use the first available ticket type
      const selectedTicket = eventTickets[0];
      console.log("Using ticket:", selectedTicket);

      // Create attendee data with existing ticket ID
      const attendeeData = {
        name: `${firstName.trim()} ${lastName.trim()}`, // Combine first and last name
      email: email.trim(),
        phone_number: phone.trim(),
        event: eventId,
        ticket_id: selectedTicket.id, // Use existing ticket ID
        payment_status: "bypassed", // Mark payment as bypassed
        registration_source: "manual_entry", // Track how they were added
      };

      console.log("Adding attendee:", attendeeData);

      // Make API call to create attendee
      const response = await fetch(`${API_BASE_URL}/attendees/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(attendeeData),
      });

      const result = await response.json();
      console.log("Attendee creation response:", result);

      if (response.ok) {
        Alert.alert(
          "Success",
          `Attendee added successfully!\nTicket Type: ${selectedTicket.name}\nPrice: ${selectedTicket.category_price}\n\nThis attendee can now be validated.`,
          [{ text: "OK" }]
        );

        // Refresh validation history to show the new attendee
        const validationService = ValidationService.getInstance();
        const history = await validationService.getValidationHistory(
          eventId,
          accessToken
        );
        setValidationHistory(history);

        // Clear form
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setShowAddAttendeeForm(false);
      } else {
        console.error("Attendee creation failed:", result);
        Alert.alert(
          "Error",
          result.message ||
            result.error ||
            "Failed to add attendee. Please try again."
        );
      }
    } catch (error) {
      console.error("Error adding attendee:", error);
      Alert.alert(
        "Error",
        "Network error occurred. Please check your connection and try again."
      );
    } finally {
      setIsAddingAttendee(false);
    }
  };

  const handleCancelAddAttendee = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setShowAddAttendeeForm(false);
  };

  if (showAddAttendeeForm) {
    return (
      <View style={styles.container}>
        <View style={styles.analyticsCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconContainer}>
              <Ionicons name="person-add" size={20} color="#15302B" />
            </View>
            <Text style={styles.cardTitle}>Add Attendee</Text>
            <TouchableOpacity onPress={handleCancelAddAttendee}>
              <Ionicons name="close" size={20} color="#666666" />
            </TouchableOpacity>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                First Name<Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                placeholder="Enter first name"
                placeholderTextColor="#BFBFBF"
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Last Name<Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                placeholder="Enter last name"
                placeholderTextColor="#BFBFBF"
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Email Address<Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter email address"
                placeholderTextColor="#BFBFBF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Phone Number<Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter phone number"
                placeholderTextColor="#BFBFBF"
                keyboardType="phone-pad"
                autoCorrect={false}
              />
            </View>

            <View style={styles.addButtonContainer}>
              <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddAttendee}
                activeOpacity={0.8}
                disabled={isAddingAttendee}
              >
                <Text style={styles.addButtonText}>
                  {isAddingAttendee ? "Adding..." : "Add Attendee"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  }

  // Show loading state while fetching data
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.analyticsCard}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconContainer}>
              <Ionicons name="location" size={20} color="#15302B" />
            </View>
            <Text style={styles.cardTitle}>Attendance</Text>
          </View>
          <View style={styles.metricsContainer}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Total Tickets</Text>
              <Text style={styles.metricValue}>Loading...</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Attendance</Text>
              <View style={styles.attendanceContainer}>
                <Text style={styles.metricValue}>Loading...</Text>
                <View style={styles.percentageTag}>
                  <Text style={styles.percentageText}>0%</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.analyticsCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIconContainer}>
            <Ionicons name="location" size={20} color="#15302B" />
          </View>
          <Text style={styles.cardTitle}>Attendance</Text>
        </View>
        <View style={styles.metricsContainer}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Total Tickets</Text>
            <Text style={styles.metricValue}>
              {attendanceStats.totalTickets}
            </Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Attendance</Text>
            <View style={styles.attendanceContainer}>
              <Text style={styles.metricValue}>
                {attendanceStats.attendance}
              </Text>
              <View style={styles.percentageTag}>
                <Text style={styles.percentageText}>
                  {attendanceStats.percentage}%
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.analyticsCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIconContainer}>
            <Ionicons name="chatbubble" size={20} color="#15302B" />
          </View>
          <Text style={styles.cardTitle}>Total Validations</Text>
          <Text style={styles.validationCount}>{validationHistory.length}</Text>
        </View>
        <TouchableOpacity
          style={styles.viewDetailsButton}
          onPress={() => setShowValidationDetails(!showValidationDetails)}
        >
          <Text style={styles.viewDetailsText}>View details</Text>
          <Ionicons
            name={showValidationDetails ? "chevron-up" : "chevron-down"}
            size={16}
            color="#666666"
          />
        </TouchableOpacity>

        {showValidationDetails && (
          <View style={styles.dropdownContent}>
            <View style={styles.statusLabelContainer}>
              <Text style={styles.statusLabel}>Status:</Text>
            </View>

            <View style={styles.statusContainer}>
              <View style={styles.statusItem}>
                <View style={styles.statusHeader}>
                  <View
                    style={[styles.statusIcon, { backgroundColor: "#49B29F" }]}
                  >
                    <Image
                      source={require("../assets/images/valid.png")}
                      style={styles.statusImage}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.statusText}>Valid</Text>
                  <Text style={styles.statusCount}>
                    {
                      validationHistory.filter(
                        (ticket) =>
                          ticket.status === "valid" ||
                          ticket.status === "success"
                      ).length
                    }
                  </Text>
                </View>
                <Text style={styles.statusDescription}>
                  No. of tickets/QR codes scanned at the event for the first
                  time
                </Text>
              </View>

              <View style={styles.statusItem}>
                <View style={styles.statusHeader}>
                  <View
                    style={[styles.statusIcon, { backgroundColor: "#F5B645" }]}
                  >
                    <Image
                      source={require("../assets/images/used.png")}
                      style={styles.statusImage}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.statusText}>Used</Text>
                  <Text style={styles.statusCount}>
                    {
                      validationHistory.filter(
                        (ticket) =>
                          ticket.status === "already_used" ||
                          ticket.status === "duplicate"
                      ).length
                    }
                  </Text>
                </View>
                <Text style={styles.statusDescription}>
                  No. of duplicated scans recorded at the event
                </Text>
              </View>

              <View style={styles.statusItem}>
                <View style={styles.statusHeader}>
                  <View
                    style={[styles.statusIcon, { backgroundColor: "#FF6B6B" }]}
                  >
                    <Image
                      source={require("../assets/images/invalid.png")}
                      style={styles.statusImage}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.statusText}>Invalid</Text>
                  <Text style={styles.statusCount}>
                    {
                      validationHistory.filter(
                        (ticket) =>
                          ticket.status === "expired" ||
                          ticket.status === "invalid" ||
                          ticket.status === "not_found"
                      ).length
                    }
                  </Text>
                </View>
                <Text style={styles.statusDescription}>
                  No. of expired or invalid tickets/QR codes
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      <TouchableOpacity
        style={styles.analyticsCard}
        onPress={() => setShowAddAttendeeForm(true)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardIconContainer}>
            <Ionicons name="person-add" size={20} color="#15302B" />
          </View>
          <Text style={styles.cardTitle}>Add Attendee</Text>
          <Ionicons name="chevron-forward" size={20} color="#666666" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  analyticsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: borderRadius.medium,
    padding: padding.small,
    marginBottom: margin.medium,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: margin.small,
  },
  cardIconContainer: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: "#F2F2F2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: margin.small,
  },
  cardTitle: {
    fontSize: flexFontSize(16, true),
    fontWeight: "500",
    color: "#000000",
    fontFamily: FontFamily.medium,
    flex: 1,
  },
  metricsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: margin.small,
  },
  metric: {
    alignItems: "flex-start",
    marginTop: margin.large,
  },
  metricLabel: {
    fontSize: flexFontSize(16, true),
    color: "#BFBFBF",
    fontFamily: FontFamily.medium,
  },
  metricValue: {
    fontSize: flexFontSize(24, true),
    fontWeight: "700",
    color: "#BFBFBF",
    fontFamily: FontFamily.bold,
  },
  attendanceContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: margin.small,
  },
  percentageTag: {
    backgroundColor: "#49B29F",
    borderRadius: 8.15,
    paddingHorizontal: 12,
    paddingVertical: 2,
    marginLeft: margin.small,
  },
  percentageText: {
    fontSize: flexFontSize(12, true),
    color: "#FFFFFF",
    fontFamily: FontFamily.medium,
  },
  viewDetailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "transparent",
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 36,
    gap: margin.small,
  },
  viewDetailsText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  validationCount: {
    fontSize: flexFontSize(16, true),
    fontWeight: "600",
    color: "#BFBFBF",
    fontFamily: FontFamily.bold,
  },
  formContainer: {
    paddingTop: padding.small,
  },
  inputGroup: {
    marginBottom: margin.medium,
  },
  label: {
    fontSize: flexFontSize(14, true),
    color: "#151515",
    fontFamily: FontFamily.medium,
    marginBottom: margin.small,
  },
  required: {
    color: "red",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E1E1E1",
    borderRadius: 8,
    paddingHorizontal: padding.small,
    paddingVertical: padding.small,
    fontSize: flexFontSize(16, true),
    color: "#151515",
    fontFamily: FontFamily.regular,
  },
  addButton: {
    backgroundColor: "#F5B645",
    borderRadius: 37,
    paddingVertical: padding.large,
    paddingHorizontal: 22,
    alignItems: "center",
    marginTop: margin.medium,
  },
  addButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  addButtonContainer: {
    alignItems: "flex-end",
  },
  dropdownContent: {
    paddingTop: padding.small,
    borderTopWidth: 1,
    borderTopColor: "#E6E6E6",
  },
  statusLabelContainer: {
    marginBottom: margin.small,
  },
  statusLabel: {
    fontSize: flexFontSize(12, true),
    color: "#8F8F8F",
    fontFamily: FontFamily.medium,
  },
  statusContainer: {
    backgroundColor: "transparent",
    borderRadius: 8,
  },
  statusItem: {
    marginBottom: margin.small,
    backgroundColor: "#F9F9F9",
    borderRadius: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: padding.small,
    paddingVertical: 12,
    marginBottom: margin.small,
    borderColor: "#E6E6E6",
    borderBottomWidth: 1,
  },
  statusIcon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginRight: margin.small,
  },
  statusImage: {
    width: 16,
    height: 16,
  },
  statusText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#000000",
    fontFamily: FontFamily.medium,
    flex: 1,
  },
  statusCount: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  statusDescription: {
    fontSize: flexFontSize(12, true),
    color: "#151515",
    fontFamily: FontFamily.regular,
    paddingHorizontal: padding.small,
    paddingVertical: 8,
  },
});

export default Attendance;
