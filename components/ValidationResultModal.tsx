import { FontFamily } from "@/constants/GlobalStyles";
import {
  borderRadius,
  flexFontSize,
  margin,
  padding,
} from "@/utils/responsive";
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

interface ValidationResultModalProps {
  visible: boolean;
  onClose: () => void;
  eventTitle: string;
  validationResult?: any;
}

export default function ValidationResultModal({
  visible,
  onClose,
  eventTitle,
  validationResult,
}: ValidationResultModalProps) {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scanInstructionAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // Start scan instruction animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanInstructionAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(scanInstructionAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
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
                <Text style={styles.eventNameLabel}>event name</Text>
                <Text style={styles.eventName}>{eventTitle}</Text>
                <Text style={styles.ticketTypeLabel}>Ticket Type</Text>
                <Text style={styles.ticketType}>Free</Text>
              </View>
            </View>

            {/* Ticket Details */}
            <View style={styles.ticketDetails}>
              <View style={styles.ticketDetailsHeader}>
                <Text style={styles.ticketDetailsTitle}>Ticket details</Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Name</Text>
                <Text style={styles.detailValue}>
                  {validationResult?.attendee?.name || "N/A"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Email</Text>
                <Text style={styles.detailValue}>
                  {validationResult?.attendee?.email || "N/A"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Time</Text>
                <Text style={styles.detailValue}>
                  {validationResult?.validation_time
                    ? new Date(
                        validationResult.validation_time
                      ).toLocaleString()
                    : "N/A"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status</Text>
                <Text style={styles.statusValidated}>
                  {validationResult?.attendee?.is_validated
                    ? "Validated"
                    : "Pending"}
                </Text>
              </View>
            </View>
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
  scanInstructionContainer: {
    alignItems: "center",
    marginBottom: margin.large,
    paddingVertical: padding.medium,
  },
  scanInstructionImage: {
    width: 120,
    height: 120,
    marginBottom: margin.small,
    opacity: 0.8,
    transform: [{ scale: 1 }],
  },
  scanInstructionText: {
    fontSize: flexFontSize(14, true),
    color: "#666666",
    textAlign: "center",
    fontFamily: FontFamily.regular,
  },
  eventSummary: {
    flexDirection: "row",
    marginBottom: margin.small,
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
  ticketTypeLabel: {
    fontSize: flexFontSize(12, true),
    color: "#7A7A7A",
    fontFamily: FontFamily.regular,
  },
  ticketType: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  ticketDetails: {
    // marginBottom: margin.small,
    paddingBottom: margin.small,
    paddingVertical: padding.small,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    borderRadius: 12,
    // paddingHorizontal: padding.small,
  },
  ticketDetailsHeader: {
    borderBottomWidth: 1,
    borderBottomColor: "#E6E6E6",
    paddingVertical: padding.small,
    paddingHorizontal: padding.small,
  },
  ticketDetailsTitle: {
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
  statusValidated: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#0B892B",
    fontFamily: FontFamily.medium,
  },
});
