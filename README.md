# Welcome to your Expo app 👋

## ⚠️ TODO: Expo SDK upgrade required before April 2027

Starting **April 2027**, Apple requires iOS uploads to App Store Connect to be built with the **iOS 27 SDK (Xcode 27)**. This app is on **Expo SDK 53** (React Native 0.79), which has no supported Xcode 27 path. Apps built with Xcode 27 must use the UIKit scene-based life cycle or they fail to launch on iOS 27.

iOS builds currently use the `macos-sequoia-15.6-xcode-26.2` EAS image (`eas.json`), which is fine until the cutoff.

Plan: upgrade to **Expo SDK 58** (Xcode 27 default; EAS image `sdk-58` / `macos-tahoe-26.6-xcode-27.x`). Breaking work involved:

- **Replace `expo-av`** (removed in SDK 55) with `expo-audio` / `expo-video`: `AudioRecorder`, `AudioEditor` playback, camera audio-session handling (`useCameraSetup`), video preview in `CameraComponent`, and `utils/permissions` microphone helper.
- **Move to the New Architecture** (legacy arch dropped in SDK 55): remove `"newArchEnabled": false` from `app.json` and verify native libs (`react-native-pdf`, `react-native-document-scanner-plugin`, `react-native-blob-util`, `react-native-images-to-pdf`, `react-native-image-modal`, etc.).
- Regenerate the checked-in `android/` folder, re-check the custom config plugins in `plugins/`, and update `eas.json` iOS images.
- Full QA on both platforms, especially permissions, modal text input focus (`DeferredFocusTextInput`), and audio/video recording.

References: [Expo SDK 58](https://expo.dev/changelog/sdk-58), [iOS scene life cycle guide](https://github.com/expo/fyi/blob/main/ios-scene-lifecycle.md), [EAS build images](https://docs.expo.dev/build-reference/infrastructure/).

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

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
