// import AlreadyValidatedModal from "@/components/AlreadyValidatedModal";
// import ValidationResultModal from "@/components/ValidationResultModal";
// import { FontFamily } from "@/constants/GlobalStyles";
// import bluetoothService from "@/services/BluetoothService";
// import qrScanningService from "@/services/QRScanningService";
// import { store } from "@/store";
// import {
//   borderRadius,
//   flexFontSize,
//   margin,
//   padding,
// } from "@/utils/responsive";
// import { Ionicons } from "@expo/vector-icons";
// import { encode } from "base-64";
// import { Camera, CameraView } from "expo-camera";
// import { router, useLocalSearchParams } from "expo-router";
// import { useEffect, useRef, useState } from "react";
// import {
//   Alert,
//   Animated,
//   AppState,
//   DeviceEventEmitter,
//   EmitterSubscription,
//   SafeAreaView,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";

// export default function ValidateScreen() {
//   const {
//     eventId,
//     eventTitle,
//     scannerType,
//     printContent,
//     printTemplate,
//     connectedDeviceId,
//     connectedDeviceName,
//   } = useLocalSearchParams<{
//     eventId: string;
//     eventTitle: string;
//     scannerType: "deviceCamera" | "externalScanner";
//     printContent: string;
//     printTemplate: string;
//     connectedDeviceId: string;
//     connectedDeviceName: string;
//   }>();

//   const [ticketCode, setTicketCode] = useState("");
//   const [isValidating, setIsValidating] = useState(false);
//   const [showResultModal, setShowResultModal] = useState(false);
//   const [showAlreadyValidatedModal, setShowAlreadyValidatedModal] =
//     useState(false);
//   const [flashMode, setFlashMode] = useState<"off" | "on">("off");
//   const cameraRef = useRef<CameraView>(null);
//   const [hasPermission, setHasPermission] = useState<boolean | null>(null);
//   const [isPrinting, setIsPrinting] = useState(false);
//   const [validationResult, setValidationResult] = useState<any>(null);
//   const [alreadyValidatedData, setAlreadyValidatedData] = useState<any>(null);
//   const isProcessingScan = useRef(false);
//   const ticketInputRef = useRef<TextInput>(null);
//   const appState = useRef(AppState.currentState);
//   const usbEventListener = useRef<EmitterSubscription | null>(null);

//   const scanAnimation = useRef(new Animated.Value(0)).current;
//   const pulseAnimation = useRef(new Animated.Value(1)).current;
//   const scanInstructionAnim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     const subscription = AppState.addEventListener("change", (nextAppState) => {
//       if (
//         appState.current.match(/inactive|background/) &&
//         nextAppState === "active"
//       ) {
//         console.log("App has come to the foreground, refocusing input");
//         ticketInputRef.current?.focus();
//       }
//       appState.current = nextAppState;
//     });

//     if (scannerType === "deviceCamera") {
//       (async () => {
//         const { status } = await Camera.requestCameraPermissionsAsync();
//         setHasPermission(status === "granted");
//       })();
//     } else if (scannerType === "externalScanner") {
//       console.log("🔧 Setting up external scanner mode");
//       initializeUsbScanner();
//       ticketInputRef.current?.focus();
//     }

//     return () => {
//       subscription.remove();
//       if (usbEventListener.current) usbEventListener.current.remove();
//       if (cameraRef.current) cameraRef.current.pausePreview();
//     };
//   }, [scannerType]);

//   useEffect(() => {
//     if (hasPermission && scannerType === "deviceCamera") startScanAnimations();
//     if (scannerType === "externalScanner") startScanInstructionAnimation();
//   }, [hasPermission, scannerType]);

//   const initializeUsbScanner = async () => {
//     try {
//       const { NativeModules } = require("react-native");
//       const { UsbScannerModule } = NativeModules;
//       if (UsbScannerModule) {
//         await UsbScannerModule.initialize();
//         usbEventListener.current = DeviceEventEmitter.addListener(
//           "usbDataReceived",
//           (event) => {
//             if (event.data && !isProcessingScan.current) {
//               isProcessingScan.current = true;
//               handleAutoValidate(event.data).finally(() => {
//                 isProcessingScan.current = false;
//               });
//             }
//           }
//         );
//         await UsbScannerModule.findScannerDevice();
//         await UsbScannerModule.requestPermission();
//         await UsbScannerModule.connectDevice();
//       } else {
//         console.warn(
//           "USB scanner module not available. Falling back to HID (keyboard) mode."
//         );
//       }
//     } catch (error) {
//       console.error("Error initializing USB scanner:", error);
//     }
//   };

