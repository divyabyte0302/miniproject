# LifeSphere AI — Setup Guide

## Prerequisites

1. **Node.js**: v18.0 or higher
2. **Flutter SDK**: v3.16.0 or higher
3. **Android Studio**: Android SDK 34 (API 34, Android 14)
4. **Firebase CLI**: v12.0 or higher

---

## Local Setup Instructions

### 1. Web Application
```bash
# Clone the repository
git clone https://github.com/lifesphere-ai/lifesphere-platform.git
cd lifesphere-platform

# Install dependencies
npm install

# Start the development server
npm run dev
```

### 2. Android Studio Configuration
1. Open Android Studio and select **Open existing project**.
2. Select the root directory containing `pubspec.yaml` and `android/`.
3. Verify Flutter and Dart plugins are installed.
4. Run `flutter pub get` in the terminal.
5. Launch an Android Virtual Device (AVD) running API 34.
6. Press **Run** or execute:
   ```bash
   flutter run
   ```

### 3. Firebase Configuration
1. Ensure `firebase-blueprint.json` and `firestore.rules` are present.
2. Deploy Firestore security rules:
   ```bash
   firebase deploy --only firestore:rules
   ```
