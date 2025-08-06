# HospitalFront - React Native Expo Mobile App

A modern React Native mobile application built with Expo for hospital management.

## 🚀 Quick Start

### Prerequisites

- Node.js (18 or newer)
- npm or yarn
- Expo CLI (installed globally): `npm install -g @expo/cli`
- Expo Go app on your mobile device (for testing)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd HospitalFront
```

2. Install dependencies:
```bash
npm install
```

### Running the App

#### Development Mode
```bash
npm start
# or
expo start
```

This will open the Expo developer tools in your browser. You can then:
- Scan the QR code with the Expo Go app (iOS/Android)
- Press `i` to open iOS simulator
- Press `a` to open Android emulator
- Press `w` to open in web browser

#### Platform-Specific Commands
```bash
# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run in web browser
npm run web
```

## 📱 Project Structure

```
HospitalFront/
├── App.js              # Main app component
├── index.js            # Entry point
├── app.json            # Expo configuration
├── package.json        # Dependencies and scripts
├── assets/             # Images, icons, fonts
│   ├── icon.png
│   ├── splash-icon.png
│   ├── adaptive-icon.png
│   └── favicon.png
└── node_modules/       # Dependencies
```

## 🛠 Tech Stack

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and tools
- **React**: UI library (version 19.0.0)
- **Expo Status Bar**: Status bar component

## 📋 Available Scripts

- `npm start` - Start the Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser

## 🔧 Configuration

The app is configured through `app.json`:
- App name: HospitalFront
- Orientation: Portrait
- New Architecture: Enabled
- Edge-to-edge display on Android
- Tablet support on iOS

## 📱 Testing on Device

1. Install Expo Go from App Store (iOS) or Google Play (Android)
2. Run `npm start` in your project directory
3. Scan the QR code with Expo Go app
4. Your app will load on your device

## 🚀 Building for Production

### EAS Build (Recommended)
```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas login
eas build:configure

# Build for production
eas build --platform all
```

### Local Build
```bash
# For Android APK
expo export --platform android
expo run:android --variant release

# For iOS
expo export --platform ios
expo run:ios --configuration Release
```

## 🎯 Next Steps

1. **Set up navigation**: Install React Navigation
   ```bash
   npm install @react-navigation/native @react-navigation/stack
   expo install react-native-screens react-native-safe-area-context
   ```

2. **Add state management**: Consider Redux Toolkit or Zustand
   ```bash
   npm install @reduxjs/toolkit react-redux
   ```

3. **Add UI components**: Install a UI library like NativeBase or React Native Elements
   ```bash
   npm install native-base react-native-svg
   ```

4. **Add networking**: Install Axios for API calls
   ```bash
   npm install axios
   ```

## 📚 Useful Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Expo Go App](https://expo.dev/expo-go)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.