# USB Scanner Setup Guide

This guide explains how to set up and use the USB scanner functionality in your KuePass mobile app.

## Overview

The USB scanner module allows your Android app to connect to USB barcode scanners and automatically read QR codes or barcodes. The scanned data is sent to your React Native app for processing.

## Files Created

1. **`android/app/src/main/java/com/kuepass/mobileapp/UsbScannerModule.java`** - Main USB scanner implementation
2. **`android/app/src/main/java/com/kuepass/mobileapp/UsbScannerPackage.java`** - React Native package registration
3. **Updated `MainApplication.kt`** - Added package registration
4. **Updated `AndroidManifest.xml`** - Added USB permissions and features

## Features

- ✅ Automatic USB device detection
- ✅ Permission handling
- ✅ Real-time data reading from USB devices
- ✅ Support for common USB scanner vendors
- ✅ Automatic data parsing and sending to React Native
- ✅ Connection management and cleanup

## Supported USB Scanners

The module supports common USB scanner vendors including:
- Symbol Technologies
- Honeywell
- Datalogic
- Motorola
- Generic USB HID devices
- And many more...

## Usage in React Native

### Basic Setup

```javascript
import { NativeModules, NativeEventEmitter } from 'react-native';

const { UsbScannerModule } = NativeModules;
const eventEmitter = new NativeEventEmitter(UsbScannerModule);

// Listen for scanned data
const subscription = eventEmitter.addListener('usbDataReceived', (data) => {
  console.log('Scanned data:', data.data);
  // Process the scanned data
});
```

### Available Methods

```javascript
// Initialize the module
await UsbScannerModule.initialize();

// Find and connect to a scanner device
const deviceInfo = await UsbScannerModule.findScannerDevice();
if (deviceInfo) {
  await UsbScannerModule.requestPermission();
  await UsbScannerModule.connectDevice();
}

// Get current device info
const info = await UsbScannerModule.getDeviceInfo();

// Test the connection
const testResult = await UsbScannerModule.testConnection();

// Disconnect when done
UsbScannerModule.disconnectDevice();
```

## Testing

1. **Connect a USB scanner** to your Android device
2. **Run the app** and navigate to the validation screen
3. **Select "External Scanner"** mode
4. **Scan a QR code** - the data should appear in the input field automatically

## Troubleshooting

### No USB devices found
- Check if your device supports USB host mode
- Ensure the scanner is properly connected
- Try a different USB cable

### Permission denied
- The app will automatically request USB permissions
- Grant permission when prompted

### No data received
- Check if the scanner is in the correct mode (HID or USB)
- Verify the scanner is working with other applications
- Check the Android logs for error messages

### Device not recognized
- The module includes common vendor IDs
- You may need to add your specific scanner's vendor ID to the `isScannerDevice()` method

## Adding Custom Scanner Support

If your scanner is not recognized, add its vendor ID to the `isScannerDevice()` method in `UsbScannerModule.java`:

```java
private boolean isScannerDevice(UsbDevice device) {
    int vendorId = device.getVendorId();
    
    // Add your scanner's vendor ID here
    return (vendorId == 0x0483 || // STMicroelectronics
            vendorId == 0x04b4 || // Cypress
            vendorId == 0xYOUR_VENDOR_ID || // Your scanner
            // ... other IDs
    );
}
```

## Logs and Debugging

Enable USB scanner logs in Android Studio:
1. Open Logcat
2. Filter by tag: `UsbScannerModule`
3. Look for messages like:
   - "Found USB scanner: /dev/bus/usb/001/002"
   - "USB permission granted"
   - "Read X bytes from USB device"
   - "Complete scan data: [scanned content]"

## Requirements

- Android device with USB host support
- USB scanner compatible with Android
- Android API level 21+ (Android 5.0+)

## Notes

- The module automatically handles USB permission requests
- Data is read continuously from the USB device
- Scanned data is sent to React Native as soon as it's received
- The module supports both QR codes and traditional barcodes
- Connection is automatically cleaned up when the app is closed
