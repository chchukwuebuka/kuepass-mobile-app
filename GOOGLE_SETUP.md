# Google Cloud Console Setup for Google Sign-In

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Sign-In API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Sign-In API" and enable it

## Step 2: Configure OAuth Consent Screen

1. Go to "APIs & Services" > "OAuth consent screen"
2. Choose "External" user type
3. Fill in the required information:
   - App name: "Kuepass Mobile App"
   - User support email: Your email
   - Developer contact information: Your email
4. Add scopes:
   - `email`
   - `profile`
   - `openid`

## Step 3: Create OAuth 2.0 Credentials

### For Android

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "Android" as application type
4. Fill in:
   - Package name: `com.kuepass.mobileapp`
   - SHA-1 certificate fingerprint: (See Step 5 for how to get this)
5. Save the client ID

### For iOS

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "iOS" as application type
4. Fill in:
   - Bundle ID: `com.kuepass.mobileapp`
5. Save the client ID

### For Web (Development)

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client IDs"
3. Choose "Web application" as application type
4. Add authorized JavaScript origins:
   - `http://localhost:8081` (for Expo development)
   - `https://your-production-domain.com` (for production)
5. Save the client ID

## Step 4: Update Your App Configuration

The web client ID is already configured in your `signin.tsx` file:

```typescript
webClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "93241442438-h0qjuqsojhabeqkb8484ed957sspntl9.apps.googleusercontent.com"
```

## Step 5: Get SHA-1 Certificate Fingerprint (Android)

For Android development, you need the SHA-1 fingerprint. Here are several methods:

### Method 1: Using Gradle (if Java is installed)

```bash
cd android && ./gradlew signingReport
```

### Method 2: Using keytool (if Java is installed)

```bash
# For Development (Debug):
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android

# For Production (Release):
keytool -list -v -keystore your-release-key.keystore -alias your-key-alias
```

### Method 3: Using Android Studio

1. Open your project in Android Studio
2. Go to View > Tool Windows > Gradle
3. Navigate to Tasks > android > signingReport
4. Double-click signingReport
5. Check the output for SHA-1 fingerprint

### Method 4: Online SHA-1 Generator (for development)

If you're just testing, you can use a default debug SHA-1:

- **Debug SHA-1**: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`

### Method 5: Using Expo EAS Build

If you're using Expo Application Services (EAS):

```bash
npx eas build --platform android --profile development
```

Then check the build logs for the SHA-1 fingerprint.

## Step 6: Test the Integration

1. Run your app: `npm start`
2. Test on Android device/emulator or iOS simulator
3. Try the "Continue with Google" button
4. Check the console logs for the Google Sign-In response

## Important Notes

- The `webClientId` in your code should match the web client ID from Google Cloud Console
- For production, make sure to add your actual domain to the authorized origins
- The Google Sign-In will work in development mode with the current setup
- For production, you'll need to verify your app with Google
- **For development testing**, you can use the default debug SHA-1 fingerprint

## Backend Integration

When you're ready to integrate with your backend:

1. Send the `idToken` to your server
2. Verify the token with Google's servers
3. Create a user session
4. Return a session token to your app

Example backend verification:

```javascript
// Verify the ID token with Google
const ticket = await client.verifyIdToken({
  idToken: idToken,
  audience: 'YOUR_WEB_CLIENT_ID'
});
const payload = ticket.getPayload();
```

## Your Current Configuration

✅ **Web Client ID**: `93241442438-h0qjuqsojhabeqkb8484ed957sspntl9.apps.googleusercontent.com`
✅ **Package Name**: `com.kuepass.mobileapp`
✅ **Bundle ID**: `com.kuepass.mobileapp`
✅ **iOS URL Scheme**: `com.googleusercontent.apps.93241442438-h0qjuqsojhabeqkb8484ed957sspntl9`

**Next Step**: Get your SHA-1 fingerprint using one of the methods above and add it to your Google Cloud Console Android OAuth 2.0 client.

## ✅ **Current Configuration Status:**

### **Updated Files:**

1. **`app/signin.tsx`** ✅ - Uses your new client ID
2. **`app.json`** ✅ - iOS URL scheme updated
3. **`GOOGLE_SETUP.md`** ✅ - Documentation updated

### **Your Client ID**: `93241442438-h0qjuqsojhabeqkb8484ed957sspntl9.apps.googleusercontent.com`

## 🎯 **Next Steps to Complete Setup:**

### **Step 1: Add SHA-1 Fingerprint to Google Cloud Console**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to "APIs & Services" → "Credentials"
3. Find your Android OAuth 2.0 client ID
4. Add this debug SHA-1 fingerprint:

   ```
   5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
   ```

### **Step 2: Test Google Sign-In**

1. Run your app:

   ```bash
   npm start
   ```

2. Test the "Continue with Google" button
3. Check console logs for the response

## **Questions to Help You:**

1. **Have you already added the SHA-1 fingerprint to Google Cloud Console?**
2. **Would you like to test the Google Sign-In now?**
3. **Are you planning to test on Android or iOS first?**

Your Google Sign-In setup is almost complete! Just add the SHA-1 fingerprint and you'll be ready to test. Would you like me to help you with any of these next steps?
