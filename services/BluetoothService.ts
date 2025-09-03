// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { PermissionsAndroid, Platform } from "react-native";

// export interface BluetoothDevice {
//   id: string;
//   name: string | null;
//   rssi: number | null;
//   isConnectable: boolean | null;
//   manufacturerData?: string | null;
//   serviceUUIDs?: string[] | null;
// }

// // Mock device data for development
// const mockDevices: BluetoothDevice[] = [
//   {
//     id: "mock-device-1",
//     name: "BLE Printer HP-001",
//     rssi: -45,
//     isConnectable: true,
//     manufacturerData: "HP Inc.",
//     serviceUUIDs: ["1800", "1801"],
//   },
//   {
//     id: "mock-device-2",
//     name: "Scanner BT-200",
//     rssi: -52,
//     isConnectable: true,
//     manufacturerData: "Scanner Corp",
//     serviceUUIDs: ["1800", "1802"],
//   },
//   {
//     id: "mock-device-3",
//     name: "Smart Watch Galaxy",
//     rssi: -38,
//     isConnectable: true,
//     manufacturerData: "Samsung Electronics",
//     serviceUUIDs: ["1800", "1803"],
//   },
//   {
//     id: "mock-device-4",
//     name: "Fitness Tracker FitBit",
//     rssi: -42,
//     isConnectable: true,
//     manufacturerData: "Fitbit Inc.",
//     serviceUUIDs: ["1800", "1804"],
//   },
//   {
//     id: "mock-device-5",
//     name: "IoT Sensor Node",
//     rssi: -48,
//     isConnectable: true,
//     manufacturerData: "IoT Solutions",
//     serviceUUIDs: ["1800", "1805"],
//   },
// ];

// // Check if we're in development mode (Expo Go) or production build
// // For now, let's force real Bluetooth in development builds
// // The user should be using the development build APK, not Expo Go
// const isDevelopment = false; // Force real Bluetooth implementation

// console.log("BluetoothService: Environment check:", {
//   __DEV__,
//   platform: Platform.OS,
//   isDevelopment,
//   forceRealBluetooth: true,
// });

// class BluetoothService {
//   private isScanning: boolean = false;
//   private discoveredDevices: Map<string, BluetoothDevice> = new Map();
//   private connectedDevices: Map<string, BluetoothDevice> = new Map();
//   private scanTimeout: ReturnType<typeof setTimeout> | null = null;
//   private realBleManager: any = null;
//   private isInitializing: boolean = false;
//   private isDestroyed: boolean = false;
//   private isConnecting: boolean = false; // Add connection lock

//   constructor() {
//     if (isDevelopment) {
//       console.log(
//         "BluetoothService: Using mock implementation for development (Expo Go)"
//       );
//     } else {
//       console.log(
//         "BluetoothService: Using real Bluetooth implementation (Development Build)"
//       );
//       // Don't initialize immediately - wait for explicit initialize() call
//     }

//     // Additional environment check
//     console.log("BluetoothService: Platform details:", {
//       platform: Platform.OS,
//       version: Platform.Version,
//     });

//     // Check if we can detect native modules
//     this.checkNativeModules();
//   }

//   // Check if native modules are available
//   private async checkNativeModules() {
//     try {
//       // Try to import a native module to see if we're in a development build
//       const { NativeModules } = require("react-native");
//       console.log(
//         "BluetoothService: Available native modules:",
//         Object.keys(NativeModules)
//       );

//       // Check if BLE module is available
//       if (NativeModules.BleClientManager) {
//         console.log("BluetoothService: BLE native module detected");
//       } else {
//         console.log("BluetoothService: BLE native module not found");
//       }
//     } catch (error) {
//       console.log("BluetoothService: Could not check native modules:", error);
//     }
//   }

//   // Initialize real Bluetooth manager
//   private async initializeRealBluetooth() {
//     if (this.isDestroyed || this.realBleManager) {
//       return;
//     }

//     try {
//       console.log(
//         "BluetoothService: Attempting to import react-native-ble-plx..."
//       );
//       const { BleManager } = await import("react-native-ble-plx");
//       console.log("BluetoothService: BleManager imported successfully");

//       this.realBleManager = new BleManager();
//       console.log("BluetoothService: Real Bluetooth manager initialized");

//       // Test if the manager is working
//       const state = await this.realBleManager.state();
//       console.log("BluetoothService: Initial Bluetooth state:", state);
//     } catch (error) {
//       console.error(
//         "BluetoothService: Failed to initialize real Bluetooth:",
//         error
//       );
//       console.error("BluetoothService: Error details:", {
//         message: error instanceof Error ? error.message : String(error),
//         stack: error instanceof Error ? error.stack : undefined,
//       });
//       this.realBleManager = null;
//     }
//   }

//   // Initialize Bluetooth and request permissions
//   async initialize(): Promise<boolean> {
//     if (this.isDestroyed) {
//       console.log(
//         "BluetoothService: Service has been destroyed, recreating..."
//       );
//       this.recreate();
//     }

//     if (this.isInitializing) {
//       console.log("BluetoothService: Already initializing");
//       return false;
//     }

//     // Reset state before initializing
//     this.reset();
//     this.isInitializing = true;

//     // Load previously discovered and connected devices from storage
//     await this.loadDevicesFromStorage();

//     // Clean up any stale connections from storage
//     await this.cleanupStaleConnections();

//     try {
//       if (isDevelopment) {
//         console.log("BluetoothService: Initializing mock Bluetooth service");
//       } else {
//         console.log("BluetoothService: Initializing real Bluetooth service");

//         await this.initializeRealBluetooth();

//         if (!this.realBleManager) {
//           console.log("BluetoothService: Failed to create Bluetooth manager");
//           return false;
//         }

//         // Check Bluetooth state
//         const state = await this.realBleManager.state();
//         console.log("BluetoothService: Bluetooth state:", state);

//         if (state === "PoweredOff") {
//           console.log(
//             "BluetoothService: Bluetooth is powered off - please enable it"
//           );
//           return false;
//         }
//       }

//       // Request permissions on Android
//       if (Platform.OS === "android") {
//         const granted = await this.requestAndroidPermissions();
//         if (!granted) {
//           console.log("BluetoothService: Permissions not granted");
//           return false;
//         }
//       }

//       console.log(
//         "BluetoothService: Bluetooth service initialized successfully"
//       );
//       return true;
//     } catch (error) {
//       console.error("BluetoothService: Error initializing:", error);
//       return false;
//     } finally {
//       this.isInitializing = false;
//     }
//   }

//   // Request Android permissions
//   private async requestAndroidPermissions(): Promise<boolean> {
//     try {
//       console.log("BluetoothService: Requesting Android permissions...");

//       const permissions = [
//         PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//         PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
//         PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
//         PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
//       ];

//       console.log("BluetoothService: Requesting permissions:", permissions);

//       const results = await PermissionsAndroid.requestMultiple(permissions);

//       console.log("BluetoothService: Permission results:", results);

//       const allGranted = Object.values(results).every(
//         (result) => result === PermissionsAndroid.RESULTS.GRANTED
//       );

//       console.log("BluetoothService: All permissions granted:", allGranted);

//       return allGranted;
//     } catch (error) {
//       console.error("BluetoothService: Error requesting permissions:", error);
//       return false;
//     }
//   }

//   // Start scanning for devices
//   async startScan(): Promise<void> {
//     if (this.isDestroyed) {
//       console.log("BluetoothService: Service has been destroyed");
//       return;
//     }

//     try {
//       if (this.isScanning) {
//         console.log("BluetoothService: Already scanning for devices");
//         return;
//       }

//       // Clear previous discoveries and stored devices to show only currently available devices
//       this.discoveredDevices.clear();
//       await this.clearAllStoredDevicesAndStartFresh();
//       console.log(
//         "BluetoothService: Cleared all previous discoveries for fresh scan"
//       );

//       this.isScanning = true;
//       console.log("BluetoothService: Starting Bluetooth scan...");

//       if (isDevelopment) {
//         // Mock scanning
//         this.startMockScan();
//       } else {
//         // Real scanning
//         await this.startRealScan();
//       }
//     } catch (error) {
//       console.error("BluetoothService: Error starting scan:", error);
//       this.isScanning = false;
//     }
//   }

//   // Start mock scanning
//   private startMockScan() {
//     // Clear previous discoveries
//     this.discoveredDevices.clear();
//     console.log(
//       "BluetoothService: Cleared previous discoveries for fresh mock scan"
//     );

//     let deviceIndex = 0;
//     const discoverInterval = setInterval(() => {
//       if (deviceIndex < mockDevices.length) {
//         const device = mockDevices[deviceIndex];
//         this.handleDiscoveredDevice(device);
//         deviceIndex++;
//       } else {
//         clearInterval(discoverInterval);
//       }
//     }, 1000);

//     // Stop scanning after 15 seconds as requested
//     this.scanTimeout = setTimeout(() => {
//       this.stopScan();
//     }, 15000);
//   }

//   // Start real scanning
//   private async startRealScan() {
//     if (!this.realBleManager || this.isDestroyed) {
//       throw new Error(
//         "Real Bluetooth manager not initialized or service destroyed"
//       );
//     }

//     console.log("BluetoothService: Starting real BLE scan...");
//     console.log("BluetoothService: Scanning for all BLE devices in range...");

