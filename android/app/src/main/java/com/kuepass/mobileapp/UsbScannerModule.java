package com.kuepass.mobileapp;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.hardware.usb.UsbDevice;
import android.hardware.usb.UsbDeviceConnection;
import android.hardware.usb.UsbManager;
import android.util.Log;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.HashMap;
import java.util.Map;

public class UsbScannerModule extends ReactContextBaseJavaModule {
    private static final String TAG = "UsbScannerModule";
    private static final String ACTION_USB_PERMISSION = "com.kuepass.mobileapp.USB_PERMISSION";
    private static final String EVENT_USB_DATA_RECEIVED = "usbDataReceived";

    private ReactApplicationContext reactContext;
    private UsbManager usbManager;
    private UsbDevice usbDevice;
    private UsbDeviceConnection usbConnection;
    private boolean isInitialized = false;

    public UsbScannerModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
        this.usbManager = (UsbManager) reactContext.getSystemService(Context.USB_SERVICE);
    }

    @Override
    public String getName() {
        return "UsbScannerModule";
    }

    @ReactMethod
    public void initialize(Promise promise) {
        try {
            Log.d(TAG, "Initializing USB scanner module");
            
            // Register USB permission receiver
            IntentFilter filter = new IntentFilter(ACTION_USB_PERMISSION);
            reactContext.registerReceiver(usbPermissionReceiver, filter);
            
            isInitialized = true;
            Log.d(TAG, "USB scanner module initialized successfully");
            promise.resolve(true);
        } catch (Exception e) {
            Log.e(TAG, "Failed to initialize USB scanner module", e);
            promise.reject("INIT_ERROR", "Failed to initialize USB scanner module", e);
        }
    }

    @ReactMethod
    public void findScannerDevice(Promise promise) {
        try {
            Log.d(TAG, "Searching for USB scanner device");
            
            if (usbManager == null) {
                promise.reject("USB_MANAGER_NULL", "USB Manager is not available");
                return;
            }

            HashMap<String, UsbDevice> deviceList = usbManager.getDeviceList();
            if (deviceList.isEmpty()) {
                Log.w(TAG, "No USB devices found");
                promise.resolve(null);
                return;
            }

            // Look for common USB scanner vendor/product IDs
            for (UsbDevice device : deviceList.values()) {
                Log.d(TAG, "Found USB device: " + device.getDeviceName() + 
                      " (VID: " + device.getVendorId() + ", PID: " + device.getProductId() + ")");
                
                // Check if this looks like a scanner (common scanner IDs)
                if (isScannerDevice(device)) {
                    usbDevice = device;
                    Log.d(TAG, "Found USB scanner: " + device.getDeviceName());
                    
                    WritableMap deviceInfo = Arguments.createMap();
                    deviceInfo.putString("deviceName", device.getDeviceName());
                    deviceInfo.putInt("vendorId", device.getVendorId());
                    deviceInfo.putInt("productId", device.getProductId());
                    deviceInfo.putString("manufacturerName", device.getManufacturerName());
                    deviceInfo.putString("productName", device.getProductName());
                    
                    promise.resolve(deviceInfo);
                    return;
                }
            }

            Log.w(TAG, "No USB scanner device found");
            promise.resolve(null);
        } catch (Exception e) {
            Log.e(TAG, "Error finding scanner device", e);
            promise.reject("FIND_DEVICE_ERROR", "Error finding scanner device", e);
        }
    }

    @ReactMethod
    public void requestPermission(Promise promise) {
        try {
            if (usbDevice == null) {
                promise.reject("NO_DEVICE", "No USB device selected");
                return;
            }

            if (usbManager.hasPermission(usbDevice)) {
                Log.d(TAG, "Already have permission for USB device");
                promise.resolve(true);
                return;
            }

            Log.d(TAG, "Requesting permission for USB device");
            PendingIntent permissionIntent = PendingIntent.getBroadcast(
                reactContext, 0, new Intent(ACTION_USB_PERMISSION), 
                PendingIntent.FLAG_IMMUTABLE
            );
            usbManager.requestPermission(usbDevice, permissionIntent);
            promise.resolve(true);
        } catch (Exception e) {
            Log.e(TAG, "Error requesting USB permission", e);
            promise.reject("PERMISSION_ERROR", "Error requesting USB permission", e);
        }
    }

    @ReactMethod
    public void connectDevice(Promise promise) {
        try {
            if (usbDevice == null) {
                promise.reject("NO_DEVICE", "No USB device selected");
                return;
            }

            if (!usbManager.hasPermission(usbDevice)) {
                promise.reject("NO_PERMISSION", "No permission for USB device");
                return;
            }

            Log.d(TAG, "Connecting to USB device");
            usbConnection = usbManager.openDevice(usbDevice);
            
            if (usbConnection == null) {
                promise.reject("CONNECTION_FAILED", "Failed to open USB connection");
                return;
            }

            // Start reading from the device
            startReading();
            
            Log.d(TAG, "Successfully connected to USB device");
            promise.resolve(true);
        } catch (Exception e) {
            Log.e(TAG, "Error connecting to USB device", e);
            promise.reject("CONNECTION_ERROR", "Error connecting to USB device", e);
        }
    }

    @ReactMethod
    public void disconnectDevice() {
        try {
            Log.d(TAG, "Disconnecting USB device");
            
            if (usbConnection != null) {
                usbConnection.close();
                usbConnection = null;
            }
            
            if (usbDevice != null) {
                usbDevice = null;
            }
            
            Log.d(TAG, "USB device disconnected");
        } catch (Exception e) {
            Log.e(TAG, "Error disconnecting USB device", e);
        }
    }

    @ReactMethod
    public void getDeviceInfo(Promise promise) {
        try {
            if (usbDevice == null) {
                promise.resolve(null);
                return;
            }

            WritableMap deviceInfo = Arguments.createMap();
            deviceInfo.putString("deviceName", usbDevice.getDeviceName());
            deviceInfo.putInt("vendorId", usbDevice.getVendorId());
            deviceInfo.putInt("productId", usbDevice.getProductId());
            deviceInfo.putString("manufacturerName", usbDevice.getManufacturerName());
            deviceInfo.putString("productName", usbDevice.getProductName());
            deviceInfo.putInt("interfaceCount", usbDevice.getInterfaceCount());
            deviceInfo.putBoolean("isConnected", usbConnection != null);
            
            promise.resolve(deviceInfo);
        } catch (Exception e) {
            Log.e(TAG, "Error getting device info", e);
            promise.reject("DEVICE_INFO_ERROR", "Error getting device info", e);
        }
    }

    @ReactMethod
    public void testConnection(Promise promise) {
        try {
            if (usbDevice == null) {
                promise.reject("NO_DEVICE", "No USB device connected");
                return;
            }

            if (usbConnection == null) {
                promise.reject("NO_CONNECTION", "No USB connection established");
                return;
            }

            // Test the connection by trying to claim an interface
            boolean claimed = usbConnection.claimInterface(usbDevice.getInterface(0), true);
            
            WritableMap result = Arguments.createMap();
            result.putBoolean("claimed", claimed);
            result.putString("deviceName", usbDevice.getDeviceName());
            
            promise.resolve(result);
        } catch (Exception e) {
            Log.e(TAG, "Error testing connection", e);
            promise.reject("TEST_ERROR", "Error testing connection", e);
        }
    }

    private boolean isScannerDevice(UsbDevice device) {
        // Common USB scanner vendor/product IDs
        // You may need to adjust these based on your specific scanner
        int vendorId = device.getVendorId();
        int productId = device.getProductId();
        
        // Common scanner vendors
        return (vendorId == 0x0483 || // STMicroelectronics
                vendorId == 0x04b4 || // Cypress
                vendorId == 0x04cc || // Philips
                vendorId == 0x05e0 || // Symbol Technologies
                vendorId == 0x05e1 || // Symbol Technologies
                vendorId == 0x0bda || // Realtek
                vendorId == 0x0c2e || // Chipsbank
                vendorId == 0x0d8c || // C-Media Electronics
                vendorId == 0x0fce || // Sony Ericsson
                vendorId == 0x10c4 || // Cygnal Integrated Products
                vendorId == 0x12d1 || // Huawei Technologies
                vendorId == 0x13fe || // Kingston Technology
                vendorId == 0x14cd || // Super Top
                vendorId == 0x154b || // PNY
                vendorId == 0x18d1 || // Google
                vendorId == 0x1a86 || // QinHeng Electronics
                vendorId == 0x1b1c || // Corsair
                vendorId == 0x1d50 || // OpenMoko
                vendorId == 0x1e29 || // Festo
                vendorId == 0x1f75 || // Innostor Technology
                vendorId == 0x20a0 || // Clay Logic
                vendorId == 0x2341 || // Arduino SA
                vendorId == 0x239a || // Adafruit Industries
                vendorId == 0x24aa || // Agilent Technologies
                vendorId == 0x2717 || // Xiaomi
                vendorId == 0x2a03 || // Arduino LLC
                vendorId == 0x2b04 || // Pantech
                vendorId == 0x2c97 || // Adafruit Industries
                vendorId == 0x2d8e || // 8BitDo
                vendorId == 0x2e8a || // Raspberry Pi Foundation
                vendorId == 0x303a || // Espressif
                vendorId == 0x314b || // WaveShare
                vendorId == 0x3340 || // QinHeng Electronics
                vendorId == 0x342d || // QinHeng Electronics
                vendorId == 0x4034 || // Sonix Technology
                vendorId == 0x413c || // Dell
                vendorId == 0x4242 || // Generic
                vendorId == 0x483 ||  // STMicroelectronics
                vendorId == 0x4b4 ||  // Cypress
                vendorId == 0x4cc ||  // Philips
                vendorId == 0x5e0 ||  // Symbol Technologies
                vendorId == 0x5e1 ||  // Symbol Technologies
                vendorId == 0x8086 || // Intel
                vendorId == 0x8087 || // Intel
                vendorId == 0x80ee || // VirtualBox
                vendorId == 0x8352 || // Texas Instruments
                vendorId == 0x8564 || // Transcend Information
                vendorId == 0x8644 || // Intenso
                vendorId == 0x8bb ||  // Adafruit Industries
                vendorId == 0x9025 || // GEMBIRD
                vendorId == 0x951 ||  // E-TEN
                vendorId == 0x9d2 ||  // Garmin
                vendorId == 0xa5dc || // Unknown
                vendorId == 0xac8c || // Unknown
                vendorId == 0xadde || // Unknown
                vendorId == 0xb58e || // Unknown
                vendorId == 0xbbaa || // Unknown
                vendorId == 0xbeef || // Unknown
                vendorId == 0xc0de || // Unknown
                vendorId == 0xcafe || // Unknown
                vendorId == 0xdead || // Unknown
                vendorId == 0xdeaf || // Unknown
                vendorId == 0xfeed || // Unknown
                vendorId == 0xfffe);  // Unknown
    }

    private void startReading() {
        Log.d(TAG, "Starting USB data reading");
        
        new Thread(() -> {
            try {
                if (usbDevice == null || usbConnection == null) {
                    Log.e(TAG, "USB device or connection is null");
                    return;
                }

                // Find the correct interface and endpoint
                for (int i = 0; i < usbDevice.getInterfaceCount(); i++) {
                    android.hardware.usb.UsbInterface intf = usbDevice.getInterface(i);
                    Log.d(TAG, "Interface " + i + ": " + intf.getName());
                    
                    for (int j = 0; j < intf.getEndpointCount(); j++) {
                        android.hardware.usb.UsbEndpoint endpoint = intf.getEndpoint(j);
                        Log.d(TAG, "Endpoint " + j + ": " + endpoint.getEndpointNumber() + 
                              " (type: " + endpoint.getType() + ", direction: " + endpoint.getDirection() + ")");
                        
                        // Look for bulk input endpoint (data coming from device)
                        if (endpoint.getType() == android.hardware.usb.UsbConstants.USB_ENDPOINT_XFER_BULK &&
                            endpoint.getDirection() == android.hardware.usb.UsbConstants.USB_DIR_IN) {
                            
                            Log.d(TAG, "Found bulk input endpoint: " + endpoint.getEndpointNumber());
                            readFromEndpoint(endpoint);
                            return;
                        }
                    }
                }
                
                Log.w(TAG, "No suitable endpoint found for reading");
                
            } catch (Exception e) {
                Log.e(TAG, "Error in USB reading thread", e);
            }
        }).start();
    }

    private void readFromEndpoint(android.hardware.usb.UsbEndpoint endpoint) {
        Log.d(TAG, "Reading from endpoint: " + endpoint.getEndpointNumber());
        
        byte[] buffer = new byte[64];
        StringBuilder dataBuilder = new StringBuilder();
        
        while (usbConnection != null) {
            try {
                int bytesRead = usbConnection.bulkTransfer(endpoint, buffer, buffer.length, 1000);
                
                if (bytesRead > 0) {
                    Log.d(TAG, "Read " + bytesRead + " bytes from USB device");
                    
                    // Convert bytes to string (assuming ASCII/UTF-8)
                    String data = new String(buffer, 0, bytesRead, "UTF-8");
                    dataBuilder.append(data);
                    
                    // Check if we have a complete scan (usually ends with newline or carriage return)
                    if (data.contains("\n") || data.contains("\r")) {
                        String completeData = dataBuilder.toString().trim();
                        if (!completeData.isEmpty()) {
                            Log.d(TAG, "Complete scan data: " + completeData);
                            sendDataToReactNative(completeData);
                        }
                        dataBuilder.setLength(0); // Reset for next scan
                    }
                } else if (bytesRead == 0) {
                    // No data available, continue
                    Thread.sleep(10);
                } else {
                    // Error or timeout
                    Log.w(TAG, "USB transfer error or timeout: " + bytesRead);
                    break;
                }
                
            } catch (Exception e) {
                Log.e(TAG, "Error reading from USB endpoint", e);
                break;
            }
        }
        
        Log.d(TAG, "USB reading thread ended");
    }

    private void sendDataToReactNative(String data) {
        try {
            WritableMap params = Arguments.createMap();
            params.putString("data", data);
            
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit(EVENT_USB_DATA_RECEIVED, params);
                
            Log.d(TAG, "Sent data to React Native: " + data);
        } catch (Exception e) {
            Log.e(TAG, "Error sending data to React Native", e);
        }
    }

    private final BroadcastReceiver usbPermissionReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            String action = intent.getAction();
            if (ACTION_USB_PERMISSION.equals(action)) {
                synchronized (this) {
                    UsbDevice device = intent.getParcelableExtra(UsbManager.EXTRA_DEVICE);
                    if (intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)) {
                        if (device != null) {
                            Log.d(TAG, "USB permission granted for device: " + device.getDeviceName());
                            // Permission granted, you can now connect to the device
                        }
                    } else {
                        Log.w(TAG, "USB permission denied for device: " + device.getDeviceName());
                    }
                }
            }
        }
    };

    @Override
    public void onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy();
        
        try {
            if (usbPermissionReceiver != null) {
                reactContext.unregisterReceiver(usbPermissionReceiver);
            }
            disconnectDevice();
        } catch (Exception e) {
            Log.e(TAG, "Error cleaning up USB scanner module", e);
        }
    }
}
