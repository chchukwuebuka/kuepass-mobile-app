import React from "react";
import { StyleSheet, View } from "react-native";
import Attendance from "./Attendance";
import RegisteredUsers from "./RegisteredUsers";
import ValidatedUsers from "./ValidatedUsers";

type AnalyticsTabType = "attendance" | "validatedUsers" | "registeredUsers";

interface EventAnalyticsProps {
  eventId: string;
  eventTitle: string;
  activeAnalyticsTab: "attendance" | "validatedUsers" | "registeredUsers";
}

const EventAnalytics: React.FC<EventAnalyticsProps> = ({
  eventId,
  eventTitle,
  activeAnalyticsTab,
}) => {
  const renderAttendanceContent = () => <Attendance eventId={eventId} />;

  const renderValidatedUsersContent = () => (
    <ValidatedUsers eventId={eventId} />
  );

  const renderRegisteredUsersContent = () => (
    <RegisteredUsers eventId={eventId} />
  );

  const renderContent = () => {
    switch (activeAnalyticsTab) {
      case "attendance":
        return renderAttendanceContent();
      case "validatedUsers":
        return renderValidatedUsersContent();
      case "registeredUsers":
        return renderRegisteredUsersContent();
      default:
        return renderAttendanceContent();
    }
  };

  return <View style={styles.analyticsContainer}>{renderContent()}</View>;
};

const styles = StyleSheet.create({
  analyticsContainer: {},
});

export default EventAnalytics;
