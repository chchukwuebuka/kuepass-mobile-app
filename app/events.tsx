import AuthGuard from "@/components/AuthGuard";
import { FontFamily } from "@/constants/GlobalStyles";
import { Event } from "@/services/EventsService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { signOut } from "@/store/slices/authSlice";
import { fetchEvents } from "@/store/slices/eventsSlice";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import {
  borderRadius,
  conditionalSpacing,
  flexFontSize,
  flexSpacing,
  isTablet,
  margin,
  padding,
} from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type EventStatus = "all" | "past" | "ongoing" | "upcoming";

export default function EventsScreen() {
  const [selectedFilter, setSelectedFilter] = useState<EventStatus>("all");
  const dispatch = useAppDispatch();
  const {
    user,
    isAuthenticated,
    accessToken,
    isLoading: authLoading,
  } = useAppSelector((state) => state.auth);
  const { events, isLoading, error } = useAppSelector((state) => state.events);
  const {
    tickets,
    isLoading: ticketsLoading,
    error: ticketsError,
  } = useAppSelector((state) => state.tickets);

  // Debug logging for auth state
  console.log("=== EVENTS SCREEN AUTH DEBUG ===");
  console.log("User:", user);
  console.log("Is Authenticated:", isAuthenticated);
  console.log(
    "Access Token:",
    accessToken ? `${accessToken.substring(0, 20)}...` : "null"
  );
  console.log("=== END AUTH DEBUG ===");

  // Fetch events and tickets on component mount
  useEffect(() => {
    dispatch(fetchEvents());

    // Only fetch tickets if user is authenticated
    if (isAuthenticated && accessToken) {
      console.log("User is authenticated, fetching tickets...");
      dispatch(fetchTickets());
    } else {
      console.log("User is not authenticated, skipping tickets fetch");
      // If not authenticated, redirect to sign in
      if (!authLoading) {
        console.log("Redirecting to sign in...");
        router.replace("/signin");
      }
    }
  }, [dispatch, isAuthenticated, accessToken, authLoading]);

  const getEventStatus = (event: Event) => {
    const now = new Date();
    const startDate = new Date(event.start_date);
    const endDate = new Date(event.end_date);

    if (now < startDate) {
      return "Scheduled";
    } else if (now >= startDate && now <= endDate) {
      return "Live";
    } else {
      return "Expired";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Live":
        return "#1D8B28"; // Green
      case "Scheduled":
        return "#FFb310"; // Orange
      case "Expired":
        return "#9D9D9D"; // Gray
      default:
        return "#9D9D9D";
    }
  };

  const getStatusTextColor = (status: string) => {
    return status === "Expired" ? "#000000" : "#FFFFFF";
  };

  const formatDateTime = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    };

    return `${formatDate(start)} WAT-\n${formatDate(end)}`;
  };

  const getTicketCountForEvent = (eventId: string) => {
    // If tickets are still loading or failed to load, return 0
    if (!tickets || tickets.length === 0) {
      console.log(`No tickets data available for event ${eventId}`);
      return 0;
    }

    const eventTickets = tickets.filter((ticket) => ticket.event === eventId);

    // Debug logging
    console.log(`Tickets for event ${eventId}:`, eventTickets);

    if (eventTickets.length === 0) {
      console.log(`No tickets found for event ${eventId}`);
      return 0;
    }

    const totalQuantity = eventTickets.reduce((sum, ticket) => {
      // Handle different possible quantity formats
      let quantity = 0;

      if (ticket.quantity) {
        // Try to parse as number first
        const parsed = Number(ticket.quantity);
        if (!isNaN(parsed)) {
          quantity = parsed;
        } else {
          // If parsing fails, try to extract number from string
          const match = ticket.quantity.toString().match(/\d+/);
          quantity = match ? parseInt(match[0]) : 0;
        }
      }

      // Also consider sold_count if available
      const soldCount = ticket.sold_count || 0;

      console.log(
        `Ticket ${ticket.id}: quantity=${ticket.quantity}, parsed=${quantity}, sold_count=${soldCount}`
      );

      return sum + quantity + soldCount;
    }, 0);

    console.log(`Total quantity for event ${eventId}: ${totalQuantity}`);
    return totalQuantity;
  };

  const handleSignOut = async () => {
    try {
      await dispatch(signOut()).unwrap();
      router.replace("/signin");
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  const filters: { key: EventStatus; label: string }[] = [
    { key: "all", label: "All" },
    { key: "past", label: "Past events" },
    { key: "ongoing", label: "Ongoing events" },
    { key: "upcoming", label: "Upcoming events" },
  ];

  // Filter events based on selected filter
  const getFilteredEvents = () => {
    // Ensure events is always an array
    const eventsArray = events || [];
    let filteredEvents: Event[] = [];

    switch (selectedFilter) {
      case "all":
        filteredEvents = eventsArray;
        break;
      case "past":
        filteredEvents = eventsArray.filter(
          (event) => getEventStatus(event) === "Expired"
        );
        break;
      case "ongoing":
        filteredEvents = eventsArray.filter(
          (event) => getEventStatus(event) === "Live"
        );
        break;
      case "upcoming":
        filteredEvents = eventsArray.filter(
          (event) => getEventStatus(event) === "Scheduled"
        );
        break;
      default:
        filteredEvents = eventsArray;
    }

    return filteredEvents;
  };

  const filteredEvents = getFilteredEvents() || [];

  // Show loading while auth state is being rehydrated
  if (authLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <AuthGuard>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>Admin</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScrollContent}
          >
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.key}
                style={[
                  styles.filterTab,
                  selectedFilter === filter.key && styles.filterTabActive,
                ]}
                onPress={() => setSelectedFilter(filter.key)}
              >
                <Text
                  style={[
                    styles.filterText,
                    selectedFilter === filter.key && styles.filterTextActive,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Events List */}
        <ScrollView
          style={styles.eventsList}
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading events...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : filteredEvents.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No events found</Text>
            </View>
          ) : (
            (filteredEvents || []).map((event) => (
              <TouchableOpacity
                key={event.id}
                style={styles.eventCard}
                onPress={() =>
                  router.push({
                    pathname: "/event/[id]",
                    params: { id: event.id },
                  })
                }
                activeOpacity={0.7}
              >
                {/* Event Header */}
                <View style={styles.eventHeader}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <View
                    style={[
                      styles.statusTag,
                      {
                        backgroundColor: getStatusColor(getEventStatus(event)),
                        borderRadius: borderRadius.medium,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusTextColor(getEventStatus(event)) },
                      ]}
                    >
                      {getEventStatus(event)}
                    </Text>
                  </View>
                </View>

                {/* Event Details */}
                <View style={styles.eventDetails}>
                  <View style={styles.detailRow}>
                    <View style={styles.iconContainer}>
                      <Ionicons
                        name="time-outline"
                        size={isTablet() ? 20 : 16}
                        color="#666666"
                      />
                    </View>
                    <Text style={styles.detailText}>
                      {formatDateTime(event.start_date, event.end_date)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <View style={styles.iconContainer}>
                      <Ionicons
                        name="location-outline"
                        size={isTablet() ? 20 : 16}
                        color="#666666"
                      />
                    </View>
                    <Text style={styles.detailText}>
                      {event.address || event.location}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <View style={styles.iconContainer}>
                      <Ionicons
                        name="people-outline"
                        size={isTablet() ? 20 : 16}
                        color="#666666"
                      />
                    </View>
                    <Text style={styles.detailText}>
                      {!isAuthenticated
                        ? "Sign in to view tickets"
                        : ticketsLoading
                        ? "Loading..."
                        : (() => {
                            const count = getTicketCountForEvent(event.id);
                            return isNaN(count) ? "0" : count.toString();
                          })()}{" "}
                      {isAuthenticated ? "Tickets Generated" : ""}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </AuthGuard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    textAlign: "center",
    paddingHorizontal: padding.large,
    paddingVertical: padding.medium,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    marginTop: margin.large,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: flexFontSize(24, true), // Responsive font size
    fontWeight: "bold",
    color: "#000000",
    textAlign: "center",
    fontFamily: FontFamily.bold,
  },
  subtitle: {
    fontSize: flexFontSize(14, false), // Fixed font size
    color: "#666666",
    marginTop: 2,
    fontFamily: FontFamily.regular,
  },
  signOutButton: {
    padding: padding.small,
  },
  // signOutButtonText: {
  //   color: "#FF0000",
  //   fontSize: flexFontSize(14, false),
  //   fontWeight: "600",
  //   fontFamily: FontFamily.medium,
  // },
  filterContainer: {
    paddingHorizontal: padding.small,
    paddingVertical: padding.medium,
    marginTop: margin.small,
    paddingRight: 0,
  },
  filterScrollContent: {
    // Add horizontal padding to the content container
  },
  filterTab: {
    paddingHorizontal: 26, // Fixed value - no responsive scaling
    paddingVertical: flexSpacing(11, true), // Responsive spacing
    marginRight: margin.small,
    borderRadius: borderRadius.xlarge,
    backgroundColor: "#F5F5F5",
  },
  filterTabActive: {
    backgroundColor: "#034230",
  },
  filterText: {
    fontSize: conditionalSpacing(14, 16), // Different sizes for mobile/tablet
    color: "#666666",
    fontWeight: "500",
    fontFamily: FontFamily.medium,
  },
  filterTextActive: {
    color: "#FFFFFF",
    fontFamily: FontFamily.medium,
  },
  eventsList: {
    flex: 1,
    paddingHorizontal: isTablet() ? padding.large : 6, // Direct number instead of padding.20
    paddingVertical: padding.small,
    marginHorizontal: isTablet() ? margin.large : margin.small,
    marginTop: margin.small,
    marginBottom: margin.xlarge,
    backgroundColor: "#F2F2F2",
    borderRadius: borderRadius.xlarge,
  },
  eventCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: borderRadius.medium,
    marginBottom: 14,
  },
  eventDetails: {
    gap: flexSpacing(8, true), // Responsive gap
    paddingHorizontal: padding.medium,
    paddingVertical: padding.medium,
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: margin.small,
    borderBottomWidth: 2,
    borderBottomColor: "#F0F0F0",
    paddingBottom: padding.medium,
    paddingHorizontal: padding.medium,
    paddingVertical: padding.medium,
  },
  eventTitle: {
    fontSize: flexFontSize(14, true), // Responsive font size
    fontWeight: "500",
    color: "#000000",
    flex: 1,
    marginRight: margin.small,
    fontFamily: FontFamily.medium,
  },
  statusTag: {
    paddingHorizontal: padding.medium,
    paddingVertical: flexSpacing(4, false), // Fixed spacing
  },
  statusText: {
    fontSize: flexFontSize(12, true), // Responsive font size
    fontWeight: "600",
    fontFamily: FontFamily.medium,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: flexSpacing(8, true), // Responsive gap
  },
  detailText: {
    fontSize: flexFontSize(12, false), // Fixed font size
    color: "#000000",
    flex: 1,
    fontFamily: FontFamily.regular,
    fontWeight: "400",
  },
  iconContainer: {
    padding: padding.small,
    borderRadius: borderRadius.medium,
    backgroundColor: "#F0F0F0",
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
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: padding.xlarge,
  },
  errorText: {
    fontSize: flexFontSize(16, true),
    color: "#FF0000",
    textAlign: "center",
    fontFamily: FontFamily.regular,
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
    textAlign: "center",
    fontFamily: FontFamily.regular,
  },
});
