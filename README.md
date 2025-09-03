# KuePass Mobile App

A React Native mobile application for event management and ticket validation, built with Expo.

## Features

- **Event Management**: Create and manage events
- **Ticket Validation**: Validate tickets using QR codes or external scanners
- **Bluetooth Integration**: Connect to external Bluetooth devices for printing and scanning
- **Analytics**: View event attendance and user statistics
- **CSV Export**: Export registered users data to CSV format for analysis

## CSV Export Feature

The app includes a CSV export functionality that allows you to export all registered users data for any event. Here's how it works:

### How to Export CSV

1. Navigate to an event's details page
2. Go to the "Analytics" tab
3. Select "Registered Users" sub-tab
4. Click the "Export as csv" button
5. The app will:
   - Fetch all registered users data for the event
   - Convert the data to CSV format
   - Generate a timestamped filename
   - Open the device's share dialog to save or share the file

### CSV Data Fields

The exported CSV includes the following fields:
- ID
- Name
- Email
- Phone Number
- Registration Date
- Ticket Type
- Payment Status
- Ticket Code
- Is Validated
- Validated At

### Technical Implementation

- Uses `expo-file-system` for file operations
- Uses `expo-sharing` for file sharing
- Properly escapes CSV values to handle special characters
- Includes error handling and user feedback
- Works on both Android and iOS devices

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