//     // Clear previously discovered devices to show only current ones
//     this.discoveredDevices.clear();
//     console.log(
//       "BluetoothService: Cleared previous discoveries for fresh scan"
//     );

//     // Try different scan modes to improve device discovery
//     const scanOptions = {
//       allowDuplicates: false, // Don't allow duplicates to avoid showing same device multiple times
//       scanMode: 2, // SCAN_MODE_LOW_LATENCY - most aggressive scanning
//       numberOfMatches: 0, // No limit on matches
//       matchMode: 1, // MATCH_MODE_AGGRESSIVE
//       scanResultType: 0, // SCAN_RESULT_TYPE_ALL
//       // Add more options to catch different device types
//       legacy: true, // Include legacy devices
//     };

//     console.log("BluetoothService: Using scan options:", scanOptions);

//     await this.realBleManager.startDeviceScan(
//       null, // null means scan for all devices
//       scanOptions,
//       (error: any, device: any) => {
//         if (this.isDestroyed) return;

//         if (error) {
//           console.error("BluetoothService: Scan error:", error);
//           this.isScanning = false;
//           return;
//         }

//         if (device) {
//           // Only add devices that are currently discoverable and connectable
//           if (!device.isConnectable) {
//             console.log(
//               "BluetoothService: Skipping non-connectable device:",
//               device.name || device.id
//             );
//             return;
//           }

//           // Decode manufacturer data to get more info
//           let manufacturerInfo = "Unknown";
//           if (device.manufacturerData) {
//             try {
//               // Try to decode the manufacturer data
//               const decoded = Buffer.from(device.manufacturerData, "base64");
//               manufacturerInfo = `Data length: ${decoded.length} bytes`;
//             } catch (e) {
//               manufacturerInfo = "Encoded data";
//             }
//           }

//           console.log("BluetoothService: Found device:", {
//             id: device.id,
//             name: device.name || "Unknown",
//             rssi: device.rssi,
//             isConnectable: device.isConnectable,
//             manufacturerData: manufacturerInfo,
//             serviceUUIDs: device.serviceUUIDs ? device.serviceUUIDs.length : 0,
//             txPowerLevel: device.txPowerLevel,
//             mtu: device.mtu,
//             // Add device type hints
//             likelyType: this.guessDeviceType(device),
//             // Add more details to help identify devices
//             hasName: !!device.name,
//             nameLength: device.name ? device.name.length : 0,
//             isTabletCandidate:
//               device.name &&
//               (device.name.toLowerCase().includes("tablet") ||
//                 device.name.toLowerCase().includes("samsung") ||
//                 device.name.toLowerCase().includes("android") ||
//                 device.name.toLowerCase().includes("phone") ||
//                 device.name.toLowerCase().includes("mobile")),
//           });

//           const bluetoothDevice: BluetoothDevice = {
//             id: device.id,
//             name: device.name,
//             rssi: device.rssi,
//             isConnectable: device.isConnectable,
//             manufacturerData: device.manufacturerData,
//             serviceUUIDs: device.serviceUUIDs,
//           };
//           this.handleDiscoveredDevice(bluetoothDevice);
//         }
//       }
//     );

//     // Stop scanning after 15 seconds as requested
//     this.scanTimeout = setTimeout(() => {
//       console.log(
//         "BluetoothService: Scan timeout reached (15 seconds), stopping scan"
//       );
//       this.stopScan();
//     }, 15000);
//   }

//   // Stop scanning
//   async stopScan(): Promise<void> {
//     try {
//       if (!this.isScanning || this.isDestroyed) {
//         return;
//       }

//       if (this.scanTimeout) {
//         clearTimeout(this.scanTimeout);
//         this.scanTimeout = null;
//       }

//       if (!isDevelopment && this.realBleManager) {
//         await this.realBleManager.stopDeviceScan();
//       }

//       this.isScanning = false;
//       console.log("BluetoothService: Stopped Bluetooth scan");
//     } catch (error) {
//       console.error("BluetoothService: Error stopping scan:", error);
//     }
//   }

//   // Save devices to persistent storage
//   private async saveDevicesToStorage(): Promise<void> {
//     try {
//       const discoveredDevicesArray = Array.from(
//         this.discoveredDevices.values()
//       );
//       const connectedDevicesArray = Array.from(this.connectedDevices.values());

//       await AsyncStorage.setItem(
//         "bluetooth_discovered_devices",
//         JSON.stringify(discoveredDevicesArray)
//       );
//       await AsyncStorage.setItem(
//         "bluetooth_connected_devices",
//         JSON.stringify(connectedDevicesArray)
//       );

//       console.log("BluetoothService: Saved devices to storage:", {
//         discovered: discoveredDevicesArray.length,
//         connected: connectedDevicesArray.length,
//       });
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error saving devices to storage:",
//         error
//       );
//     }
//   }

//   // Load devices from persistent storage
//   private async loadDevicesFromStorage(): Promise<void> {
//     try {
//       const discoveredDevicesJson = await AsyncStorage.getItem(
//         "bluetooth_discovered_devices"
//       );
//       const connectedDevicesJson = await AsyncStorage.getItem(
//         "bluetooth_connected_devices"
//       );

//       if (discoveredDevicesJson) {
//         const discoveredDevicesArray = JSON.parse(discoveredDevicesJson);
//         discoveredDevicesArray.forEach((device: BluetoothDevice) => {
//           this.discoveredDevices.set(device.id, device);
//         });
//         console.log(
//           "BluetoothService: Loaded discovered devices from storage:",
//           discoveredDevicesArray.length
//         );
//       }

//       if (connectedDevicesJson) {
//         const connectedDevicesArray = JSON.parse(connectedDevicesJson);
//         connectedDevicesArray.forEach((device: BluetoothDevice) => {
//           this.connectedDevices.set(device.id, device);
//         });
//         console.log(
//           "BluetoothService: Loaded connected devices from storage:",
//           connectedDevicesArray.length
//         );
//       }
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error loading devices from storage:",
//         error
//       );
//     }
//   }

//   // Clean up stale connections from storage
//   private async cleanupStaleConnections(): Promise<void> {
//     if (isDevelopment || !this.realBleManager) {
//       return;
//     }

//     try {
//       console.log("BluetoothService: Cleaning up stale connections...");

//       // Get actually connected devices from BLE manager
//       const connectedDevices = await this.realBleManager.connectedDevices([]);
//       const actualConnectedIds = new Set(
//         connectedDevices.map((device: any) => device.id)
//       );

//       // Check each device in our internal map
//       const devicesToRemove: string[] = [];
//       for (const [deviceId, device] of this.connectedDevices.entries()) {
//         if (!actualConnectedIds.has(deviceId)) {
//           console.log(
//             `BluetoothService: Removing stale connection: ${deviceId} (${device.name})`
//           );
//           devicesToRemove.push(deviceId);
//         }
//       }

//       // Remove stale connections
//       devicesToRemove.forEach((deviceId) => {
//         this.connectedDevices.delete(deviceId);
//       });

//       if (devicesToRemove.length > 0) {
//         console.log(
//           `BluetoothService: Removed ${devicesToRemove.length} stale connections`
//         );
//         await this.saveDevicesToStorage();
//       }
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error cleaning up stale connections:",
//         error
//       );
//     }
//   }

//   // Handle discovered device
//   private handleDiscoveredDevice(device: BluetoothDevice): void {
//     if (this.isDestroyed) return;

//     // Check if device was previously connected
//     const wasConnected = this.connectedDevices.has(device.id);

//     this.discoveredDevices.set(device.id, device);

//     // Save to persistent storage (fire and forget)
//     this.saveDevicesToStorage().catch((error) => {
//       console.error(
//         "BluetoothService: Error saving devices to storage:",
//         error
//       );
//     });

//     if (wasConnected) {
//       console.log(
//         "BluetoothService: Re-discovered previously connected device:",
//         device.name
//       );
//     } else {
//       console.log("BluetoothService: Discovered new device:", device);
//     }
//   }

//   // Get discovered devices
//   getDiscoveredDevices(): BluetoothDevice[] {
//     const devices = Array.from(this.discoveredDevices.values());
//     console.log(
//       `BluetoothService: Returning ${devices.length} discovered devices`
//     );
//     return devices;
//   }

//   // Clear discovered devices (useful for fresh scan)
//   async clearDiscoveredDevices(): Promise<void> {
//     console.log("BluetoothService: Clearing discovered devices");
//     this.discoveredDevices.clear();
//     await this.saveDevicesToStorage();
//   }

//   // Clear all stored devices and start fresh
//   async clearAllStoredDevicesAndStartFresh(): Promise<void> {
//     console.log(
//       "BluetoothService: Clearing all stored devices and starting fresh"
//     );
//     this.discoveredDevices.clear();
//     this.connectedDevices.clear();
//     await AsyncStorage.removeItem("bluetooth_discovered_devices");
//     await AsyncStorage.removeItem("bluetooth_connected_devices");
//     console.log("BluetoothService: All stored devices cleared from storage");
//   }

//   // Clear all stored devices (useful for complete reset)
//   async clearAllStoredDevices(): Promise<void> {
//     console.log("BluetoothService: Clearing all stored devices");
//     this.discoveredDevices.clear();
//     this.connectedDevices.clear();
//     await AsyncStorage.removeItem("bluetooth_discovered_devices");
//     await AsyncStorage.removeItem("bluetooth_connected_devices");
//   }

