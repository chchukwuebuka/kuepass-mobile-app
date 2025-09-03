import { FontFamily } from "@/constants/GlobalStyles";
import {
  borderRadius,
  flexFontSize,
  margin,
  padding,
} from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface AlreadyValidatedModalProps {
  visible: boolean;
  onClose: () => void;
  eventTitle: string;
  attendeeName: string;
  validationTime?: string;
}

export default function AlreadyValidatedModal({
  visible,
  onClose,
  eventTitle,
  attendeeName,
  validationTime,
}: AlreadyValidatedModalProps) {
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleClose = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={handleClose}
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
              onPress={handleClose}
              activeOpacity={0.8}
            />

            {/* Status Icon */}
            <View style={styles.statusIconContainer}>
              <View style={styles.statusIcon}>
                <Ionicons name="checkmark-circle" size={60} color="#FF6B35" />
              </View>
            </View>

            {/* Status Message */}
            <View style={styles.statusMessage}>
              <Text style={styles.statusTitle}>Already Validated</Text>
              <Text style={styles.statusSubtitle}>
                {attendeeName} has already been checked in
              </Text>
            </View>

            {/* Event Summary */}
            <View style={styles.eventSummary}>
              <View style={styles.eventImage}>
                <Image
                  source={require("../assets/images/banner.png")}
                  style={styles.bannerImage}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.eventDetails}>
                <Text style={styles.eventNameLabel}>Event</Text>
                <Text style={styles.eventName}>{eventTitle}</Text>
                <Text style={styles.attendeeLabel}>Attendee</Text>
                <Text style={styles.attendeeName}>{attendeeName}</Text>
              </View>
            </View>

            {/* Validation Details */}
            <View style={styles.validationDetails}>
              <View style={styles.validationDetailsHeader}>
                <Text style={styles.validationDetailsTitle}>
                  Validation Details
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status</Text>
                <Text style={styles.statusAlreadyValidated}>
                  Already Validated
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Validation Time</Text>
                <Text style={styles.detailValue}>
                  {validationTime
                    ? new Date(validationTime).toLocaleString()
                    : "Previously validated"}
                </Text>
              </View>
            </View>

            {/* Close Button */}
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    padding: padding.large,
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: borderRadius.large,
    borderTopRightRadius: borderRadius.large,
    maxHeight: "80%",
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#E0E0E0",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: margin.medium,
  },
  statusIconContainer: {
    alignItems: "center",
    marginBottom: margin.medium,
  },
  statusIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF5F2",
    alignItems: "center",
    justifyContent: "center",
  },
  statusMessage: {
    alignItems: "center",
    marginBottom: margin.large,
  },
  statusTitle: {
    fontSize: flexFontSize(20, true),
    fontWeight: "700",
    color: "#FF6B35",
    marginBottom: margin.small,
    fontFamily: FontFamily.medium,
  },
  statusSubtitle: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    textAlign: "center",
    fontFamily: FontFamily.regular,
  },
  eventSummary: {
    flexDirection: "row",
    marginBottom: margin.medium,
    paddingBottom: margin.small,
    paddingVertical: padding.small,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 12,
    paddingHorizontal: padding.small,
  },
  eventImage: {
    width: 78,
    height: 78,
    backgroundColor: "#F0F8F5",
    borderRadius: borderRadius.medium,
    alignItems: "center",
    justifyContent: "center",
    marginRight: margin.medium,
    overflow: "hidden",
  },
  bannerImage: {
    width: "100%",
    height: "100%",
    borderRadius: borderRadius.medium,
  },
  eventDetails: {
    flex: 1,
  },
  eventNameLabel: {
    fontSize: flexFontSize(12, true),
    fontWeight: "600",
    color: "#7A7A7A",
    fontFamily: FontFamily.regular,
  },
  eventName: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    marginBottom: 6,
    fontFamily: FontFamily.medium,
  },
  attendeeLabel: {
    fontSize: flexFontSize(12, true),
    color: "#7A7A7A",
    fontFamily: FontFamily.regular,
  },
  attendeeName: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  validationDetails: {
    marginBottom: margin.large,
    paddingBottom: margin.small,
    paddingVertical: padding.small,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 12,
  },
  validationDetailsHeader: {
    borderBottomWidth: 1,
    borderBottomColor: "#E6E6E6",
    paddingVertical: padding.small,
    paddingHorizontal: padding.small,
  },
  validationDetailsTitle: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    marginBottom: 10,
    fontFamily: FontFamily.medium,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: padding.large,
    paddingHorizontal: padding.small,
  },
  detailLabel: {
    fontSize: flexFontSize(14, true),
    color: "#7A7A7A",
    fontFamily: FontFamily.regular,
  },
  detailValue: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  statusAlreadyValidated: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#FF6B35",
    fontFamily: FontFamily.medium,
  },
  closeButton: {
    backgroundColor: "#FF6B35",
    borderRadius: borderRadius.medium,
    paddingVertical: padding.medium,
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: flexFontSize(16, true),
    fontWeight: "600",
    color: "#FFFFFF",
    fontFamily: FontFamily.medium,
  },
});