//   const startScanAnimations = () => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(scanAnimation, {
//           toValue: 1,
//           duration: 2000,
//           useNativeDriver: false,
//         }),
//         Animated.timing(scanAnimation, {
//           toValue: 0,
//           duration: 2000,
//           useNativeDriver: false,
//         }),
//       ])
//     ).start();
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(pulseAnimation, {
//           toValue: 1.2,
//           duration: 1000,
//           useNativeDriver: false,
//         }),
//         Animated.timing(pulseAnimation, {
//           toValue: 1,
//           duration: 1000,
//           useNativeDriver: false,
//         }),
//       ])
//     ).start();
//   };

//   const startScanInstructionAnimation = () => {
//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(scanInstructionAnim, {
//           toValue: 1,
//           duration: 1500,
//           useNativeDriver: true,
//         }),
//         Animated.timing(scanInstructionAnim, {
//           toValue: 0,
//           duration: 1500,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   };

//   const handleValidate = async (codeToValidate: string): Promise<void> => {
//     if (isValidating || !codeToValidate || !codeToValidate.trim()) {
//       if (!isValidating) {
//         Alert.alert("Error", "Please scan a valid ticket code.");
//       }
//       return;
//     }

//     setIsValidating(true);
//     if (connectedDeviceId) setIsPrinting(true);

//     try {
//       // --- NEW: URL Normalization for External Scanner ---
//       // The external scanner can send keys in UPPERCASE and add spaces. We fix that here.
//       let correctedUrl = codeToValidate;
//       if (scannerType === "externalScanner") {
//         correctedUrl = correctedUrl
//           .replace(/\s/g, "") // Remove all spaces
//           .replace(/CHECKIN/gi, "checkin") // convert 'CHECKIN' to 'checkin'
//           .replace(/ATTENDEEID/gi, "attendeeId") // convert 'ATTENDEEID' to 'attendeeId'
//           .replace(/EVENTID/gi, "eventId"); // convert 'EVENTID' to 'eventId'
//         console.log("🔧 Corrected URL for backend:", correctedUrl);
//       }
//       // --- End of new code ---

//       console.log("🔍 Validating raw scanned data:", correctedUrl);

//       const state = store.getState() as any;
//       const accessToken = state.auth.accessToken;

//       // We now use the `correctedUrl` to call the service
//       const scanResult = await qrScanningService.scanQRCode(
//         correctedUrl,
//         accessToken
//       );

//       if (scanResult.success && scanResult.data) {
//         setValidationResult(scanResult.data);
//         if (scanResult.message?.includes("already validated")) {
//           setAlreadyValidatedData(scanResult.data);
//           setShowAlreadyValidatedModal(true);
//         } else {
//           setShowResultModal(true);
//         }

//         if (connectedDeviceId && printContent && printTemplate) {
//           const codeToPrint =
//             scanResult.data.attendee?.ticket_code ||
//             scanResult.data.attendee?.id ||
//             correctedUrl;
//           await handleAutoPrint(codeToPrint, scanResult.data.attendee);
//         }
//       } else {
//         Alert.alert(
//           "Validation Failed",
//           scanResult.message || scanResult.error || "Failed to validate ticket",
//           [{ text: "OK" }]
//         );
//       }
//     } catch (error) {
//       console.error("Validation error:", error);
//       Alert.alert("Error", "An error occurred. Please try again.");
//     } finally {
//       setIsValidating(false);
//       setIsPrinting(false);
//       setTicketCode("");
//       if (scannerType === "externalScanner") ticketInputRef.current?.focus();
//     }
//   };

//   const handleAutoValidate = async (scannedData: string): Promise<void> => {
//     await handleValidate(scannedData);
//   };

//   const handleManualValidate = () => handleValidate(ticketCode);

//   const handleCloseResultModal = () => {
//     setShowResultModal(false);
//     setValidationResult(null);
//     setTicketCode("");
//     setIsValidating(false);
//     if (cameraRef.current) cameraRef.current.resumePreview();
//   };

//   const handleCloseAlreadyValidatedModal = () => {
//     setShowAlreadyValidatedModal(false);
//     setAlreadyValidatedData(null);
//     setTicketCode("");
//     setIsValidating(false);
//     if (cameraRef.current) cameraRef.current.resumePreview();
//   };

//   const handleAutoPrint = async (scannedData: string, attendeeData?: any) => {
//     if (!connectedDeviceId) {
//       console.log("No Bluetooth device connected for printing");
//       return;
//     }
//     const printData = generatePrintData(scannedData, attendeeData);
//     const printSuccess = await sendPrintCommand(printData);
//     if (printSuccess)
//       console.log(`Successfully printed to ${connectedDeviceName}`);
//     else console.log("Failed to print. Please check your device connection.");
//   };

//   const generatePrintData = (scannedData: string, attendeeData?: any) => {
//     const data: any = {
//       template: printTemplate,
//       scannerType,
//       content: {},
//       event: { title: eventTitle, id: eventId },
//       scannedData,
//       timestamp: new Date().toISOString(),
//     };
//     const selectedContent = printContent ? JSON.parse(printContent) : [];
//     selectedContent.forEach((contentType: string) => {
//       switch (contentType) {
//         case "name":
//           data.content.name = attendeeData?.name || "Attendee Name";
//           break;
//         case "eventName":
//           data.content.eventName = eventTitle;
//           break;
//         case "qrCode":
//           data.content.qrCode = generateQRCode(scannedData);
//           break;
//         case "verified":
//           data.content.verified = "VERIFIED";
//           break;
//         case "validated":
//           data.content.validated = "VALIDATED";
//           break;
//       }
//     });
//     return data;
//   };

//   const sendPrintCommand = async (printData: any): Promise<boolean> => {
//     try {
//       const escPosCommands = generateEscPosCommands(printData);
//       const encodedCommands = encode(escPosCommands);
//       return connectedDeviceId
//         ? await bluetoothService.writeCharacteristic(
//             connectedDeviceId,
//             encodedCommands
//           )
//         : false;
//     } catch (error) {
//       console.error("Error sending print command:", error);
//       return false;
//     }
//   };

//   const generateEscPosCommands = (printData: any): string => {
//     let commands = "\x1B\x40\x1B\x61\x01\n\n\n\n\n";
//     if (printData.content.eventName)
//       commands +=
//         "\x1B\x21\x30" +
//         printData.content.eventName.split("").join("\n") +
//         "\x1B\x21\x00";
//     if (printData.content.name)
//       commands +=
//         "\x1B\x21\x30" +
//         printData.content.name.split("").join("\n") +
//         "\x1B\x21\x00";
//     commands += "\n\n\n\n\n\n\n\n\n\n";
//     if (printData.content.validated)
//       commands +=
//         "\x1B\x21\x30" +
//         printData.content.validated.split("").join("\n") +
//         "\x1B\x21\x00";
//     commands += "\n\n\n\n\n\n\n\n\n\n\n\n";
//     if (printData.content.qrCode)
//       commands +=
//         "\x1B\x21\x30" +
//         printData.content.qrCode.split("").join("\n") +
//         "\x1B\x21\x00";
//     if (printData.content.verified)
//       commands +=
//         "\x1B\x21\x30" +
//         printData.content.verified.split("").join("\n") +
//         "\x1B\x21\x00";
//     return (
//       commands +
//       "\x1B\x61\x01\x1B\x21\x00Event Ticket\nEvent Ticket\nValid Entry\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\x1D\x56\x42\x03"
//     );
//   };

//   const generateQRCode = (data: string): string => data;
//   const toggleFlash = () => setFlashMode(flashMode === "on" ? "off" : "on");

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => router.back()}
//           style={styles.backButton}
//         >
//           <Ionicons name="arrow-back" size={24} color="#000000" />
//         </TouchableOpacity>
//         <Text style={styles.title} numberOfLines={1}>
//           {eventTitle}
//         </Text>
//         <View style={styles.placeholder} />
//       </View>

//       <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
//         <Text style={styles.instructions}>
//           {scannerType === "deviceCamera"
//             ? "Scan QR code or enter ticket code"
//             : "Use external scanner or enter ticket code"}
//         </Text>

//         {(isValidating || isPrinting) && (
//           <View style={styles.statusContainer}>
//             {isValidating && (
//               <Text style={styles.statusText}>Validating ticket...</Text>
//             )}
//             {isPrinting && (
//               <Text style={styles.statusText}>
//                 Printing to {connectedDeviceName}...
//               </Text>
//             )}
//           </View>
//         )}

//         <View style={styles.searchSection}>
//           <View style={styles.searchContainer}>
//             <TextInput
//               ref={ticketInputRef}
//               style={styles.searchInput}
//               placeholder="Enter ticket code"
//               placeholderTextColor="#BFBFBF"
//               value={ticketCode}
//               onChangeText={setTicketCode}
//               onSubmitEditing={() => {
//                 if (
//                   scannerType === "externalScanner" &&
//                   ticketCode.trim() &&
//                   !isProcessingScan.current
//                 ) {
//                   isProcessingScan.current = true;
//                   handleAutoValidate(ticketCode.trim()).finally(() => {
//                     isProcessingScan.current = false;
//                   });
//                 }
//               }}
//               autoCapitalize="characters"
//               autoCorrect={false}
//               editable={!isValidating}
//               autoFocus={scannerType === "externalScanner"}
//               returnKeyType="done"
//               blurOnSubmit={false}
//             />
//             <TouchableOpacity
//               style={[
//                 styles.validateButton,
//                 isValidating && styles.validateButtonDisabled,
//               ]}
//               onPress={handleManualValidate}
//               disabled={isValidating}
//               activeOpacity={0.8}
//             >
//               <Text style={styles.validateButtonText}>Validate</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {scannerType === "deviceCamera" ? (
//           <View style={styles.cameraSection}>
//             {hasPermission === null && (
//               <Text style={styles.cameraText}>
//                 Requesting camera permission...
//               </Text>
//             )}
//             {hasPermission === false && (
//               <Text style={styles.cameraText}>No access to camera</Text>
//             )}
//             {hasPermission === true && (
//               <CameraView
//                 ref={cameraRef}
//                 style={styles.camera}
//                 facing="back"
//                 enableTorch={flashMode === "on"}
//                 barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
//                 onBarcodeScanned={
//                   isValidating || isProcessingScan.current
//                     ? undefined
//                     : ({ data }) => {
//                         if (isProcessingScan.current) return;
//                         isProcessingScan.current = true;
//                         handleAutoValidate(data).finally(() => {
//                           isProcessingScan.current = false;
//                           if (cameraRef.current)
//                             cameraRef.current.pausePreview();
//                         });
//                       }
//                 }
//               >
//                 <View style={styles.cameraOverlay}>
//                   <View style={styles.scanFrame}>
//                     <Animated.View
//                       style={[
//                         styles.corner,
//                         styles.topLeft,
//                         { transform: [{ scale: pulseAnimation }] },
//                       ]}
//                     />
//                     <Animated.View
//                       style={[
//                         styles.corner,
//                         styles.topRight,
//                         { transform: [{ scale: pulseAnimation }] },
//                       ]}
//                     />
//                     <Animated.View
//                       style={[
//                         styles.corner,
//                         styles.bottomLeft,
//                         { transform: [{ scale: pulseAnimation }] },
//                       ]}
//                     />
//                     <Animated.View
//                       style={[
//                         styles.corner,
//                         styles.bottomRight,
//                         { transform: [{ scale: pulseAnimation }] },
//                       ]}
//                     />
//                     <Animated.View
//                       style={{
//                         ...styles.scanLine,
//                         top: scanAnimation.interpolate({
//                           inputRange: [0, 1],
//                           outputRange: [0, 200],
//                         }),
//                       }}
//                     />
//                   </View>
//                   <TouchableOpacity
//                     style={styles.flashButton}
//                     onPress={toggleFlash}
//                   >
//                     <Ionicons
//                       name={flashMode === "on" ? "flash" : "flash-off"}
//                       size={24}
//                       color="#FFFFFF"
//                     />
//                   </TouchableOpacity>
//                 </View>
//               </CameraView>
//             )}
//           </View>
//         ) : (
//           <View style={styles.externalScannerSection}>
//             <View style={styles.scannerFolder}>
//               <Text style={styles.scannerInstructions}>
//                 External scanner mode - Manual entry available
//               </Text>
//               {connectedDeviceName && (
//                 <Text style={styles.scannerStatus}>
//                   ✓ Printing enabled for {connectedDeviceName}
//                 </Text>
//               )}
//               <Text style={[styles.scannerStatus, { color: "#f5b645" }]}>
//                 💡 Enter QR codes manually in the input field above
//               </Text>
//             </View>
//             <View style={styles.scanInstructionContainer}>
//               <Animated.Image
//                 source={require("../../../assets/images/scan.png")}
//                 style={[
//                   styles.scanInstructionImage,
//                   {
//                     opacity: scanInstructionAnim.interpolate({
//                       inputRange: [0, 1],
//                       outputRange: [0.6, 1],
//                     }),
//                     transform: [
//                       {
//                         scale: scanInstructionAnim.interpolate({
//                           inputRange: [0, 1],
//                           outputRange: [1, 1.1],
//                         }),
//                       },
//                     ],
//                   },
//                 ]}
//                 resizeMode="contain"
//               />
//             </View>
//           </View>
//         )}
//       </ScrollView>

//       <ValidationResultModal
//         visible={showResultModal}
//         onClose={handleCloseResultModal}
//         eventTitle={eventTitle || ""}
//         validationResult={validationResult}
//       />
//       <AlreadyValidatedModal
//         visible={showAlreadyValidatedModal}
//         onClose={handleCloseAlreadyValidatedModal}
//         eventTitle={eventTitle || ""}
//         attendeeName={alreadyValidatedData?.attendee?.name || ""}
//         validationTime={alreadyValidatedData?.validation_time}
//       />
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#FFFFFF" },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: padding.large,
//     paddingVertical: padding.medium,
//     marginTop: margin.large,
//     backgroundColor: "#FFFFFF",
//     borderBottomWidth: 1,
//     borderBottomColor: "#F0F0F0",
//   },
//   backButton: { padding: padding.small },
//   title: {
//     fontSize: flexFontSize(18, true),
//     fontWeight: "600",
//     color: "#000000",
//     flex: 1,
//     textAlign: "center",
//     fontFamily: FontFamily.medium,
//   },
//   placeholder: { width: 40 },
//   content: {
//     flex: 1,
//     paddingHorizontal: padding.large,
//     paddingTop: padding.large,
//   },
//   instructions: {
//     fontSize: flexFontSize(16, true),
//     color: "#000000",
//     marginBottom: margin.large,
//     fontFamily: FontFamily.regular,
//     textAlign: "center",
//   },
//   searchSection: {
//     borderRadius: 30,
//     backgroundColor: "#F2F2F2",
//     marginBottom: margin.large,
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#EEEEEE",
//     borderRadius: borderRadius.large,
//     paddingHorizontal: padding.small,
//     borderWidth: 1,
//     borderColor: "#E6E6E6",
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: flexFontSize(14, true),
//     color: "#151515",
//     fontFamily: FontFamily.regular,
//     paddingVertical: padding.medium,
//     paddingHorizontal: padding.small,
//   },
//   validateButton: {
//     backgroundColor: "#f5b645",
//     borderRadius: borderRadius.medium,
//     paddingHorizontal: padding.medium,
//     paddingVertical: padding.small,
//     alignItems: "center",
//   },
//   validateButtonDisabled: { opacity: 0.5 },
//   validateButtonText: {
//     fontSize: flexFontSize(14, true),
//     fontWeight: "500",
//     color: "#151515",
//     fontFamily: FontFamily.medium,
//   },
//   cameraSection: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 70,
//     borderRadius: borderRadius.large,
//   },
//   cameraText: {
//     fontSize: flexFontSize(16, true),
//     color: "#666666",
//     textAlign: "center",
//     fontFamily: FontFamily.regular,
//   },
//   camera: { flex: 1 },
//   cameraOverlay: { flex: 1, justifyContent: "center", alignItems: "center" },
//   scanFrame: { width: 200, height: 200 },
//   corner: {
//     position: "absolute",
//     width: 30,
//     height: 30,
//     borderColor: "#FFFFFF",
//     borderWidth: 3,
//   },
//   topLeft: {
//     top: 0,
//     left: 0,
//     borderTopWidth: 3,
//     borderLeftWidth: 3,
//     borderBottomWidth: 0,
//     borderRightWidth: 0,
//     borderTopLeftRadius: 8,
//   },
//   topRight: {
//     top: 0,
//     right: 0,
//     borderTopWidth: 3,
//     borderRightWidth: 3,
//     borderBottomWidth: 0,
//     borderLeftWidth: 0,
//     borderTopRightRadius: 8,
//   },
//   bottomLeft: {
//     bottom: 0,
//     left: 0,
//     borderBottomWidth: 3,
//     borderLeftWidth: 3,
//     borderTopWidth: 0,
//     borderRightWidth: 0,
//     borderBottomLeftRadius: 8,
//   },
//   bottomRight: {
//     bottom: 0,
//     right: 0,
//     borderBottomWidth: 3,
//     borderRightWidth: 3,
//     borderTopWidth: 0,
//     borderLeftWidth: 0,
//     borderBottomRightRadius: 8,
//   },
//   scanLine: {
//     position: "absolute",
//     left: 0,
//     right: 0,
//     height: 2,
//     backgroundColor: "#00FF00",
//     opacity: 0.8,
//     shadowColor: "#00FF00",
//     shadowOffset: { width: 0, height: 0 },
//     shadowOpacity: 0.8,
//     shadowRadius: 4,
//   },
//   flashButton: {
//     position: "absolute",
//     top: 20,
//     right: 20,
//     backgroundColor: "rgba(0, 0, 0, 0.5)",
//     borderRadius: 20,
//     padding: padding.small,
//   },
//   externalScannerSection: {
//     flex: 1,
//     backgroundColor: "#F2F2F2",
//     borderRadius: borderRadius.large,
//     padding: padding.small,
//     marginBottom: 30,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   scannerFolder: { alignItems: "center" },
//   scannerInstructions: {
//     fontSize: flexFontSize(16, true),
//     fontWeight: "700",
//     color: "#000000",
//     textAlign: "center",
//     marginBottom: margin.small,
//     fontFamily: FontFamily.medium,
//     paddingHorizontal: 20,
//   },
//   scannerStatus: {
//     fontSize: flexFontSize(14, true),
//     fontWeight: "600",
//     color: "#034230",
//     textAlign: "center",
//     fontFamily: FontFamily.medium,
//     paddingHorizontal: 20,
//   },
//   scanInstructionContainer: { alignItems: "center", marginTop: margin.large },
//   scanInstructionImage: { width: 200, height: 200, opacity: 0.8 },
//   statusContainer: {
//     marginBottom: margin.medium,
//     paddingHorizontal: padding.small,
//   },
//   statusText: {
//     fontSize: flexFontSize(14, true),
//     color: "#034230",
//     fontFamily: FontFamily.medium,
//     textAlign: "center",
//     backgroundColor: "#F0F8F5",
//     padding: padding.small,
//     borderRadius: borderRadius.medium,
//   },
// });

// ValidateScreen.tsx
// ValidateScreen.tsx

import AlreadyValidatedModal from "@/components/AlreadyValidatedModal";
import ValidationResultModal from "@/components/ValidationResultModal";
import { FontFamily } from "@/constants/GlobalStyles";
import bluetoothService from "@/services/BluetoothService";
import qrScanningService from "@/services/QRScanningService";
import { store } from "@/store";
import {
  borderRadius,
  flexFontSize,
  margin,
  padding,
} from "@/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import { encode } from "base-64";
import { Camera, CameraView } from "expo-camera";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  AppState,
  DeviceEventEmitter,
  EmitterSubscription,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ValidateScreen() {
  const {
    eventId,
    eventTitle,
    scannerType,
    printContent,
    printTemplate,
    connectedDeviceId,
    connectedDeviceName,
  } = useLocalSearchParams<{
    eventId: string;
    eventTitle: string;
    scannerType: "deviceCamera" | "externalScanner";
    printContent: string;
    printTemplate: string;
    connectedDeviceId: string;
    connectedDeviceName: string;
  }>();

  const [ticketCode, setTicketCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [showAlreadyValidatedModal, setShowAlreadyValidatedModal] =
    useState(false);
  const [flashMode, setFlashMode] = useState<"off" | "on">("off");
  const cameraRef = useRef<CameraView>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [alreadyValidatedData, setAlreadyValidatedData] = useState<any>(null);
  const isProcessingScan = useRef(false);
  const ticketInputRef = useRef<TextInput>(null);
  const appState = useRef(AppState.currentState);
  const usbEventListener = useRef<EmitterSubscription | null>(null);

  const scanAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(1)).current;
  const scanInstructionAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        if (scannerType === "externalScanner") {
          ticketInputRef.current?.focus();
        }
      }
      appState.current = nextAppState;
    });

    if (scannerType === "deviceCamera") {
      (async () => {
        const { status } = await Camera.requestCameraPermissionsAsync();
        setHasPermission(status === "granted");
      })();
    } else if (scannerType === "externalScanner") {
      initializeUsbScanner();
      ticketInputRef.current?.focus();
    }

    return () => {
      subscription.remove();
      usbEventListener.current?.remove();
      cameraRef.current?.pausePreview();
    };
  }, [scannerType]);

  useEffect(() => {
    if (hasPermission && scannerType === "deviceCamera") startScanAnimations();
    if (scannerType === "externalScanner") startScanInstructionAnimation();
  }, [hasPermission, scannerType]);

  const initializeUsbScanner = async () => {
    try {
      const { NativeModules } = require("react-native");
      const { UsbScannerModule } = NativeModules;
      if (UsbScannerModule) {
        await UsbScannerModule.initialize();
        usbEventListener.current = DeviceEventEmitter.addListener(
          "usbDataReceived",
          (event) => {
            if (event.data && !isProcessingScan.current) {
              isProcessingScan.current = true;
              handleAutoValidate(event.data).finally(() => {
                isProcessingScan.current = false;
              });
            }
          }
        );
        await UsbScannerModule.findScannerDevice();
        await UsbScannerModule.requestPermission();
        await UsbScannerModule.connectDevice();
      } else {
        console.warn(
          "USB scanner module not available. Falling back to HID (keyboard) mode."
        );
      }
    } catch (error) {
      console.error("Error initializing USB scanner:", error);
    }
  };

  const startScanAnimations = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnimation, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(scanAnimation, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnimation, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnimation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  };

  const startScanInstructionAnimation = () => {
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
  };

  const handleValidate = async (codeToValidate: string): Promise<void> => {
    if (isValidating || !codeToValidate || !codeToValidate.trim()) {
      if (!isValidating) {
        Alert.alert("Error", "Please scan a valid ticket code.");
      }
      return;
    }

    setIsValidating(true);
    if (connectedDeviceId) setIsPrinting(true);

    try {
      let finalCodeToSend = codeToValidate;

      // Logic to fix the broken URL from the external scanner
      if (
        scannerType === "externalScanner" &&
        finalCodeToSend.startsWith("http")
      ) {
        try {
          const attendeeIdMatch = finalCodeToSend.match(
            /attendeeId=([0-9a-fA-F\-]+)/i
          );
          const extractedAttendeeId = attendeeIdMatch
            ? attendeeIdMatch[1]
            : null;

          if (extractedAttendeeId) {
            const rebuiltUrl = `https://kuepass.com/checkin?attendeeId=${extractedAttendeeId}&eventId=${eventId}`;
            console.log("🔧 Corrupted URL detected. Rebuilt URL:", rebuiltUrl);
            finalCodeToSend = rebuiltUrl;
          }
        } catch (e) {
          console.error("Could not parse or rebuild URL. Sending as is.", e);
        }
      }

      const state = store.getState() as any;
      const accessToken = state.auth.accessToken;

      const scanResult = await qrScanningService.scanQRCode(
        finalCodeToSend,
        accessToken
      );

      if (scanResult.success && scanResult.data) {
        setValidationResult(scanResult.data);
        if (scanResult.message?.includes("already validated")) {
          setAlreadyValidatedData(scanResult.data);
          setShowAlreadyValidatedModal(true);
        } else {
          setShowResultModal(true);
        }

        if (connectedDeviceId && printContent && printTemplate) {
          const codeToPrint =
            scanResult.data.attendee?.ticket_code ||
            scanResult.data.attendee?.id ||
            finalCodeToSend;
          await handleAutoPrint(codeToPrint, scanResult.data.attendee);
        }
      } else {
        Alert.alert(
          "Validation Failed",
          scanResult.message || scanResult.error || "Failed to validate ticket",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      console.error("Validation error:", error);
      Alert.alert("Error", "An error occurred. Please try again.");
    } finally {
      setIsValidating(false);
      setIsPrinting(false);
      setTicketCode("");
      if (scannerType === "externalScanner") ticketInputRef.current?.focus();
    }
  };

  const handleAutoValidate = async (scannedData: string): Promise<void> => {
    await handleValidate(scannedData);
  };

  const handleManualValidate = () => handleValidate(ticketCode);

  const handleCloseResultModal = () => {
    setShowResultModal(false);
    setValidationResult(null);
    setTicketCode("");
    setIsValidating(false);
    if (cameraRef.current) cameraRef.current.resumePreview();
  };

  const handleCloseAlreadyValidatedModal = () => {
    setShowAlreadyValidatedModal(false);
    setAlreadyValidatedData(null);
    setTicketCode("");
    setIsValidating(false);
    if (cameraRef.current) cameraRef.current.resumePreview();
  };

  const handleAutoPrint = async (scannedData: string, attendeeData?: any) => {
    if (!connectedDeviceId) {
      console.log("No Bluetooth device connected for printing");
      return;
    }
    const printData = generatePrintData(scannedData, attendeeData);
    const printSuccess = await sendPrintCommand(printData);
    if (printSuccess)
      console.log(`Successfully printed to ${connectedDeviceName}`);
    else console.log("Failed to print. Please check your device connection.");
  };

  const generatePrintData = (scannedData: string, attendeeData?: any) => {
    const data: any = {
      template: printTemplate,
      scannerType,
      content: {},
      event: { title: eventTitle, id: eventId },
      scannedData,
      timestamp: new Date().toISOString(),
    };
    const selectedContent = printContent ? JSON.parse(printContent) : [];
    selectedContent.forEach((contentType: string) => {
      switch (contentType) {
        case "name":
          data.content.name = attendeeData?.name || "Attendee Name";
          break;
        case "eventName":
          data.content.eventName = eventTitle;
          break;
        case "qrCode":
          data.content.qrCode = generateQRCode(scannedData);
          break;
        case "verified":
          data.content.verified = "VERIFIED";
          break;
        case "validated":
          data.content.validated = "VALIDATED";
          break;
      }
    });
    return data;
  };

  const sendPrintCommand = async (printData: any): Promise<boolean> => {
    try {
      const escPosCommands = generateEscPosCommands(printData);
      const encodedCommands = encode(escPosCommands);
      return connectedDeviceId
        ? await bluetoothService.writeCharacteristic(
            connectedDeviceId,
            encodedCommands
          )
        : false;
    } catch (error) {
      console.error("Error sending print command:", error);
      return false;
    }
  };

  const generateEscPosCommands = (printData: any): string => {
    let commands = "\x1B\x40\x1B\x61\x01\n\n\n\n\n\n";
    if (printData.content.eventName)
      commands +=
        "\x1B\x21\x30" +
        printData.content.eventName.split("").join("\n") +
        "\x1B\x21\x00";
    if (printData.content.name)
      commands +=
        "\x1B\x21\x30" +
        printData.content.name.split("").join("\n") +
        "\x1B\x21\x00";
    commands += "\n\n\n\n\n\n\n\n\n\n";
    if (printData.content.validated)
      commands +=
        "\x1B\x21\x30" +
        printData.content.validated.split("").join("\n") +
        "\x1B\x21\x00";
    commands += "\n\n\n\n\n\n\n\n\n\n\n\n";
    if (printData.content.qrCode)
      commands +=
        "\x1B\x21\x30" +
        printData.content.qrCode.split("").join("\n") +
        "\x1B\x21\x00";
    if (printData.content.verified)
      commands +=
        "\x1B\x21\x30" +
        printData.content.verified.split("").join("\n") +
        "\x1B\x21\x00";
    return (
      commands +
      "\x1B\x61\x01\x1B\x21\x00Event Ticket\nEvent Ticket\nValid Entry\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\x1D\x56\x42\x03"
    );
  };

  const generateQRCode = (data: string): string => data;
  const toggleFlash = () => setFlashMode(flashMode === "on" ? "off" : "on");

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </TouchableOpacity>
        <Text style={styles.title} numberOfLines={1}>
          {eventTitle}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.instructions}>
          {scannerType === "deviceCamera"
            ? "Scan QR code or enter ticket code"
            : "Use external scanner or enter ticket code"}
        </Text>

        {(isValidating || isPrinting) && (
          <View style={styles.statusContainer}>
            {isValidating && (
              <Text style={styles.statusText}>Validating ticket...</Text>
            )}
            {isPrinting && (
              <Text style={styles.statusText}>
                Printing to {connectedDeviceName}...
              </Text>
            )}
          </View>
        )}

        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <TextInput
              ref={ticketInputRef}
              style={styles.searchInput}
              placeholder="Enter ticket code"
              placeholderTextColor="#BFBFBF"
              value={ticketCode}
              onChangeText={setTicketCode}
              onSubmitEditing={() => {
                if (
                  scannerType === "externalScanner" &&
                  ticketCode.trim() &&
                  !isProcessingScan.current
                ) {
                  isProcessingScan.current = true;
                  handleAutoValidate(ticketCode.trim()).finally(() => {
                    isProcessingScan.current = false;
                  });
                }
              }}
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!isValidating}
              autoFocus={scannerType === "externalScanner"}
              returnKeyType="done"
              blurOnSubmit={false}
            />
            <TouchableOpacity
              style={[
                styles.validateButton,
                isValidating && styles.validateButtonDisabled,
              ]}
              onPress={handleManualValidate}
              disabled={isValidating}
              activeOpacity={0.8}
            >
              <Text style={styles.validateButtonText}>Validate</Text>
            </TouchableOpacity>
          </View>
        </View>

        {scannerType === "deviceCamera" ? (
          <View style={styles.cameraSection}>
            {hasPermission === null && (
              <Text style={styles.cameraText}>
                Requesting camera permission...
              </Text>
            )}
            {hasPermission === false && (
              <Text style={styles.cameraText}>No access to camera</Text>
            )}
            {hasPermission === true && (
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing="back"
                enableTorch={flashMode === "on"}
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={
                  isValidating || isProcessingScan.current
                    ? undefined
                    : ({ data }) => {
                        if (isProcessingScan.current) return;
                        isProcessingScan.current = true;
                        handleAutoValidate(data).finally(() => {
                          isProcessingScan.current = false;
                          if (cameraRef.current)
                            cameraRef.current.pausePreview();
                        });
                      }
                }
              >
                <View style={styles.cameraOverlay}>
                  <View style={styles.scanFrame}>
                    <Animated.View
                      style={[
                        styles.corner,
                        styles.topLeft,
                        { transform: [{ scale: pulseAnimation }] },
                      ]}
                    />
                    <Animated.View
                      style={[
                        styles.corner,
                        styles.topRight,
                        { transform: [{ scale: pulseAnimation }] },
                      ]}
                    />
                    <Animated.View
                      style={[
                        styles.corner,
                        styles.bottomLeft,
                        { transform: [{ scale: pulseAnimation }] },
                      ]}
                    />
                    <Animated.View
                      style={[
                        styles.corner,
                        styles.bottomRight,
                        { transform: [{ scale: pulseAnimation }] },
                      ]}
                    />
                    <Animated.View
                      style={{
                        ...styles.scanLine,
                        top: scanAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, 200],
                        }),
                      }}
                    />
                  </View>
                  <TouchableOpacity
                    style={styles.flashButton}
                    onPress={toggleFlash}
                  >
                    <Ionicons
                      name={flashMode === "on" ? "flash" : "flash-off"}
                      size={24}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>
              </CameraView>
            )}
          </View>
        ) : (
          <View style={styles.externalScannerSection}>
            <View style={styles.scannerFolder}>
              <Text style={styles.scannerInstructions}>
                External scanner mode - Manual entry available
              </Text>
              {connectedDeviceName && (
                <Text style={styles.scannerStatus}>
                  ✓ Printing enabled for {connectedDeviceName}
                </Text>
              )}
              <Text style={[styles.scannerStatus, { color: "#f5b645" }]}>
                💡 Enter QR codes manually in the input field above
              </Text>
            </View>
            <View style={styles.scanInstructionContainer}>
              <Animated.Image
                source={require("../../../assets/images/scan.png")}
                style={[
                  styles.scanInstructionImage,
                  {
                    opacity: scanInstructionAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.6, 1],
                    }),
                    transform: [
                      {
                        scale: scanInstructionAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.1],
                        }),
                      },
                    ],
                  },
                ]}
                resizeMode="contain"
              />
            </View>
          </View>
        )}
      </ScrollView>

      <ValidationResultModal
        visible={showResultModal}
        onClose={handleCloseResultModal}
        eventTitle={eventTitle || ""}
        validationResult={validationResult}
      />
      <AlreadyValidatedModal
        visible={showAlreadyValidatedModal}
        onClose={handleCloseAlreadyValidatedModal}
        eventTitle={eventTitle || ""}
        attendeeName={alreadyValidatedData?.attendee?.name || ""}
        validationTime={alreadyValidatedData?.validation_time}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: padding.large,
    paddingVertical: padding.medium,
    marginTop: margin.large,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  backButton: { padding: padding.small },
  title: {
    fontSize: flexFontSize(18, true),
    fontWeight: "600",
    color: "#000000",
    flex: 1,
    textAlign: "center",
    fontFamily: FontFamily.medium,
  },
  placeholder: { width: 40 },
  content: {
    flex: 1,
    paddingHorizontal: padding.large,
    paddingTop: padding.large,
  },
  instructions: {
    fontSize: flexFontSize(16, true),
    color: "#000000",
    marginBottom: margin.large,
    fontFamily: FontFamily.regular,
    textAlign: "center",
  },
  searchSection: {
    borderRadius: 30,
    backgroundColor: "#F2F2F2",
    marginBottom: margin.large,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEEEEE",
    borderRadius: borderRadius.large,
    paddingHorizontal: padding.small,
    borderWidth: 1,
    borderColor: "#E6E6E6",
  },
  searchInput: {
    flex: 1,
    fontSize: flexFontSize(14, true),
    color: "#151515",
    fontFamily: FontFamily.regular,
    paddingVertical: padding.medium,
    paddingHorizontal: padding.small,
  },
  validateButton: {
    backgroundColor: "#f5b645",
    borderRadius: borderRadius.medium,
    paddingHorizontal: padding.medium,
    paddingVertical: padding.small,
    alignItems: "center",
  },
  validateButtonDisabled: { opacity: 0.5 },
  validateButtonText: {
    fontSize: flexFontSize(14, true),
    fontWeight: "500",
    color: "#151515",
    fontFamily: FontFamily.medium,
  },
  cameraSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 70,
    borderRadius: borderRadius.large,
    height: 530
  },
  cameraText: {
    fontSize: flexFontSize(16, true),
    color: "#666666",
    textAlign: "center",
    fontFamily: FontFamily.regular,
  },
  camera: { flex: 1, height: 530, width: 330, borderRadius: borderRadius.large},
  cameraOverlay: { flex: 1, justifyContent: "center", alignItems: "center" },
  scanFrame: { width: 200, height: 200,},
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: "#FFFFFF",
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderBottomWidth: 0,
    borderRightWidth: 0,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderTopWidth: 0,
    borderRightWidth: 0,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomRightRadius: 8,
  },
  scanLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#00FF00",
    opacity: 0.8,
    shadowColor: "#00FF00",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  flashButton: {
    position: "absolute",
    top: 20,
    right: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 20,
    padding: padding.small,
  },
  externalScannerSection: {
    flex: 1,
    backgroundColor: "#F2F2F2",
    borderRadius: borderRadius.large,
    padding: padding.small,
    justifyContent: "center",
    alignItems: "center",
  },
  scannerFolder: { alignItems: "center", paddingTop: 40 },
  scannerInstructions: {
    fontSize: flexFontSize(16, true),
    fontWeight: "700",
    color: "#000000",
    textAlign: "center",
    marginBottom: margin.small,
    fontFamily: FontFamily.medium,
    paddingHorizontal: 20,
  },
  scannerStatus: {
    fontSize: flexFontSize(14, true),
    fontWeight: "600",
    color: "#034230",
    textAlign: "center",
    fontFamily: FontFamily.medium,
    paddingHorizontal: 20,
  },
  scanInstructionContainer: { alignItems: "center", marginTop: margin.large, height: 350 },
  scanInstructionImage: { width: 250, height: 250, opacity: 0.8 },
  statusContainer: {
    marginBottom: margin.medium,
    paddingHorizontal: padding.small,
  },
  statusText: {
    fontSize: flexFontSize(14, true),
    color: "#034230",
    fontFamily: FontFamily.medium,
    textAlign: "center",
    backgroundColor: "#F0F8F5",
    padding: padding.small,
    borderRadius: borderRadius.medium,
  },
});