//   // Get all devices (discovered + connected)
//   getAllDevices(): BluetoothDevice[] {
//     const discovered = Array.from(this.discoveredDevices.values());
//     const connected = Array.from(this.connectedDevices.values());
//     const allDevices = [...discovered, ...connected];

//     // Remove duplicates (in case a device is both discovered and connected)
//     const uniqueDevices = allDevices.filter(
//       (device, index, self) =>
//         index === self.findIndex((d) => d.id === device.id)
//     );

//     console.log(
//       `BluetoothService: Returning ${uniqueDevices.length} total devices (${discovered.length} discovered, ${connected.length} connected)`
//     );

//     // Debug: Log all device IDs
//     if (uniqueDevices.length > 0) {
//       console.log(
//         "BluetoothService: Device IDs:",
//         uniqueDevices.map((d) => ({ id: d.id, name: d.name }))
//       );
//     }

//     return uniqueDevices;
//   }

//   // Debug method to check stored devices
//   async debugStoredDevices(): Promise<void> {
//     try {
//       const discoveredDevicesJson = await AsyncStorage.getItem(
//         "bluetooth_discovered_devices"
//       );
//       const connectedDevicesJson = await AsyncStorage.getItem(
//         "bluetooth_connected_devices"
//       );

//       console.log(
//         "BluetoothService: Debug - Stored discovered devices:",
//         discoveredDevicesJson
//       );
//       console.log(
//         "BluetoothService: Debug - Stored connected devices:",
//         connectedDevicesJson
//       );

//       if (discoveredDevicesJson) {
//         const devices = JSON.parse(discoveredDevicesJson);
//         console.log(
//           "BluetoothService: Debug - Parsed discovered devices:",
//           devices
//         );
//       }

//       if (connectedDevicesJson) {
//         const devices = JSON.parse(connectedDevicesJson);
//         console.log(
//           "BluetoothService: Debug - Parsed connected devices:",
//           devices
//         );
//       }
//     } catch (error) {
//       console.error(
//         "BluetoothService: Debug - Error checking stored devices:",
//         error
//       );
//     }
//   }

//   // Connect to a device
//   async connectToDevice(deviceId: string): Promise<any> {
//     if (this.isDestroyed) {
//       console.log("BluetoothService: Service has been destroyed");
//       return null;
//     }

//     // Prevent multiple simultaneous connection attempts with timeout
//     if (this.isConnecting) {
//       console.log(
//         "BluetoothService: Already attempting to connect. Please wait."
//       );

//       // Wait for up to 5 seconds for the previous connection to complete
//       let waitCount = 0;
//       while (this.isConnecting && waitCount < 50) {
//         await new Promise((resolve) => setTimeout(resolve, 100));
//         waitCount++;
//       }

//       if (this.isConnecting) {
//         console.log("BluetoothService: Connection lock timeout, forcing reset");
//         this.isConnecting = false;
//       }
//     }

//     try {
//       // Set connection lock
//       this.isConnecting = true;
//       console.log("BluetoothService: Connecting to device:", deviceId);

//       if (isDevelopment) {
//         // Mock connection
//         const device = this.discoveredDevices.get(deviceId);
//         if (!device) {
//           throw new Error("Device not found");
//         }

//         // Simulate connection delay
//         await new Promise((resolve) => setTimeout(resolve, 2000));

//         // Add to connected devices
//         this.connectedDevices.set(deviceId, device);

//         // Save to persistent storage
//         await this.saveDevicesToStorage();

//         console.log(
//           "BluetoothService: Successfully connected to device:",
//           device.name
//         );
//         return device;
//       } else {
//         // Real connection
//         if (!this.realBleManager) {
//           throw new Error("Real Bluetooth manager not initialized");
//         }

//         // First check if device is already connected - but verify with BLE manager
//         const isConnected = await this.isDeviceConnected(deviceId);
//         if (isConnected) {
//           // Double-check with BLE manager to ensure it's actually connected
//           const connectedDevices = await this.realBleManager.connectedDevices(
//             []
//           );
//           const isActuallyConnected = connectedDevices.some(
//             (device: any) => device.id === deviceId
//           );

//           if (isActuallyConnected) {
//             console.log(
//               "BluetoothService: Device is actually connected:",
//               deviceId
//             );
//             const device = this.discoveredDevices.get(deviceId);
//             return device;
//           } else {
//             console.log(
//               "BluetoothService: Device marked as connected but not actually connected, removing from internal state:",
//               deviceId
//             );
//             // Remove from internal state since it's not actually connected
//             this.connectedDevices.delete(deviceId);
//             await this.saveDevicesToStorage();
//           }
//         }

//         // Check if device is in our discovered devices
//         const discoveredDevice = this.discoveredDevices.get(deviceId);
//         if (!discoveredDevice) {
//           throw new Error("Device not found in discovered devices");
//         }

//         console.log("BluetoothService: Attempting to connect to device:", {
//           id: deviceId,
//           name: discoveredDevice.name,
//           isConnectable: discoveredDevice.isConnectable,
//         });

//         // Connect with timeout and retry logic
//         const device = await this.realBleManager.connectToDevice(deviceId, {
//           timeout: 10000, // 10 second timeout
//           requestMTU: 512, // Request larger MTU for better performance
//         });

//         console.log(
//           "BluetoothService: Device connected, discovering services..."
//         );

//         // Wait a moment for connection to stabilize
//         await new Promise((resolve) => setTimeout(resolve, 1000));

//         // Discover services and characteristics
//         await device.discoverAllServicesAndCharacteristics();

//         // Verify the connection is still active after discovery
//         if (!device.isConnected()) {
//           throw new Error("Device connection lost during service discovery");
//         }

//         // Add disconnection listener to monitor connection state
//         device.onDisconnected((error: any, disconnectedDevice: any) => {
//           console.log("BluetoothService: Device disconnected:", {
//             deviceId: disconnectedDevice?.id,
//             error: error?.message || "No error",
//             reason: error?.reason || "Unknown",
//           });

//           // Remove from connected devices when disconnected
//           this.connectedDevices.delete(deviceId);

//           // Save updated state to storage
//           this.saveDevicesToStorage().catch((saveError) => {
//             console.error(
//               "BluetoothService: Error saving devices after disconnect:",
//               saveError
//             );
//           });
//         });

//         console.log(
//           "BluetoothService: Service discovery completed successfully"
//         );

//         const bluetoothDevice: BluetoothDevice = {
//           id: device.id,
//           name: device.name,
//           rssi: device.rssi,
//           isConnectable: device.isConnectable,
//           manufacturerData: device.manufacturerData,
//           serviceUUIDs: device.serviceUUIDs,
//         };

//         this.connectedDevices.set(deviceId, bluetoothDevice);

//         // Save to persistent storage
//         await this.saveDevicesToStorage();

//         console.log(
//           "BluetoothService: Successfully connected to device:",
//           device.name
//         );
//         return bluetoothDevice;
//       }
//     } catch (error) {
//       console.error("BluetoothService: Error connecting to device:", error);

//       // Handle specific error cases
//       if (error instanceof Error) {
//         if (error.message.includes("already connected")) {
//           console.log(
//             "BluetoothService: Device was already connected, returning existing device"
//           );
//           const device = this.discoveredDevices.get(deviceId);
//           return device;
//         }
//         if (error.message.includes("cancelled")) {
//           console.log(
//             "BluetoothService: Connection was cancelled by user or system"
//           );
//         }
//         if (error.message.includes("timeout")) {
//           console.log("BluetoothService: Connection timed out");
//         }
//       }

//       // Clear any partial connection state
//       this.connectedDevices.delete(deviceId);
//       await this.saveDevicesToStorage();

//       return null;
//     } finally {
//       // Always release the connection lock when done
//       this.isConnecting = false;
//     }
//   }

//   // Disconnect from a device
//   async disconnectDevice(deviceId: string): Promise<void> {
//     if (this.isDestroyed) return;

//     try {
//       console.log("BluetoothService: Disconnecting from device:", deviceId);

//       if (isDevelopment) {
//         // Mock disconnection
//         await new Promise((resolve) => setTimeout(resolve, 1000));
//         this.connectedDevices.delete(deviceId);
//       } else {
//         // Real disconnection
//         if (this.realBleManager) {
//           await this.realBleManager.cancelDeviceConnection(deviceId);
//         }
//         this.connectedDevices.delete(deviceId);
//       }

//       // Save updated state to storage
//       await this.saveDevicesToStorage();

//       console.log("BluetoothService: Successfully disconnected from device");
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error disconnecting from device:",
//         error
//       );
//     }
//   }

//   // Check if device is connected
//   async isDeviceConnected(deviceId: string): Promise<boolean> {
//     if (this.isDestroyed) return false;

//     if (isDevelopment) {
//       return this.connectedDevices.has(deviceId);
//     } else {
//       try {
//         if (this.realBleManager) {
//           // First check with the BLE manager for actual connection status
//           const connectedDevices = await this.realBleManager.connectedDevices(
//             []
//           );
//           const isActuallyConnected = connectedDevices.some(
//             (device: any) => device.id === deviceId
//           );

//           if (isActuallyConnected) {
//             console.log(
//               "BluetoothService: Device is actually connected to BLE manager:",
//               deviceId
//             );
//             return true;
//           }

