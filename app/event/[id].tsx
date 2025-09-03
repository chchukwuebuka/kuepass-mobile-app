import AuthGuard from "@/components/AuthGuard";
import EventAnalytics from "@/components/EventAnalytics";
import { FontFamily } from "@/constants/GlobalStyles";
import bluetoothService, { BluetoothDevice } from "@/services/BluetoothService";
import { csvExportService } from "@/services/CSVExportService";
import { registeredUsersService } from "@/services/RegisteredUsersService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchEvents } from "@/store/slices/eventsSlice";
import {
  borderRadius,
  flexFontSize,
  margin,
  padding,
} from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

type TabType = "validate" | "analytics";
type PrintContentType =
  | "name"
  | "eventName"
  | "qrCode"
  | "verified"
  | "validated";
type PrintTemplateType = "tagStock" | "wristbandLabel";

function EventDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabType>("validate");
  const [selectedPrintContent, setSelectedPrintContent] = useState<
    PrintContentType[]
  >([]);
  const [selectedPrintTemplate, setSelectedPrintTemplate] =
    useState<PrintTemplateType | null>(null);
  const [selectedScanner, setSelectedScanner] = useState<
    "deviceCamera" | "externalScanner" | null
  >(null);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [availableDevices, setAvailableDevices] = useState<BluetoothDevice[]>(
    []
  );
  const [connectedDevice, setConnectedDevice] =
    useState<BluetoothDevice | null>(null);
  const [activeAnalyticsTab, setActiveAnalyticsTab] = useState<
    "attendance" | "validatedUsers" | "registeredUsers"
  >("attendance");
  const [userCounts, setUserCounts] = useState({
    totalRegistered: 0,
    totalValidated: 0,
  });
  const [isLoadingCounts, setIsLoadingCounts] = useState(false);
  const dispatch = useAppDispatch();
  const { events, isLoading } = useAppSelector((state) => state.events);

  // Fetch events if not already loaded
  useEffect(() => {
    if (!events || events.length === 0) {
      dispatch(fetchEvents());
    }
  }, [dispatch, events]);

  // Fetch user counts when event ID changes
  useEffect(() => {
    if (id) {
      fetchUserCounts();
    }
  }, [id]);

  // Cleanup Bluetooth service on unmount
  useEffect(() => {
    return () => {
      bluetoothService.stopScan();
    };
  }, []);

  // Fetch user counts from backend
  const fetchUserCounts = async () => {
    try {
      setIsLoadingCounts(true);
      const attendees = await registeredUsersService.getRegisteredUsers(id);

      const totalRegistered = attendees.length;
      const totalValidated = attendees.filter(
        (attendee) => attendee.is_validated
      ).length;

      setUserCounts({
        totalRegistered,
        totalValidated,
      });
    } catch (error) {
      console.error("Error fetching user counts:", error);
      // Set default values on error
      setUserCounts({
        totalRegistered: 0,
        totalValidated: 0,
      });
    } finally {
      setIsLoadingCounts(false);
    }
  };

  // Simple fade animation
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const fadeTransition = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Find the event by ID from real events data
  const event = events?.find((e) => e.id === id);

  // Show loading while events are being fetched
  if (isLoading) {
    return (
      <AuthGuard>
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading event...</Text>
          </View>
        </SafeAreaView>
      </AuthGuard>
    );
  }

  if (!event) {
    return (
      <AuthGuard>
        <SafeAreaView style={styles.container}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Event not found</Text>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </AuthGuard>
    );
  }

  const handlePrintContentToggle = (content: PrintContentType) => {
    setSelectedPrintContent((prev) =>
      prev.includes(content)
        ? prev.filter((item) => item !== content)
        : [...prev, content]
    );
  };

  const handlePrintTemplateSelect = (template: PrintTemplateType) => {
    setSelectedPrintTemplate(template);
  };

  const handleValidateTickets = () => {
    if (selectedPrintContent.length === 0) {
      Alert.alert(
        "Configuration Required",
        "Please select at least one print content option."
      );
      return;
    }
    if (!selectedPrintTemplate) {
      Alert.alert("Configuration Required", "Please select a print template.");
      return;
    }
    if (!selectedScanner) {
      Alert.alert("Scanner Required", "Please select a scanner option.");
      return;
    }
    if (selectedScanner === "externalScanner" && !connectedDevice) {
      Alert.alert(
        "Bluetooth Device Required",
        "Please connect to an external scanner/printer."
      );
      return;
    }

    router.push({
      pathname: "/event/[id]/validate",
      params: {
        id: event.id,
        eventId: event.id,
        eventTitle: event.title,
        scannerType: selectedScanner,
        printContent: JSON.stringify(selectedPrintContent),
        printTemplate: selectedPrintTemplate,
        connectedDeviceId: connectedDevice?.id || "",
        connectedDeviceName: connectedDevice?.name || "Unknown Device",
      },
    });
  };

  const handleConnectToDevice = async () => {
    try {
      setShowDeviceModal(true);
      setIsSearching(true);
      setAvailableDevices([]);

      const initialized = await bluetoothService.initialize();
      if (!initialized) {
        Alert.alert(
          "Bluetooth Error",
          "Failed to initialize Bluetooth. Please check permissions and ensure it's enabled."
        );
        setIsSearching(false);
        setShowDeviceModal(false);
        return;
      }

      await bluetoothService.startScan();

      const deviceUpdateInterval = setInterval(() => {
        if (
          bluetoothService.isServiceDestroyed() ||
          !bluetoothService.isCurrentlyScanning()
        ) {
          clearInterval(deviceUpdateInterval);
          setIsSearching(false);
          return;
        }
        const devices = bluetoothService.getAllDevices();
        setAvailableDevices(devices);
      }, 2000);
    } catch (error) {
      console.error("Bluetooth connection error:", error);
      setIsSearching(false);
      Alert.alert("Error", "Failed to search for devices. Please try again.");
    }
  };

  const handleConnectDevice = async (device: BluetoothDevice) => {
    try {
      setIsSearching(true);
      const connected = await bluetoothService.connectToDevice(device.id);
      if (connected) {
        setConnectedDevice(device);
        setShowDeviceModal(false);
        Alert.alert(
          "Success",
          `Connected to ${device.name || "Unknown Device"}`
        );
      } else {
        throw new Error("Failed to connect");
      }
    } catch (error) {
      Alert.alert(
        "Connection Failed",
        `Failed to connect to ${device.name || "Unknown Device"}`
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleDisconnectDevice = async () => {
    if (connectedDevice) {
      try {
        await bluetoothService.disconnectDevice(connectedDevice.id);
        setConnectedDevice(null);
        Alert.alert(
          "Disconnected",
          `Disconnected from ${connectedDevice.name || "Unknown Device"}`
        );
      } catch (error) {
        Alert.alert("Error", "Failed to disconnect from device");
      }
    }
  };

  const handleCloseDeviceModal = () => {
    bluetoothService.stopScan();
    setShowDeviceModal(false);
    setAvailableDevices([]);
    setIsSearching(false);
  };

  const handleExportCSV = async () => {
    try {
      Alert.alert("Exporting...", "Preparing CSV export...");
      const attendees = await registeredUsersService.getRegisteredUsers(
        event.id
      );
      if (attendees.length === 0) {
        Alert.alert("No Data", "No registered users found for this event.");
        return;
      }
      await csvExportService.exportAttendeesToCSV(attendees, event.title);
      Alert.alert(
        "Export Successful",
        `Successfully exported ${attendees.length} users. The file has been shared via your device's share dialog.`
      );
    } catch (error) {
      console.error("CSV export error:", error);
      Alert.alert(
        "Export Failed",
        error instanceof Error ? error.message : "An unknown error occurred."
      );
    }
  };

  const printContentOptions: { key: PrintContentType; label: string }[] = [
    { key: "name", label: "Name" },
    { key: "eventName", label: "Event Name" },
    { key: "qrCode", label: "QR Code" },
    { key: "verified", label: "Verified" },
    { key: "validated", label: "Validated" },
  ];

  return (
    <AuthGuard>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#000000" />
          </TouchableOpacity>
          <Text style={styles.title} numberOfLines={1}>
            {event.title}
          </Text>
          <View style={styles.placeholder} />
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          {/* Validate Tickets Tab */}
          <TouchableOpacity
            style={[styles.tab, activeTab === "validate" && styles.activeTab]}
            onPress={() => {
              setActiveTab("validate");
              fadeTransition();
            }}
          >
            <View style={styles.tabContent}>
              <Image
                source={require("@/assets/images/anicon.png")}
                style={[
                  styles.tabIcon,
                  {
                    tintColor: activeTab === "validate" ? "#FFFFFF" : "#666666",
                  },
                ]}
                resizeMode="contain"
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === "validate" && styles.activeTabText,
                ]}
              >
                Validate Tickets
              </Text>
            </View>
          </TouchableOpacity>
          {/* Analytics Tab */}
          <TouchableOpacity
            style={[styles.tab, activeTab === "analytics" && styles.activeTab]}
            onPress={() => {
              setActiveTab("analytics");
              fadeTransition();
            }}
          >
            <View style={styles.tabContent}>
              <Image
                source={require("@/assets/images/valicon.png")}
                style={[
                  styles.tabIcon,
                  {
                    tintColor:
                      activeTab === "analytics" ? "#FFFFFF" : "#666666",
                  },
                ]}
                resizeMode="contain"
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === "analytics" && styles.activeTabText,
                ]}
              >
                Analytics
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Analytics Tabs */}
        {activeTab === "analytics" && (
          <View style={styles.analyticsTabsContainer}>
            <View style={styles.analyticsTabs}>
              <TouchableOpacity
                style={[
                  styles.analyticsTab,
                  activeAnalyticsTab === "attendance" &&
                    styles.activeAnalyticsTab,
                ]}
                onPress={() => {
                  setActiveAnalyticsTab("attendance");
                  fadeTransition();
                }}
              >
                <Text
                  style={[
                    styles.analyticsTabText,
                    activeAnalyticsTab === "attendance" &&
                      styles.activeAnalyticsTabText,
                  ]}
                >
                  Attendance
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.analyticsTab,
                  activeAnalyticsTab === "validatedUsers" &&
                    styles.activeAnalyticsTab,
                ]}
                onPress={() => {
                  setActiveAnalyticsTab("validatedUsers");
                  fadeTransition();
                }}
              >
                <Text
                  style={[
                    styles.analyticsTabText,
                    activeAnalyticsTab === "validatedUsers" &&
                      styles.activeAnalyticsTabText,
                  ]}
                >
                  Validated Users
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.analyticsTab,
                  activeAnalyticsTab === "registeredUsers" &&
                    styles.activeAnalyticsTab,
                ]}
                onPress={() => {
                  setActiveAnalyticsTab("registeredUsers");
                  fadeTransition();
                }}
              >
                <Text
                  style={[
                    styles.analyticsTabText,
                    activeAnalyticsTab === "registeredUsers" &&
                      styles.activeAnalyticsTabText,
                  ]}
                >
                  Registered Users
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Registered Users Header */}
        {activeTab === "analytics" &&
          activeAnalyticsTab === "registeredUsers" && (
            <View style={styles.registeredUsersHeader}>
              <View style={styles.headerLeft}>
                <Text style={styles.headerTitle}>Registered Users</Text>
                <Text style={styles.headerSubtitle}>
                  {isLoadingCounts
                    ? "Loading..."
                    : `${userCounts.totalValidated} of ${userCounts.totalRegistered} users validated`}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.exportButton}
                onPress={() => {
                  console.log("CSV Export button pressed");
                  handleExportCSV();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.exportButtonText}>Export as csv</Text>
              </TouchableOpacity>
            </View>
          )}

        {/* Validated Users Header */}
        {activeTab === "analytics" &&
          activeAnalyticsTab === "validatedUsers" && (
            <View style={styles.validatedUsersHeader}>
              <View style={styles.headerLeft}>
                <Text style={styles.headerTitle}>Validated Users</Text>
                <Text style={styles.headerSubtitle}>
                  {isLoadingCounts
                    ? "Loading..."
                    : `${userCounts.totalValidated} users validated`}
                </Text>
              </View>
            </View>
          )}

        {/* Connect to Device Button */}
        {activeTab === "validate" && (
          <View style={styles.connectContainer}>
            <TouchableOpacity
              style={styles.connectButton}
              onPress={handleConnectToDevice}
            >
              <Text
                style={[
                  styles.connectButtonText,
                  connectedDevice && styles.connectedButtonText,
                ]}
              >
                {isSearching
                  ? "Scanning for devices..."
                  : connectedDevice
                  ? `Connected to ${connectedDevice.name}`
                  : "Connect to Device"}
              </Text>
              {connectedDevice && (
                <TouchableOpacity
                  style={styles.disconnectButton}
                  onPress={handleDisconnectDevice}
                >
                  <Ionicons name="close-circle" size={20} color="#12AC1A" />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Device Search Modal */}
        <Modal
          visible={showDeviceModal}
          animationType="slide"
          transparent={true}
          onRequestClose={handleCloseDeviceModal}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Available Devices</Text>
                <View style={styles.modalHeaderButtons}>
                  <TouchableOpacity
                    style={styles.refreshButton}
                    onPress={handleConnectToDevice}
                    disabled={isSearching}
                  >
                    <Ionicons
                      name="refresh"
                      size={20}
                      color={isSearching ? "#9D9D9D" : "#151515"}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleCloseDeviceModal}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={24} color="#000000" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Search Status */}
              {isSearching && (
                <View style={styles.searchingContainer}>
                  <Text style={styles.searchingText}>
                    Searching for Bluetooth devices...
                  </Text>
                  <Text style={styles.debugText}>
                    Found {availableDevices.length} device(s)
                  </Text>
                  <Text style={styles.debugText}>
                    Scan will continue for 30 seconds
                  </Text>
                  <Text style={styles.debugText}>
                    Make sure Bluetooth is enabled and devices are in pairing
                    mode
                  </Text>
                </View>
              )}

              {/* Device List */}
              <ScrollView
                style={styles.deviceList}
                showsVerticalScrollIndicator={false}
              >
                {availableDevices.length === 0 && !isSearching && (
                  <View style={styles.noDevicesContainer}>
                    <Text style={styles.noDevicesText}>No devices found</Text>
                    <Text style={styles.noDevicesSubtext}>
                      Make sure your devices are nearby and in pairing mode
                    </Text>
                  </View>
                )}

                {availableDevices.map((device) => (
                  <View key={device.id} style={styles.deviceItem}>
                    <View style={styles.deviceInfo}>
                      <View style={styles.deviceDetails}>
                        <Text style={styles.deviceName}>
                          {device.name || `Device ${device.id.substring(0, 8)}`}
                        </Text>
                        <Text style={styles.deviceId}>ID: {device.id}</Text>
                        {device.rssi && (
                          <Text style={styles.deviceRssi}>
                            Signal: {device.rssi} dBm
                          </Text>
                        )}
                        {device.isConnectable !== null && (
                          <Text style={styles.deviceConnectable}>
                            {device.isConnectable
                              ? "Connectable"
                              : "Not connectable"}
                          </Text>
                        )}
                      </View>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.connectDeviceButton,
                        !device.isConnectable &&
                          styles.connectDeviceButtonDisabled,
                      ]}
                      onPress={() => handleConnectDevice(device)}
                      disabled={!device.isConnectable}
                    >
                      <Text
                        style={[
                          styles.connectDeviceButtonText,
                          !device.isConnectable &&
                            styles.connectDeviceButtonTextDisabled,
                        ]}
                      >
                        Connect
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Main Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Animated.View style={[styles.contentCard, { opacity: fadeAnim }]}>
            {activeTab === "validate" ? (
              <>
                {/* Print Content Section */}
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Print Content</Text>
                  </View>
                  <View style={styles.printContentGrid}>
                    {printContentOptions.map((option) => (
                      <TouchableOpacity
                        key={option.key}
                        style={[
                          styles.printContentButton,
                          selectedPrintContent.includes(option.key) &&
                            styles.selectedPrintContent,
                        ]}
                        onPress={() => handlePrintContentToggle(option.key)}
                      >
                        <Text
                          style={[
                            styles.printContentText,
                            selectedPrintContent.includes(option.key) &&
                              styles.selectedPrintContentText,
                          ]}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Choose Scanner Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Choose Scanner</Text>
                  <View style={styles.scannerContainer}>
                    <TouchableOpacity
                      style={[
                        styles.scannerOption,
                        selectedScanner === "deviceCamera" &&
                          styles.selectedScanner,
                      ]}
                      onPress={() => setSelectedScanner("deviceCamera")}
                    >
                      <View style={styles.scannerIcon}>
                        <Ionicons
                          name="camera"
                          size={32}
                          color={
                            selectedScanner === "deviceCamera"
                              ? "#FFFFFF"
                              : "#666666"
                          }
                        />
                      </View>
                      <Text style={styles.scannerLabel}>Use Device Camera</Text>
                      <View
                        style={[
                          styles.radioButton,
                          selectedScanner === "deviceCamera" &&
                            styles.radioButtonSelected,
                        ]}
                      >
                        {selectedScanner === "deviceCamera" && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.scannerOption,
                        selectedScanner === "externalScanner" &&
                          styles.selectedScanner,
                      ]}
                      onPress={() => setSelectedScanner("externalScanner")}
                    >
                      <View style={styles.scannerIcon}>
                        <Ionicons
                          name="scan"
                          size={32}
                          color={
                            selectedScanner === "externalScanner"
                              ? "#FFFFFF"
                              : "#666666"
                          }
                        />
                      </View>
                      <Text style={styles.scannerLabel}>
                        Use External Scanner
                      </Text>
                      <View
                        style={[
                          styles.radioButton,
                          selectedScanner === "externalScanner" &&
                            styles.radioButtonSelected,
                        ]}
                      >
                        {selectedScanner === "externalScanner" && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Print Template Section */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Print Template</Text>
                  <View style={styles.templateContainer}>
                    <TouchableOpacity
                      style={[
                        styles.templateOption,
                        selectedPrintTemplate === "tagStock" &&
                          styles.selectedTemplate,
                      ]}
                      onPress={() => handlePrintTemplateSelect("tagStock")}
                    >
                      <View style={styles.templateIcon}>
                        <Image
                          source={require("@/assets/images/tag.png")}
                          style={styles.templateImage}
                          resizeMode="contain"
                        />
                      </View>
                      <Text style={styles.templateLabel}>Tag Stock</Text>
                      <View
                        style={[
                          styles.radioButton,
                          selectedPrintTemplate === "tagStock" &&
                            styles.radioButtonSelected,
                        ]}
                      >
                        {selectedPrintTemplate === "tagStock" && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.templateOption,
                        selectedPrintTemplate === "wristbandLabel" &&
                          styles.selectedTemplate,
                      ]}
                      onPress={() =>
                        handlePrintTemplateSelect("wristbandLabel")
                      }
                    >
                      <View style={styles.templateIcon}>
                        <Image
                          source={require("@/assets/images/whristband.png")}
                          style={styles.templateImage}
                          resizeMode="contain"
                        />
                      </View>
                      <Text style={styles.templateLabel}>Wristband Label</Text>
                      <View
                        style={[
                          styles.radioButton,
                          selectedPrintTemplate === "wristbandLabel" &&
                            styles.radioButtonSelected,
                        ]}
                      >
                        {selectedPrintTemplate === "wristbandLabel" && (
                          <View style={styles.radioButtonInner} />
                        )}
                      </View>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Print/Validate Button */}
                <TouchableOpacity
                  style={[
                    styles.validateButton,
                    (selectedPrintContent.length === 0 ||
                      !selectedPrintTemplate ||
                      (selectedScanner === "externalScanner" &&
                        !connectedDevice)) &&
                      styles.validateButtonDisabled,
                  ]}
                  onPress={handleValidateTickets}
                  disabled={
                    selectedPrintContent.length === 0 ||
                    !selectedPrintTemplate ||
                    (selectedScanner === "externalScanner" && !connectedDevice)
                  }
                >
                  <Image
                    source={require("@/assets/images/anicon.png")}
                    style={[
                      styles.validateButtonIcon,
                      { tintColor: "#151515" },
                    ]}
                    resizeMode="contain"
                  />
                  <Text style={styles.validateButtonText}>
                    {connectedDevice
                      ? "Start Validation"
                      : "Connect Device to Start"}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <EventAnalytics
                eventId={event.id}
                eventTitle={event.title}
                activeAnalyticsTab={activeAnalyticsTab}
              />
            )}
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </AuthGuard>
  );
}

export default EventDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingTop: 30,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: padding.large,
    paddingVertical: padding.medium,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  backButton: {
    padding: padding.small,
  },
  title: {
    fontSize: flexFontSize(18, true),
    fontWeight: "600",
    color: "#000000",
    flex: 1,
    textAlign: "center",
    fontFamily: FontFamily.medium,
  },
  placeholder: {
    width: 40,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: padding.small,
    paddingVertical: padding.medium,
    gap: margin.small,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: padding.small,
    borderRadius: 26,
    backgroundColor: "#F2F2F2",
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#15302B",
  },
  tabText: {
    fontSize: flexFontSize(12, true),
    fontWeight: "600",
    color: "#666666",
    fontFamily: FontFamily.medium,
  },
  activeTabText: {
    color: "#FFFFFF",
  },
  tabContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: margin.small,
  },
  tabIcon: {
    width: 20,
    height: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: padding.small,
    paddingVertical: padding.small,
    marginHorizontal: margin.small,
    backgroundColor: "#F2F2F2",
    borderRadius: borderRadius.large,
  },
  contentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: borderRadius.large,
    padding: padding.small,
    marginBottom: margin.small,
    minHeight: 400,
  },
  sectionHeader: {
    borderBottomWidth: 1,
    borderBottomColor: "#E6E6E6",
    paddingTop: padding.small,
    marginBottom: margin.small,
  },
  section: {
    marginBottom: margin.large,
  },
  sectionTitle: {
    fontSize: flexFontSize(12, true),
    fontWeight: "800",
    color: "#151515",
    marginBottom: margin.medium,
    fontFamily: FontFamily.bold,
  },
  printContentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: margin.small,
  },
  printContentButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: borderRadius.medium,
    backgroundColor: "#F2F2F2",
    borderColor: "#E0E0E0",
  },
  selectedPrintContent: {
    backgroundColor: "#034230",
    borderColor: "#034230",
  },
  printContentText: {
    fontSize: flexFontSize(12, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
  },
  selectedPrintContentText: {
    color: "#FFFFFF",
  },
  templateContainer: {
    flexDirection: "row",
    gap: margin.large,
  },
  scannerContainer: {
    flexDirection: "row",
    gap: margin.large,
  },
  scannerOption: {
    flex: 1,
    alignItems: "center",
    padding: padding.small,
    borderRadius: borderRadius.medium,
    borderColor: "#E0E0E0",
  },
  selectedScanner: {
    borderColor: "#034230",
    backgroundColor: "#F0F8F5",
  },
  scannerIcon: {
    marginBottom: margin.small,
  },
  scannerLabel: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#000000",
    marginBottom: margin.small,
    textAlign: "center",
    fontFamily: FontFamily.medium,
  },
  templateOption: {
    flex: 1,
    alignItems: "center",
    padding: padding.small,
    borderRadius: borderRadius.medium,
    borderColor: "#E0E0E0",
  },
  selectedTemplate: {
    borderColor: "#034230",
    backgroundColor: "#F0F8F5",
  },
  templateIcon: {
    marginBottom: margin.small,
  },
  templateImage: {
    width: 80,
    height: 80,
  },
  templateLabel: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#000000",
    marginBottom: margin.small,
    textAlign: "center",
    fontFamily: FontFamily.medium,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#E0E0E0",
    justifyContent: "center",
    alignItems: "center",
  },
  radioButtonSelected: {
    borderColor: "#034230",
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#034230",
  },
  validateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5B645",
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginBottom: 10,
    borderRadius: 36,
    marginTop: margin.large,
    gap: margin.small,
  },
  validateButtonText: {
    fontSize: flexFontSize(16, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  validateButtonIcon: {
    width: 24,
    height: 24,
  },
  validateButtonDisabled: {
    opacity: 0.5,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: padding.large,
  },
  errorText: {
    fontSize: flexFontSize(18, true),
    color: "#666666",
    marginBottom: margin.large,
    fontFamily: FontFamily.regular,
  },
  backButtonText: {
    fontSize: flexFontSize(16, true),
    color: "#034230",
    fontWeight: "600",
    fontFamily: FontFamily.medium,
  },
  connectContainer: {
    paddingHorizontal: padding.large,
    paddingVertical: padding.medium,
    backgroundColor: "#FFFFFF",
    alignItems: "flex-start",
  },
  connectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#F2F2F2",
    paddingVertical: 6,
    paddingHorizontal: 18,
    borderRadius: 36,
    gap: margin.small,
  },
  connectedButton: {
    backgroundColor: "#F2F2F2",
  },
  connectButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  connectedButtonText: {
    color: "#151515",
  },
  disconnectButton: {
    padding: padding.small,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: borderRadius.large,
    borderTopRightRadius: borderRadius.large,
    padding: padding.large,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: margin.medium,
    borderBottomWidth: 1,
    borderBottomColor: "#E6e6e6",
  },
  modalTitle: {
    fontSize: flexFontSize(18, true),
    fontWeight: "700",
    color: "#151515",
    fontFamily: FontFamily.bold,
    marginBottom: margin.small,
  },
  modalHeaderButtons: {
    flexDirection: "row",
    gap: margin.small,
  },
  refreshButton: {
    padding: padding.small,
  },
  closeButton: {
    padding: padding.small,
  },
  searchingContainer: {
    alignItems: "center",
    marginBottom: margin.medium,
  },
  searchingText: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
  },
  debugText: {
    fontSize: flexFontSize(12, true),
    color: "#9D9D9D",
    fontFamily: FontFamily.regular,
  },
  deviceList: {
    width: "100%",
    maxHeight: 280,
  },
  deviceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E6E6E6",
  },
  deviceInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  deviceTypeText: {
    fontSize: flexFontSize(12, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  deviceDetails: {
    marginLeft: margin.small,
  },
  deviceName: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  deviceId: {
    fontSize: flexFontSize(12, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
  },
  deviceRssi: {
    fontSize: flexFontSize(12, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
  },
  deviceConnectable: {
    fontSize: flexFontSize(12, true),
    color: "#1D8B28",
    fontFamily: FontFamily.medium,
  },
  connectDeviceButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: borderRadius.medium,
    backgroundColor: "#EEEEEE",
  },
  connectDeviceButtonDisabled: {
    backgroundColor: "#E0E0E0",
    borderColor: "#E0E0E0",
  },
  connectDeviceButtonText: {
    fontSize: flexFontSize(12, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  connectDeviceButtonTextDisabled: {
    color: "#9D9D9D",
  },
  noDevicesContainer: {
    alignItems: "center",
    paddingVertical: padding.large,
  },
  noDevicesText: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
  },
  noDevicesSubtext: {
    fontSize: flexFontSize(14, true),
    color: "#9D9D9D",
    fontFamily: FontFamily.regular,
    marginTop: margin.small,
  },
  errorMessageContainer: {
    backgroundColor: "#FFE0E0",
    borderRadius: borderRadius.medium,
    padding: padding.medium,
    marginBottom: margin.medium,
    alignItems: "center",
  },
  errorMessageText: {
    fontSize: flexFontSize(14, true),
    color: "#FF4810",
    fontFamily: FontFamily.regular,
    textAlign: "center",
  },
  analyticsTabsContainer: {
    paddingHorizontal: 10,
    backgroundColor: "#FFFFFF",
    alignItems: "flex-start",
  },
  analyticsTabs: {
    flexDirection: "row",
    borderRadius: borderRadius.medium,
    borderColor: "#E0E0E0",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  analyticsTab: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginHorizontal: 2,
    borderRadius: borderRadius.medium,
    backgroundColor: "#F2F2F2",
    borderColor: "#E0E0E0",
  },
  activeAnalyticsTab: {
    backgroundColor: "#15302B",
    borderColor: "#15302B",
  },
  analyticsTabText: {
    fontSize: flexFontSize(12, true),
    fontWeight: "600",
    color: "#666666",
    fontFamily: FontFamily.medium,
  },
  activeAnalyticsTabText: {
    color: "#FFFFFF",
  },
  registeredUsersHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: padding.small,
    paddingVertical: padding.medium,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    borderRadius: borderRadius.medium,
    marginHorizontal: margin.small,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: flexFontSize(16, true),
    fontWeight: "700",
    color: "#151515",
    fontFamily: FontFamily.bold,
  },
  headerSubtitle: {
    fontSize: flexFontSize(12, true),
    color: "#666666",
    fontFamily: FontFamily.regular,
    marginTop: margin.small,
  },
  exportButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: borderRadius.medium,
    backgroundColor: "#F2F2F2",
    borderColor: "#E0E0E0",
  },
  exportButtonText: {
    fontSize: flexFontSize(12, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  validatedUsersHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: padding.small,
    paddingVertical: padding.medium,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    borderRadius: borderRadius.medium,
    marginHorizontal: margin.small,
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
});
