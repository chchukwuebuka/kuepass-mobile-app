# Bluetooth Setup Guide

This app now supports real Bluetooth Low Energy (BLE) connectivity for connecting to external devices.

## 🚀 Development vs Production

### **Development Mode (Expo Go)**
- Uses **mock Bluetooth data** for testing
- Works immediately without additional setup
- Perfect for UI development and testing

### **Production Mode (Development Build)**
- Uses **real Bluetooth hardware**
- Requires one-time build setup
- Full Bluetooth functionality

## 📱 Setup for Real Bluetooth (Development Build)

### **Step 1: Install EAS CLI**
```bash
npm install -g eas-cli
```

### **Step 2: Configure EAS Build**
```bash
eas build:configure
```

### **Step 3: Create Development Build**
```bash
eas build --profile development --platform android
```

### **Step 4: Install the APK**
- Download the APK from the build link
- Install it on your Android device
- This replaces Expo Go with your custom app

### **Step 5: Start Development Server**
```bash
npx expo start
```

### **Step 6: Connect Your Device**
- Open your custom app (not Expo Go)
- It will connect to your development server
- Changes will reload instantly!

## 🔧 How It Works

1. **One-Time Build**: The APK includes all native code (Bluetooth, etc.)
2. **Fast Development**: All JavaScript changes reload instantly
3. **Real Hardware**: Full access to Bluetooth, camera, GPS, etc.

## 📋 Features

- **Real Device Scanning**: Scan for actual Bluetooth devices in range
- **Device Connection**: Connect to discovered devices
- **Device Management**: View device details, signal strength, and connection status
- **Data Communication**: Read/write characteristics and subscribe to notifications

## 🔍 Device Information Displayed

- **Device Name**: The name of the Bluetooth device (or device ID if no name)
- **Device ID**: Unique identifier for the device
- **Signal Strength**: RSSI value showing signal quality
- **Connectability**: Whether the device can be connected to
- **Manufacturer Data**: Additional device information if available

## ⚠️ Requirements

### Android
- **Bluetooth enabled** on your device
- **Location services enabled** (Android requirement)
- **Development build installed** (for real Bluetooth)

### iOS
- **Bluetooth enabled** on your device
- **Development build installed** (for real Bluetooth)

## 🛠️ Troubleshooting

### No Devices Found
- Make sure Bluetooth is enabled on your device
- Ensure the target device is in pairing/discovery mode
- Check that location services are enabled (Android)
- Try moving closer to the target device
- **Verify you're using the development build, not Expo Go**

### Connection Failed
- Make sure the device is still in range
- Check that the device supports BLE (Bluetooth Low Energy)
- Try disconnecting and reconnecting
- Restart the Bluetooth service on the target device

### Permission Issues
- Grant all requested permissions when prompted
- If permissions were denied, go to device settings and enable them manually
- Restart the app after granting permissions

### Development Build Issues
- Make sure you're using the custom APK, not Expo Go
- Check that the development server is running (`npx expo start`)
- Verify the app connects to the development server

## 🔧 Technical Details

The app uses a hybrid approach:

- **Development Mode**: Mock Bluetooth service for fast development
- **Production Mode**: `react-native-ble-plx` for real Bluetooth functionality

### **Supported Device Types**
- BLE-enabled printers
- BLE scanners
- IoT devices with BLE
- Smart devices with BLE support

## 🚀 Development Workflow

1. **Start with Expo Go**: Use mock data for initial development
2. **Create Development Build**: When ready for real Bluetooth testing
3. **Test with Real Devices**: Connect to actual Bluetooth hardware
4. **Fast Iteration**: All changes reload instantly in development build

## 📝 Development Notes

- The Bluetooth service automatically detects development vs production mode
- Mock data provides realistic device information for testing
- Real Bluetooth requires the development build APK
- All other features work the same in both modes