//           // If not actually connected, check our internal map
//           if (this.connectedDevices.has(deviceId)) {
//             console.log(
//               "BluetoothService: Device found in internal map but not actually connected, cleaning up:",
//               deviceId
//             );
//             // Clean up internal state since it's not actually connected
//             this.connectedDevices.delete(deviceId);
//             await this.saveDevicesToStorage();
//             return false;
//           }

//           console.log("BluetoothService: Device not connected:", deviceId);
//           return false;
//         }
//         return false;
//       } catch (error) {
//         console.error(
//           "BluetoothService: Error checking device connection:",
//           error
//         );
//         return false;
//       }
//     }
//   }

//   // Get connected devices
//   async getConnectedDevices(): Promise<BluetoothDevice[]> {
//     if (this.isDestroyed) return [];

//     if (isDevelopment) {
//       return Array.from(this.connectedDevices.values());
//     } else {
//       try {
//         if (this.realBleManager) {
//           const devices = await this.realBleManager.connectedDevices([]);
//           return devices.map((device: any) => ({
//             id: device.id,
//             name: device.name,
//             rssi: device.rssi,
//             isConnectable: device.isConnectable,
//             manufacturerData: device.manufacturerData,
//             serviceUUIDs: device.serviceUUIDs,
//           }));
//         }
//         return [];
//       } catch (error) {
//         console.error(
//           "BluetoothService: Error getting connected devices:",
//           error
//         );
//         return [];
//       }
//     }
//   }

//   // Read characteristic value
//   async readCharacteristic(
//     deviceId: string,
//     serviceUUID: string,
//     characteristicUUID: string
//   ): Promise<string | null> {
//     if (this.isDestroyed) return null;

//     try {
//       if (isDevelopment) {
//         // Mock reading
//         await new Promise((resolve) => setTimeout(resolve, 500));
//         return "mock-characteristic-value";
//       } else {
//         // Real reading
//         if (this.realBleManager) {
//           const devices = await this.realBleManager.devices([deviceId]);
//           if (devices.length === 0) {
//             throw new Error("Device not found");
//           }

//           const characteristic = await devices[0].readCharacteristicForService(
//             serviceUUID,
//             characteristicUUID
//           );

//           return characteristic.value;
//         }
//         return null;
//       }
//     } catch (error) {
//       console.error("BluetoothService: Error reading characteristic:", error);
//       return null;
//     }
//   }

//   // Write characteristic value
//   async writeCharacteristic(
//     deviceId: string,
//     serviceUUID: string,
//     characteristicUUID: string,
//     value: string
//   ): Promise<boolean> {
//     if (this.isDestroyed) return false;

//     try {
//       if (isDevelopment) {
//         // Mock writing
//         await new Promise((resolve) => setTimeout(resolve, 500));
//         return true;
//       } else {
//         // Real writing
//         if (this.realBleManager) {
//           const devices = await this.realBleManager.devices([deviceId]);
//           if (devices.length === 0) {
//             throw new Error("Device not found");
//           }

//           await devices[0].writeCharacteristicWithResponseForService(
//             serviceUUID,
//             characteristicUUID,
//             value
//           );

//           return true;
//         }
//         return false;
//       }
//     } catch (error) {
//       console.error("BluetoothService: Error writing characteristic:", error);
//       return false;
//     }
//   }

//   // Subscribe to characteristic notifications
//   async subscribeToCharacteristic(
//     deviceId: string,
//     serviceUUID: string,
//     characteristicUUID: string,
//     callback: (value: string | null) => void
//   ): Promise<boolean> {
//     if (this.isDestroyed) return false;

//     try {
//       if (isDevelopment) {
//         // Mock notifications
//         const interval = setInterval(() => {
//           if (this.isDestroyed) {
//             clearInterval(interval);
//             return;
//           }
//           const mockValue = `mock-notification-${Date.now()}`;
//           callback(mockValue);
//         }, 2000);

//         setTimeout(() => {
//           clearInterval(interval);
//         }, 30000);

//         return true;
//       } else {
//         // Real notifications
//         if (this.realBleManager) {
//           // First, verify the device is actually connected
//           const connectedDevices = await this.realBleManager.connectedDevices(
//             []
//           );
//           const isActuallyConnected = connectedDevices.some(
//             (device: any) => device.id === deviceId
//           );

//           if (!isActuallyConnected) {
//             console.log(
//               `BluetoothService: Device ${deviceId} is not actually connected`
//             );
//             throw new Error("Device is not connected");
//           }

//           console.log(
//             `BluetoothService: Device ${deviceId} is confirmed connected, proceeding with subscription`
//           );

//           const devices = await this.realBleManager.devices([deviceId]);
//           if (devices.length === 0) {
//             throw new Error("Device not found");
//           }

//           // Double-check the device is still connected before subscribing
//           if (!devices[0].isConnected()) {
//             console.log(
//               `BluetoothService: Device ${deviceId} connection lost before subscription`
//             );
//             throw new Error("Device connection lost");
//           }

//           // Additional verification - check if device is in connected devices list
//           const connectedDevicesList =
//             await this.realBleManager.connectedDevices([]);
//           const isInConnectedList = connectedDevicesList.some(
//             (device: any) => device.id === deviceId
//           );

//           if (!isInConnectedList) {
//             console.log(
//               `BluetoothService: Device ${deviceId} not found in connected devices list`
//             );
//             throw new Error("Device not in connected devices list");
//           }

//           console.log(
//             `BluetoothService: Subscribing to ${serviceUUID}/${characteristicUUID} for device ${deviceId}`
//           );

//           await devices[0].monitorCharacteristicForService(
//             serviceUUID,
//             characteristicUUID,
//             (error: any, characteristic: any) => {
//               if (this.isDestroyed) return;

//               if (error) {
//                 console.error(
//                   "BluetoothService: Characteristic monitoring error:",
//                   error
//                 );

//                 // If device is not connected, remove it from our internal state
//                 if (error.message && error.message.includes("not connected")) {
//                   console.log(
//                     "BluetoothService: Removing disconnected device from internal state"
//                   );
//                   this.connectedDevices.delete(deviceId);
//                 }

//                 callback(null);
//               } else if (characteristic) {
//                 console.log(
//                   `BluetoothService: Received data from ${serviceUUID}/${characteristicUUID}:`,
//                   characteristic.value
//                 );
//                 callback(characteristic.value);
//               }
//             }
//           );

//           console.log(
//             `BluetoothService: Successfully subscribed to ${serviceUUID}/${characteristicUUID}`
//           );
//           return true;
//         }
//         return false;
//       }
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error subscribing to characteristic:",
//         error
//       );
//       return false;
//     }
//   }

//   // Get device services
//   async getDeviceServices(deviceId: string): Promise<string[]> {
//     if (this.isDestroyed) return [];

//     try {
//       if (isDevelopment) {
//         const device = this.discoveredDevices.get(deviceId);
//         return device?.serviceUUIDs || [];
//       } else {
//         if (this.realBleManager) {
//           const devices = await this.realBleManager.devices([deviceId]);
//           if (devices.length === 0) {
//             throw new Error("Device not found");
//           }

//           const services = await devices[0].services();
//           return services.map((service: any) => service.uuid);
//         }
//         return [];
//       }
//     } catch (error) {
//       console.error("BluetoothService: Error getting device services:", error);
//       return [];
//     }
//   }

//   // Get service characteristics
//   async getServiceCharacteristics(
//     deviceId: string,
//     serviceUUID: string
//   ): Promise<string[]> {
//     if (this.isDestroyed) return [];

//     try {
//       if (isDevelopment) {
//         return ["mock-char-1", "mock-char-2", "mock-char-3"];
//       } else {
//         if (this.realBleManager) {
//           const devices = await this.realBleManager.devices([deviceId]);
//           if (devices.length === 0) {
//             throw new Error("Device not found");
//           }

//           const characteristics = await devices[0].characteristicsForService(
//             serviceUUID
//           );
//           return characteristics.map((char: any) => char.uuid);
//         }
//         return [];
//       }
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error getting service characteristics:",
//         error
//       );
//       return [];
//     }
//   }

//   // Get Bluetooth state
//   async getBluetoothState(): Promise<string> {
//     if (this.isDestroyed) return "Unknown";

//     if (isDevelopment) {
//       return "PoweredOn";
//     } else {
//       try {
//         if (this.realBleManager) {
//           const state = await this.realBleManager.state();
//           console.log("BluetoothService: Current Bluetooth state:", state);
//           return state;
//         }
//         console.log("BluetoothService: No real BLE manager available");
//         return "Unknown";
//       } catch (error) {
//         console.error(
//           "BluetoothService: Error getting Bluetooth state:",
//           error
//         );
//         return "Unknown";
//       }
//     }
//   }

//   // Get detailed Bluetooth information
//   async getBluetoothInfo(): Promise<any> {
//     if (this.isDestroyed) return { error: "Service destroyed" };

//     if (isDevelopment) {
//       return {
//         mode: "Development (Mock)",
//         state: "PoweredOn",
//         devices: this.discoveredDevices.size,
//         scanning: this.isScanning,
//       };
//     } else {
//       try {
//         if (this.realBleManager) {
//           const state = await this.realBleManager.state();
//           const connectedDevices = await this.realBleManager.connectedDevices(
//             []
//           );

//           return {
//             mode: "Production (Real BLE)",
//             state: state,
//             connectedDevices: connectedDevices.length,
//             discoveredDevices: this.discoveredDevices.size,
//             scanning: this.isScanning,
//             managerInitialized: !!this.realBleManager,
//           };
//         }
//         return {
//           mode: "Production (Real BLE)",
//           state: "Unknown",
//           error: "BLE Manager not initialized",
//         };
//       } catch (error) {
//         console.error("BluetoothService: Error getting Bluetooth info:", error);
//         return {
//           mode: "Production (Real BLE)",
//           state: "Error",
//           error: error instanceof Error ? error.message : String(error),
//         };
//       }
//     }
//   }

//   // Enable Bluetooth
//   async enableBluetooth(): Promise<boolean> {
//     if (this.isDestroyed) return false;

//     if (isDevelopment) {
//       console.log("BluetoothService: Mock Bluetooth enabled");
//       return true;
//     } else {
//       try {
//         console.log("BluetoothService: Attempting to enable Bluetooth...");

//         // Check if Bluetooth is already enabled
//         const state = await this.getBluetoothState();
//         console.log("BluetoothService: Current Bluetooth state:", state);

//         if (state === "PoweredOn") {
//           console.log("BluetoothService: Bluetooth is already enabled");
//           return true;
//         }

//         // For Android, we can't programmatically enable Bluetooth
//         // User needs to enable it manually
//         console.log(
//           "BluetoothService: Please enable Bluetooth manually through system settings"
//         );

//         // Check if we can at least detect the Bluetooth adapter
//         if (this.realBleManager) {
//           try {
//             const adapterState = await this.realBleManager.state();
//             console.log("BluetoothService: Adapter state:", adapterState);
//           } catch (error) {
//             console.error(
//               "BluetoothService: Error checking adapter state:",
//               error
//             );
//           }
//         }

//         return state === "PoweredOn";
//       } catch (error) {
//         console.error("BluetoothService: Error enabling Bluetooth:", error);
//         return false;
//       }
//     }
//   }

//   // Destroy the service
//   destroy(): void {
//     if (this.isDestroyed) {
//       console.log("BluetoothService: Service already destroyed, skipping");
//       return;
//     }

//     console.log("BluetoothService: Destroying Bluetooth service");
//     this.isDestroyed = true;
//     this.stopScan();
//     this.discoveredDevices.clear();
//     this.connectedDevices.clear();

//     if (!isDevelopment && this.realBleManager) {
//       try {
//         this.realBleManager.destroy();
//       } catch (error) {
//         console.error("BluetoothService: Error destroying manager:", error);
//       }
//       this.realBleManager = null;
//     }
//   }

//   // Check if scanning
//   isCurrentlyScanning(): boolean {
//     return this.isScanning && !this.isDestroyed;
//   }

//   // Check if using real Bluetooth
//   isUsingRealBluetooth(): boolean {
//     const usingReal = !isDevelopment && !this.isDestroyed;
//     console.log("BluetoothService: Using real Bluetooth:", usingReal, {
//       isDevelopment,
//       isDestroyed: this.isDestroyed,
//     });
//     return usingReal;
//   }

//   // Check if service is destroyed
//   isServiceDestroyed(): boolean {
//     return this.isDestroyed;
//   }

//   // Reset service state without destroying (for re-initialization)
//   reset(): void {
//     if (this.isDestroyed) {
//       console.log("BluetoothService: Cannot reset destroyed service");
//       return;
//     }

//     console.log("BluetoothService: Resetting service state");
//     this.stopScan();
//     // Don't clear devices - they will be loaded from storage
//     // this.discoveredDevices.clear();
//     // this.connectedDevices.clear();
//     this.isInitializing = false;
//   }

//   // Recreate the service after destruction (for singleton pattern)
//   recreate(): void {
//     if (!this.isDestroyed) {
//       console.log(
//         "BluetoothService: Service not destroyed, no need to recreate"
//       );
//       return;
//     }

//     console.log("BluetoothService: Recreating service");
//     this.isDestroyed = false;
//     this.isInitializing = false;
//     this.isScanning = false;
//     // Don't clear devices - they will be loaded from storage
//     // this.discoveredDevices.clear();
//     // this.connectedDevices.clear();
//     this.scanTimeout = null;
//     this.realBleManager = null;
//   }

//   // Reset connection state (useful for troubleshooting)
//   resetConnectionState(): void {
//     console.log("BluetoothService: Resetting connection state");
//     this.isConnecting = false;
//     this.connectedDevices.clear();
//     this.saveDevicesToStorage().catch((error) => {
//       console.error("BluetoothService: Error saving state after reset:", error);
//     });
//   }

//   // Get connection status for a device
//   getDeviceConnectionStatus(deviceId: string): {
//     isConnected: boolean;
//     isConnecting: boolean;
//     lastError?: string;
//   } {
//     const isConnected = this.connectedDevices.has(deviceId);
//     return {
//       isConnected,
//       isConnecting: false, // We could add a connecting state if needed
//     };
//   }

//   // Guess device type based on characteristics
//   private guessDeviceType(device: any): string {
//     if (device.name) {
//       const name = device.name.toLowerCase();
//       if (
//         name.includes("airpods") ||
//         name.includes("earbuds") ||
//         name.includes("earpods")
//       ) {
//         return "Earpods/Headphones";
//       }
//       if (name.includes("phone") || name.includes("mobile")) {
//         return "Phone";
//       }
//       if (
//         name.includes("watch") ||
//         name.includes("fitbit") ||
//         name.includes("garmin")
//       ) {
//         return "Smart Watch/Fitness Tracker";
//       }
//       if (name.includes("speaker") || name.includes("sound")) {
//         return "Bluetooth Speaker";
//       }
//       if (name.includes("printer") || name.includes("scanner")) {
//         return "Printer/Scanner";
//       }
//     }

//     // Guess based on characteristics
//     if (device.isConnectable === false) {
//       return "Beacon/IoT Device";
//     }
//     if (device.serviceUUIDs && device.serviceUUIDs.length > 0) {
//       return "Connectable Device";
//     }
//     if (device.manufacturerData) {
//       return "Smart Device";
//     }

//     return "Unknown Device";
//   }
// }

// // Create a singleton instance
// const bluetoothService = new BluetoothService();
// export default bluetoothService;

// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { Alert, PermissionsAndroid, Platform } from "react-native";
// import { BleManager, Device } from "react-native-ble-plx";

// export interface BluetoothDevice {
//   id: string;
//   name: string | null;
//   rssi: number | null;
//   isConnectable: boolean | null;
//   manufacturerData?: string | null;
//   serviceUUIDs?: string[] | null;
// }

// class BluetoothService {
//   private static instance: BluetoothService;
//   private isScanning: boolean = false;
//   private discoveredDevices: Map<string, BluetoothDevice> = new Map();
//   private connectedDevices: Map<string, BluetoothDevice> = new Map();
//   private scanTimeout: ReturnType<typeof setTimeout> | null = null;
//   private realBleManager: BleManager | null = null;
//   private isInitializing: boolean = false;
//   private isDestroyed: boolean = false;
//   private isConnecting: boolean = false;
//   private writableCharacteristics: Map<
//     string,
//     { serviceUUID: string; characteristicUUID: string }
//   > = new Map();

//   private constructor() {
//     console.log("BluetoothService: Using real Bluetooth implementation");
//     this.initializeRealBluetooth();
//     // Add global state change listener
//     this.realBleManager = new BleManager();
//     this.realBleManager.onStateChange((state) => {
//       if (state === "PoweredOff") {
//         console.warn("Bluetooth powered off. Please enable Bluetooth.");
//         Alert.alert(
//           "Bluetooth Off",
//           "Please enable Bluetooth to use this feature."
//         );
//       }
//     }, true);
//   }

//   public static getInstance(): BluetoothService {
//     if (!BluetoothService.instance) {
//       BluetoothService.instance = new BluetoothService();
//     }
//     return BluetoothService.instance;
//   }

//   private async initializeRealBluetooth() {
//     if (this.isDestroyed || this.realBleManager) {
//       return;
//     }
//     try {
//       console.log(
//         "BluetoothService: Attempting to create BleManager instance..."
//       );
//       this.realBleManager = new BleManager();
//       console.log("BluetoothService: Real Bluetooth manager initialized");
//       const state = await this.realBleManager.state();
//       console.log("BluetoothService: Initial Bluetooth state:", state);
//     } catch (error) {
//       console.error(
//         "BluetoothService: Failed to initialize real Bluetooth:",
//         error
//       );
//       this.realBleManager = null;
//     }
//   }

//   async initialize(): Promise<boolean> {
//     if (this.isDestroyed) {
//       this.recreate();
//     }
//     if (this.isInitializing) {
//       return false;
//     }
//     this.isInitializing = true;

//     await this.loadDevicesFromStorage();

//     try {
//       console.log("BluetoothService: Initializing real Bluetooth service");
//       if (!this.realBleManager) {
//         await this.initializeRealBluetooth();
//       }

//       if (!this.realBleManager) {
//         console.log("BluetoothService: Failed to create Bluetooth manager");
//         return false;
//       }

//       const state = await this.realBleManager.state();
//       if (state === "PoweredOff") {
//         Alert.alert(
//           "Bluetooth is Off",
//           "Please turn on Bluetooth to use this feature."
//         );
//         return false;
//       }

//       if (Platform.OS === "android") {
//         const granted = await this.requestAndroidPermissions();
//         if (!granted) {
//           console.log("BluetoothService: Permissions not granted");
//           return false;
//         }
//       }
//       console.log(
//         "BluetoothService: Bluetooth service initialized successfully"
//       );
//       return true;
//     } catch (error) {
//       console.error("BluetoothService: Error initializing:", error);
//       return false;
//     } finally {
//       this.isInitializing = false;
//     }
//   }

//   private async requestAndroidPermissions(): Promise<boolean> {
//     try {
//       const permissions = [
//         PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//         PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
//         PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
//       ];
//       const results = await PermissionsAndroid.requestMultiple(permissions);
//       const allGranted = Object.values(results).every(
//         (result) => result === PermissionsAndroid.RESULTS.GRANTED
//       );
//       console.log("BluetoothService: All permissions granted:", allGranted);
//       return allGranted;
//     } catch (error) {
//       console.error("BluetoothService: Error requesting permissions:", error);
//       return false;
//     }
//   }

//   async startScan(): Promise<void> {
//     if (this.isDestroyed || this.isScanning) {
//       return;
//     }
//     try {
//       this.discoveredDevices.clear();
//       this.isScanning = true;
//       console.log("BluetoothService: Starting Bluetooth scan...");

//       if (!this.realBleManager) {
//         throw new Error("Bluetooth manager not initialized");
//       }

//       this.realBleManager.startDeviceScan(null, null, (error, device) => {
//         if (error) {
//           console.error("BluetoothService: Scan error:", error);
//           this.stopScan();
//           return;
//         }
//         if (device) {
//           this.handleDiscoveredDevice({
//             id: device.id,
//             name: device.name,
//             rssi: device.rssi,
//             isConnectable: device.isConnectable,
//             manufacturerData: device.manufacturerData,
//             serviceUUIDs: device.serviceUUIDs,
//           });
//         }
//       });

//       this.scanTimeout = setTimeout(() => {
//         console.log("BluetoothService: Scan timeout reached, stopping scan");
//         this.stopScan();
//       }, 15000);
//     } catch (error) {
//       console.error("BluetoothService: Error starting scan:", error);
//       this.isScanning = false;
//     }
//   }

//   async stopScan(): Promise<void> {
//     if (!this.isScanning || this.isDestroyed) {
//       return;
//     }
//     try {
//       if (this.scanTimeout) {
//         clearTimeout(this.scanTimeout);
//         this.scanTimeout = null;
//       }
//       this.realBleManager?.stopDeviceScan();
//       this.isScanning = false;
//       console.log("BluetoothService: Stopped Bluetooth scan");
//     } catch (error) {
//       console.error("BluetoothService: Error stopping scan:", error);
//     }
//   }

//   private async saveDevicesToStorage(): Promise<void> {
//     try {
//       const discovered = JSON.stringify(
//         Array.from(this.discoveredDevices.values())
//       );
//       const connected = JSON.stringify(
//         Array.from(this.connectedDevices.values())
//       );
//       await AsyncStorage.setItem("bluetooth_discovered_devices", discovered);
//       await AsyncStorage.setItem("bluetooth_connected_devices", connected);
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error saving devices to storage:",
//         error
//       );
//     }
//   }

//   private async loadDevicesFromStorage(): Promise<void> {
//     try {
//       const discoveredJson = await AsyncStorage.getItem(
//         "bluetooth_discovered_devices"
//       );
//       const connectedJson = await AsyncStorage.getItem(
//         "bluetooth_connected_devices"
//       );
//       if (discoveredJson) {
//         const devices: BluetoothDevice[] = JSON.parse(discoveredJson);
//         this.discoveredDevices = new Map(devices.map((d) => [d.id, d]));
//       }
//       if (connectedJson) {
//         const devices: BluetoothDevice[] = JSON.parse(connectedJson);
//         this.connectedDevices = new Map(devices.map((d) => [d.id, d]));
//       }
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error loading devices from storage:",
//         error
//       );
//     }
//   }

//   private handleDiscoveredDevice(device: BluetoothDevice): void {
//     if (this.isDestroyed) return;
//     if (!this.discoveredDevices.has(device.id)) {
//       console.log("BluetoothService: Discovered new device:", device);
//       this.discoveredDevices.set(device.id, device);
//     }
//   }

//   getDiscoveredDevices(): BluetoothDevice[] {
//     return Array.from(this.discoveredDevices.values());
//   }

//   getAllDevices(): BluetoothDevice[] {
//     const all = new Map<string, BluetoothDevice>();
//     this.discoveredDevices.forEach((value, key) => all.set(key, value));
//     this.connectedDevices.forEach((value, key) => all.set(key, value));
//     return Array.from(all.values());
//   }

//   async connectToDevice(deviceId: string): Promise<Device | null> {
//     if (this.isDestroyed || !this.realBleManager) {
//       console.log("BluetoothService: Service destroyed or not initialized.");
//       return null;
//     }
//     if (this.isConnecting) {
//       console.log("BluetoothService: Already attempting to connect.");
//       return null;
//     }

//     try {
//       this.isConnecting = true;
//       console.log("BluetoothService: Connecting to device:", deviceId);

//       this.realBleManager.onDeviceDisconnected(deviceId, (error, device) => {
//         console.error(
//           `BluetoothService: Device ${device?.id} disconnected unexpectedly!`,
//           error
//         );
//         this.connectedDevices.delete(deviceId);
//         this.writableCharacteristics.delete(deviceId);
//         this.saveDevicesToStorage();
//         Alert.alert(
//           "Connection Lost",
//           `Device ${device?.name || "Unknown"} has disconnected.`
//         );
//       });

//       await this.stopScan();

//       const device = await this.realBleManager.connectToDevice(deviceId, {
//         timeout: 15000,
//       });
//       console.log(
//         "BluetoothService: Device connected, discovering services..."
//       );
//       await device.discoverAllServicesAndCharacteristics();
//       await this.findWritableCharacteristic(deviceId); // Discover and store writable characteristic

//       const updatedDevice = await device.readRSSI();

//       const bluetoothDevice: BluetoothDevice = {
//         id: device.id,
//         name: device.name,
//         rssi: updatedDevice.rssi,
//         isConnectable: true,
//         manufacturerData: device.manufacturerData,
//         serviceUUIDs: (await device.services()).map((s) => s.uuid),
//       };

//       this.connectedDevices.set(deviceId, bluetoothDevice);
//       await this.saveDevicesToStorage();

//       console.log(
//         "BluetoothService: Successfully connected and setup device:",
//         device.name
//       );
//       return device;
//     } catch (error) {
//       console.error("BluetoothService: Error connecting to device:", error);
//       return null;
//     } finally {
//       this.isConnecting = false;
//     }
//   }

//   async disconnectDevice(deviceId: string): Promise<void> {
//     if (this.isDestroyed || !this.realBleManager) return;
//     try {
//       console.log("BluetoothService: Disconnecting from device:", deviceId);
//       await this.realBleManager.cancelDeviceConnection(deviceId);
//       this.connectedDevices.delete(deviceId);
//       this.writableCharacteristics.delete(deviceId);
//       await this.saveDevicesToStorage();
//       console.log("BluetoothService: Successfully disconnected.");
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error disconnecting from device:",
//         error
//       );
//     }
//   }

//   async isDeviceConnected(deviceId: string): Promise<boolean> {
//     if (this.isDestroyed || !this.realBleManager) return false;
//     try {
//       return await this.realBleManager.isDeviceConnected(deviceId);
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error checking connection status:",
//         error
//       );
//       return false;
//     }
//   }

//   async findWritableCharacteristic(
//     deviceId: string
//   ): Promise<{ serviceUUID: string; characteristicUUID: string } | undefined> {
//     if (!this.realBleManager) return undefined;
//     console.log(`Discovering services for device ${deviceId}`);
//     try {
//       await this.realBleManager.discoverAllServicesAndCharacteristicsForDevice(
//         deviceId
//       );
//       const services = await this.realBleManager.servicesForDevice(deviceId);
//       for (const service of services) {
//         const characteristics =
//           await this.realBleManager.characteristicsForDevice(
//             deviceId,
//             service.uuid
//           );
//         for (const characteristic of characteristics) {
//           if (
//             characteristic.isWritableWithResponse ||
//             characteristic.isWritableWithoutResponse
//           ) {
//             const writable = {
//               serviceUUID: service.uuid,
//               characteristicUUID: characteristic.uuid,
//             };
//             this.writableCharacteristics.set(deviceId, writable);
//             console.log(
//               `Found writable characteristic for ${deviceId}:`,
//               writable
//             );
//             return writable;
//           }
//         }
//       }
//       console.log(`No writable characteristic found for ${deviceId}`);
//       return undefined;
//     } catch (error) {
//       console.error("Error finding writable characteristic:", error);
//       return undefined;
//     }
//   }

//   async writeCharacteristic(deviceId: string, value: string): Promise<boolean> {
//     if (this.isDestroyed || !this.realBleManager) return false;
//     try {
//       let writable = this.writableCharacteristics.get(deviceId);
//       if (!writable) {
//         writable = await this.findWritableCharacteristic(deviceId);
//         if (!writable) {
//           console.error(
//             `No writable characteristic stored for device ${deviceId}. Cannot print.`
//           );
//           return false;
//         }
//       }
//       const isConnected = await this.isDeviceConnected(deviceId);
//       if (!isConnected) {
//         console.log(
//           `Device ${deviceId} not connected. Attempting to reconnect...`
//         );
//         const device = await this.connectToDevice(deviceId);
//         if (!device) {
//           console.error(`Failed to reconnect to device ${deviceId}`);
//           return false;
//         }
//       }
//       await this.realBleManager.writeCharacteristicWithResponseForDevice(
//         deviceId,
//         writable.serviceUUID,
//         writable.characteristicUUID,
//         value
//       );
//       console.log(
//         `Successfully wrote to characteristic for device ${deviceId}`
//       );
//       return true;
//     } catch (error) {
//       console.error(
//         `Failed to write to characteristic for device ${deviceId}:`,
//         error
//       );
//       return false;
//     }
//   }

//   async subscribeToCharacteristic(
//     deviceId: string,
//     serviceUUID: string,
//     characteristicUUID: string,
//     callback: (value: string | null) => void
//   ): Promise<boolean> {
//     if (this.isDestroyed || !this.realBleManager) return false;
//     try {
//       const isConnected = await this.isDeviceConnected(deviceId);
//       if (!isConnected) {
//         throw new Error("Device is not connected");
//       }
//       this.realBleManager.monitorCharacteristicForDevice(
//         deviceId,
//         serviceUUID,
//         characteristicUUID,
//         (error, characteristic) => {
//           if (error) {
//             console.error(
//               "BluetoothService: Characteristic monitoring error:",
//               error
//             );
//             if (error.message.includes("is not connected")) {
//               this.connectedDevices.delete(deviceId);
//             }
//             callback(null);
//             return;
//           }
//           callback(characteristic?.value ?? null);
//         }
//       );
//       console.log(
//         `BluetoothService: Successfully subscribed to ${serviceUUID}/${characteristicUUID}`
//       );
//       return true;
//     } catch (error) {
//       console.error(
//         "BluetoothService: Error subscribing to characteristic:",
//         error
//       );
//       return false;
//     }
//   }

//   destroy(): void {
//     if (this.isDestroyed) return;
//     console.log("BluetoothService: Destroying Bluetooth service");
//     this.isDestroyed = true;
//     this.stopScan();
//     this.realBleManager?.destroy();
//     this.realBleManager = null;
//   }

//   recreate(): void {
//     if (!this.isDestroyed) return;
//     console.log("BluetoothService: Recreating service");
//     this.isDestroyed = false;
//     this.initializeRealBluetooth();
//   }

//   isCurrentlyScanning(): boolean {
//     return this.isScanning;
//   }

//   isServiceDestroyed(): boolean {
//     return this.isDestroyed;
//   }
// }

// const bluetoothService = BluetoothService.getInstance();
// export default bluetoothService;


import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, PermissionsAndroid, Platform } from "react-native";
import { BleManager, Device } from "react-native-ble-plx";

export interface BluetoothDevice {
  id: string;
  name: string | null;
  rssi: number | null;
  isConnectable: boolean | null;
  manufacturerData?: string | null;
  serviceUUIDs?: string[] | null;
}

class BluetoothService {
  private static instance: BluetoothService;
  private isScanning: boolean = false;
  private discoveredDevices: Map<string, BluetoothDevice> = new Map();
  private connectedDevices: Map<string, BluetoothDevice> = new Map();
  private scanTimeout: ReturnType<typeof setTimeout> | null = null;
  private realBleManager: BleManager | null = null;
  private isInitializing: boolean = false;
  private isDestroyed: boolean = false;
  private isConnecting: boolean = false;
  private writableCharacteristics: Map<
    string,
    { serviceUUID: string; characteristicUUID: string }
  > = new Map();

  private constructor() {
    console.log("BluetoothService: Using real Bluetooth implementation");
    this.initializeRealBluetooth();
    // Add global state change listener
    this.realBleManager = new BleManager();
    this.realBleManager.onStateChange((state) => {
      if (state === "PoweredOff") {
        console.warn("Bluetooth powered off. Please enable Bluetooth.");
        Alert.alert(
          "Bluetooth Off",
          "Please enable Bluetooth to use this feature."
        );
      }
    }, true);
  }

  public static getInstance(): BluetoothService {
    if (!BluetoothService.instance) {
      BluetoothService.instance = new BluetoothService();
    }
    return BluetoothService.instance;
  }

  private async initializeRealBluetooth() {
    if (this.isDestroyed || this.realBleManager) {
      return;
    }
    try {
      console.log(
        "BluetoothService: Attempting to create BleManager instance..."
      );
      this.realBleManager = new BleManager();
      console.log("BluetoothService: Real Bluetooth manager initialized");
      const state = await this.realBleManager.state();
      console.log("BluetoothService: Initial Bluetooth state:", state);
    } catch (error) {
      console.error(
        "BluetoothService: Failed to initialize real Bluetooth:",
        error
      );
      this.realBleManager = null;
    }
  }

  async initialize(): Promise<boolean> {
    if (this.isDestroyed) {
      this.recreate();
    }
    if (this.isInitializing) {
      return false;
    }
    this.isInitializing = true;

    await this.loadDevicesFromStorage();

    try {
      console.log("BluetoothService: Initializing real Bluetooth service");
      if (!this.realBleManager) {
        await this.initializeRealBluetooth();
      }

      if (!this.realBleManager) {
        console.log("BluetoothService: Failed to create Bluetooth manager");
        return false;
      }

      const state = await this.realBleManager.state();
      if (state === "PoweredOff") {
        Alert.alert(
          "Bluetooth is Off",
          "Please turn on Bluetooth to use this feature."
        );
        return false;
      }

      if (Platform.OS === "android") {
        const granted = await this.requestAndroidPermissions();
        if (!granted) {
          console.log("BluetoothService: Permissions not granted");
          return false;
        }
      }
      console.log(
        "BluetoothService: Bluetooth service initialized successfully"
      );
      return true;
    } catch (error) {
      console.error("BluetoothService: Error initializing:", error);
      return false;
    } finally {
      this.isInitializing = false;
    }
  }

  private async requestAndroidPermissions(): Promise<boolean> {
    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ];
      const results = await PermissionsAndroid.requestMultiple(permissions);
      const allGranted = Object.values(results).every(
        (result) => result === PermissionsAndroid.RESULTS.GRANTED
      );
      console.log("BluetoothService: All permissions granted:", allGranted);
      return allGranted;
    } catch (error) {
      console.error("BluetoothService: Error requesting permissions:", error);
      return false;
    }
  }

  async startScan(): Promise<void> {
    if (this.isDestroyed || this.isScanning) {
      return;
    }
    try {
      this.discoveredDevices.clear();
      this.isScanning = true;
      console.log("BluetoothService: Starting Bluetooth scan...");

      if (!this.realBleManager) {
        throw new Error("Bluetooth manager not initialized");
      }

      this.realBleManager.startDeviceScan(null, null, (error, device) => {
        if (error) {
          console.error("BluetoothService: Scan error:", error);
          this.stopScan();
          return;
        }
        if (device) {
          this.handleDiscoveredDevice({
            id: device.id,
            name: device.name,
            rssi: device.rssi,
            isConnectable: device.isConnectable,
            manufacturerData: device.manufacturerData,
            serviceUUIDs: device.serviceUUIDs,
          });
        }
      });

      this.scanTimeout = setTimeout(() => {
        console.log("BluetoothService: Scan timeout reached, stopping scan");
        this.stopScan();
      }, 15000);
    } catch (error) {
      console.error("BluetoothService: Error starting scan:", error);
      this.isScanning = false;
    }
  }

  async stopScan(): Promise<void> {
    if (!this.isScanning || this.isDestroyed) {
      return;
    }
    try {
      if (this.scanTimeout) {
        clearTimeout(this.scanTimeout);
        this.scanTimeout = null;
      }
      this.realBleManager?.stopDeviceScan();
      this.isScanning = false;
      console.log("BluetoothService: Stopped Bluetooth scan");
    } catch (error) {
      console.error("BluetoothService: Error stopping scan:", error);
    }
  }

  private async saveDevicesToStorage(): Promise<void> {
    try {
      const discovered = JSON.stringify(
        Array.from(this.discoveredDevices.values())
      );
      const connected = JSON.stringify(
        Array.from(this.connectedDevices.values())
      );
      await AsyncStorage.setItem("bluetooth_discovered_devices", discovered);
      await AsyncStorage.setItem("bluetooth_connected_devices", connected);
    } catch (error) {
      console.error(
        "BluetoothService: Error saving devices to storage:",
        error
      );
    }
  }

  private async loadDevicesFromStorage(): Promise<void> {
    try {
      const discoveredJson = await AsyncStorage.getItem(
        "bluetooth_discovered_devices"
      );
      const connectedJson = await AsyncStorage.getItem(
        "bluetooth_connected_devices"
      );
      if (discoveredJson) {
        const devices: BluetoothDevice[] = JSON.parse(discoveredJson);
        this.discoveredDevices = new Map(devices.map((d) => [d.id, d]));
      }
      if (connectedJson) {
        const devices: BluetoothDevice[] = JSON.parse(connectedJson);
        this.connectedDevices = new Map(devices.map((d) => [d.id, d]));
      }
    } catch (error) {
      console.error(
        "BluetoothService: Error loading devices from storage:",
        error
      );
    }
  }

  private handleDiscoveredDevice(device: BluetoothDevice): void {
    if (this.isDestroyed) return;
    if (!this.discoveredDevices.has(device.id)) {
      console.log("BluetoothService: Discovered new device:", device);
      this.discoveredDevices.set(device.id, device);
    }
  }

  getDiscoveredDevices(): BluetoothDevice[] {
    return Array.from(this.discoveredDevices.values());
  }

  getAllDevices(): BluetoothDevice[] {
    const all = new Map<string, BluetoothDevice>();
    this.discoveredDevices.forEach((value, key) => all.set(key, value));
    this.connectedDevices.forEach((value, key) => all.set(key, value));
    return Array.from(all.values());
  }

  async connectToDevice(deviceId: string): Promise<Device | null> {
    if (this.isDestroyed || !this.realBleManager) {
      console.log("BluetoothService: Service destroyed or not initialized.");
      return null;
    }
    if (this.isConnecting) {
      console.log("BluetoothService: Already attempting to connect.");
      return null;
    }

    try {
      this.isConnecting = true;
      console.log("BluetoothService: Connecting to device:", deviceId);

      this.realBleManager.onDeviceDisconnected(deviceId, (error, device) => {
        console.error(
          `BluetoothService: Device ${device?.id} disconnected unexpectedly!`,
          error
        );
        this.connectedDevices.delete(deviceId);
        this.writableCharacteristics.delete(deviceId);
        this.saveDevicesToStorage();
        Alert.alert(
          "Connection Lost",
          `Device ${device?.name || "Unknown"} has disconnected.`
        );
      });

      await this.stopScan();

      const device = await this.realBleManager.connectToDevice(deviceId, {
        timeout: 15000,
      });
      console.log(
        "BluetoothService: Device connected, discovering services..."
      );
      await device.discoverAllServicesAndCharacteristics();
      await this.findWritableCharacteristic(deviceId); // Discover and store writable characteristic

      const updatedDevice = await device.readRSSI();

      const bluetoothDevice: BluetoothDevice = {
        id: device.id,
        name: device.name,
        rssi: updatedDevice.rssi,
        isConnectable: true,
        manufacturerData: device.manufacturerData,
        serviceUUIDs: (await device.services()).map((s) => s.uuid),
      };

      this.connectedDevices.set(deviceId, bluetoothDevice);
      await this.saveDevicesToStorage();

      console.log(
        "BluetoothService: Successfully connected and setup device:",
        device.name
      );
      return device;
    } catch (error) {
      console.error("BluetoothService: Error connecting to device:", error);
      return null;
    } finally {
      this.isConnecting = false;
    }
  }

  async disconnectDevice(deviceId: string): Promise<void> {
    if (this.isDestroyed || !this.realBleManager) return;
    try {
      console.log("BluetoothService: Disconnecting from device:", deviceId);
      await this.realBleManager.cancelDeviceConnection(deviceId);
      this.connectedDevices.delete(deviceId);
      this.writableCharacteristics.delete(deviceId);
      await this.saveDevicesToStorage();
      console.log("BluetoothService: Successfully disconnected.");
    } catch (error) {
      console.error(
        "BluetoothService: Error disconnecting from device:",
        error
      );
    }
  }

  async isDeviceConnected(deviceId: string): Promise<boolean> {
    if (this.isDestroyed || !this.realBleManager) return false;
    try {
      return await this.realBleManager.isDeviceConnected(deviceId);
    } catch (error) {
      console.error(
        "BluetoothService: Error checking connection status:",
        error
      );
      return false;
    }
  }

  async findWritableCharacteristic(
    deviceId: string
  ): Promise<{ serviceUUID: string; characteristicUUID: string } | undefined> {
    if (!this.realBleManager) return undefined;
    console.log(`Discovering services for device ${deviceId}`);
    try {
      await this.realBleManager.discoverAllServicesAndCharacteristicsForDevice(
        deviceId
      );
      const services = await this.realBleManager.servicesForDevice(deviceId);
      for (const service of services) {
        const characteristics =
          await this.realBleManager.characteristicsForDevice(
            deviceId,
            service.uuid
          );
        for (const characteristic of characteristics) {
          if (
            characteristic.isWritableWithResponse ||
            characteristic.isWritableWithoutResponse
          ) {
            const writable = {
              serviceUUID: service.uuid,
              characteristicUUID: characteristic.uuid,
            };
            this.writableCharacteristics.set(deviceId, writable);
            console.log(
              `Found writable characteristic for ${deviceId}:`,
              writable
            );
            return writable;
          }
        }
      }
      console.log(`No writable characteristic found for ${deviceId}`);
      return undefined;
    } catch (error) {
      console.error("Error finding writable characteristic:", error);
      return undefined;
    }
  }

  async writeCharacteristic(deviceId: string, value: string): Promise<boolean> {
    if (this.isDestroyed || !this.realBleManager) return false;
    try {
      let writable = this.writableCharacteristics.get(deviceId);
      if (!writable) {
        writable = await this.findWritableCharacteristic(deviceId);
        if (!writable) {
          console.error(
            `No writable characteristic stored for device ${deviceId}. Cannot print.`
          );
          return false;
        }
      }
      const isConnected = await this.isDeviceConnected(deviceId);
      if (!isConnected) {
        console.log(
          `Device ${deviceId} not connected. Attempting to reconnect...`
        );
        const device = await this.connectToDevice(deviceId);
        if (!device) {
          console.error(`Failed to reconnect to device ${deviceId}`);
          return false;
        }
      }
      await this.realBleManager.writeCharacteristicWithResponseForDevice(
        deviceId,
        writable.serviceUUID,
        writable.characteristicUUID,
        value
      );
      console.log(
        `Successfully wrote to characteristic for device ${deviceId}`
      );
      return true;
    } catch (error) {
      console.error(
        `Failed to write to characteristic for device ${deviceId}:`,
        error
      );
      return false;
    }
  }

  // Replace the entire function with this one

  async subscribeToCharacteristic(
    deviceId: string,
    serviceUUID: string,
    characteristicUUID: string,
    callback: (value: string | null) => void
  ): Promise<boolean> {
    if (this.isDestroyed || !this.realBleManager) return false;

    try {
      const isConnected = await this.isDeviceConnected(deviceId);
      if (!isConnected) {
        console.log(`Device ${deviceId} is not connected. Attempting to reconnect...`);
        const connectedDevice = await this.connectToDevice(deviceId);
        if (!connectedDevice) {
          throw new Error("Device could not be reconnected.");
        }
      }

      console.log(`Ensuring services are discovered for ${deviceId}...`);
      await this.realBleManager.discoverAllServicesAndCharacteristicsForDevice(
        deviceId
      );
      
      // --- NEW: VERIFICATION STEP ---
      // After discovery, get the list of available services to verify.
      const services = await this.realBleManager.servicesForDevice(deviceId);
      const availableServiceUUIDs = services.map((s) => s.uuid.toUpperCase());
      console.log(
        `[Verification] Available services for ${deviceId}:`,
        JSON.stringify(availableServiceUUIDs)
      );

      // Check if our target service (FFE0) is in the list.
      if (!availableServiceUUIDs.includes(serviceUUID.toUpperCase())) {
        console.error(
          `[Verification FAILED] Service ${serviceUUID} was NOT FOUND for device ${deviceId} after discovery.`
        );
        // Optional: You could add a retry mechanism here with a short delay.
        throw new Error(`Critical Error: Service ${serviceUUID} not found.`);
      }

      console.log(
        `[Verification SUCCESS] Service ${serviceUUID} found. Proceeding to subscribe.`
      );
      // --- END of VERIFICATION STEP ---


      this.realBleManager.monitorCharacteristicForDevice(
        deviceId,
        serviceUUID,
        characteristicUUID,
        (error, characteristic) => {
          if (error) {
            console.error(
              "BluetoothService: Characteristic monitoring error:",
              error
            );
            if (error.message.includes("is not connected")) {
              this.connectedDevices.delete(deviceId);
            }
            callback(null);
            return;
          }
          callback(characteristic?.value ?? null);
        }
      );
      console.log(
        `BluetoothService: Successfully subscribed to ${serviceUUID}/${characteristicUUID}`
      );
      return true;
    } catch (error) {
      console.error(
        "BluetoothService: Error subscribing to characteristic:",
        error
      );
      return false;
    }
  }

  destroy(): void {
    if (this.isDestroyed) return;
    console.log("BluetoothService: Destroying Bluetooth service");
    this.isDestroyed = true;
    this.stopScan();
    this.realBleManager?.destroy();
    this.realBleManager = null;
  }

  recreate(): void {
    if (!this.isDestroyed) return;
    console.log("BluetoothService: Recreating service");
    this.isDestroyed = false;
    this.initializeRealBluetooth();
  }

  isCurrentlyScanning(): boolean {
    return this.isScanning;
  }

  isServiceDestroyed(): boolean {
    return this.isDestroyed;
  }
}

const bluetoothService = BluetoothService.getInstance();
export default bluetoothService;