# ScribeUp React-Native SDK

Easily integrate the [ScribeUp](https://scribeup.io) subscription-manager experience in any React-Native application.
The package is a thin wrapper around the native [iOS](https://github.com/ScribeUp/scribeup-sdk-ios) and [Android](https://github.com/ScribeUp/scribeup-sdk-android) SDKs, providing a single cross-platform API.

---

## Table of Contents

1. [Installation](#installation)
   1. [Bare React-Native](#bare-react-native)
   2. [Expo Projects](#expo-projects)
   3. [Android: OAuth Deep Link](#android-oauth-deep-link)
2. [Quick Start](#quick-start)
3. [Components](#components)
   1. [ScribeUp (Full Screen)](#scribeup-full-screen)
   2. [ScribeUpWidget (Embeddable)](#scribeupwidget-embeddable)
4. [API Reference](#api-reference)
5. [Migration Note (0.7.x → 0.8.0)](#migration-note-07x--080)
6. [Migration Note (0.3.x → 0.6.0)](#migration-note-03x--060)
7. [Example Projects](#example-projects)
8. [Troubleshooting](#troubleshooting)
9. [Release Notes](#release-notes)
10. [Author](#author)
11. [License](#license)

---

## Installation

### Bare React-Native

```bash
npm install @scribeup/react-native-scribeup
```

The library supports autolinking on both platforms – no additional manual steps are required.

### Expo Projects

The SDK works in **development builds** (aka *Expo Dev Client*) and production builds generated with `eas build`.

```bash
expo install @scribeup/react-native-scribeup
```

After installing, create a development build (`eas build --profile development`) or a production build. The SDK cannot run in the standard Expo Go client because it contains custom native code.

### Android: OAuth Deep Link

Required since 0.8.0. Some flows open a Chrome Custom Tab for third-party login. When login finishes, the browser returns to your app through `scribeup://{applicationId}/closeSafari`, and the SDK closes the tab and resumes the flow. Your app has to receive that deep link, so add this intent filter to `MainActivity` in `android/app/src/main/AndroidManifest.xml`:

```xml
<activity
  android:name=".MainActivity"
  android:launchMode="singleTask"
  android:exported="true">
  <!-- ...your existing intent filters... -->
  <intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data android:scheme="scribeup"
          android:host="${applicationId}"
          android:path="/closeSafari" />
  </intent-filter>
</activity>
```

No code changes are needed: the library forwards the deep link to the native SDK. Keep `android:launchMode="singleTask"` on `MainActivity` (the React Native template already sets it). Without the intent filter, the Custom Tab stays open after login.

**Expo:** add the filter to `app.json`, using your Android `package` as the host, then run `npx expo prebuild` or rebuild with EAS:

```json
{
  "expo": {
    "android": {
      "package": "com.yourcompany.yourapp",
      "intentFilters": [
        {
          "action": "VIEW",
          "data": [{ "scheme": "scribeup", "host": "com.yourcompany.yourapp", "path": "/closeSafari" }],
          "category": ["BROWSABLE", "DEFAULT"]
        }
      ]
    }
  }
}
```

---

## Quick Start

```tsx
// App.tsx
import React, { useState } from "react";
import { Button, SafeAreaView } from "react-native";
import ScribeUp from "@scribeup/react-native-scribeup";

export default function App() {
  const [visible, setVisible] = useState(false);

  const authenticatedUrl = "https://example.com/subscriptions?token=YOUR_JWT"; // Obtain from your backend (see docs)

  const handleExit = (error: { code?: number; message?: string } | null, data: Record<string, any> | null) => {
    console.log("ScribeUp exited", { error, data });
    setVisible(false);
  };

  const handleEvent = (data: Record<string, any>) => {
    console.log("ScribeUp event", data);
  };

  return (
    <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Manage my subscriptions" onPress={() => setVisible(true)} />

      {/* Mounting the component presents the native view controller / activity */}
      {visible && (
        <ScribeUp
          url={authenticatedUrl}
          productName="Subscription Manager" // optional text in the nav-bar
          onExit={handleExit} // called on success or error
          onEvent={handleEvent}
        />
      )}
    </SafeAreaView>
  );
}
```

### Obtaining the `url` parameter

`url` must be a **fully authenticated URL** for managing the current user's subscriptions. Follow the steps in the [ScribeUp documentation](https://docs.scribeup.io) to create this URL on your backend.

---

## Components

The SDK provides two components for different integration scenarios:

### ScribeUp (Full Screen)

The main component that presents a full-screen modal subscription manager.

### ScribeUpWidget (Embeddable)

A lightweight widget view that can be embedded anywhere in your app and sized however you want.

```tsx
import { ScribeUpWidget, ScribeupWidgetViewRef } from "@scribeup/react-native-scribeup";

export default function MyComponent() {
  const widgetRef = useRef<ScribeupWidgetViewRef>(null);

  const handleReload = () => {
    widgetRef.current?.reload();
  };


  return (
    <ScribeUpWidget
      ref={widgetRef}
      url="https://your-subscription-url.com"
      style={{ width: '100%', height: 400 }}
    />
  );
}
```

**Key differences from the full-screen component:**
- Takes only one required parameter: `url`
- Has no header or navigation controls
- Can be sized and positioned flexibly
- Focused purely on displaying web content
- Provides imperative methods via ref (`reload()`, `loadURL()`)

---

## API Reference

### ScribeUp (Full Screen)

```tsx
<ScribeUp
  url: string;                              // required – authenticated manage-subscriptions URL
  productName?: string;                     // optional – title in navigation bar
  enableBackButton?: boolean;               // optional (default: true) – controls Android back button/gesture behavior
  onExit?: (error: ExitError|null, data: object|null) => void;
  onEvent?: (data: object) => void;
>
```

**`onExit`**
Called when the user exits the flow.
Receives two arguments:
- `error`: `{ code: number; message?: string }` or `null` on success
- `data`: structured object with optional payload

**`onEvent`**
Emitted zero or more times during the session to notify about intermediate states or actions (e.g., UI transitions, user actions).

**`enableBackButton`**
Controls whether the Android back button and back gestures can close the SDK. When set to `true` (default), users can use the back button or back gesture to exit the subscription manager. When set to `false`, the back button and gestures are disabled, requiring users to use the in-sdk Exit button to exit. This property only affects Android devices.


### ScribeUpWidget (Embeddable)

```
<ScribeUpWidget
  url: string;              // required – authenticated manage-subscriptions URL
  style?: ViewStyle;        // optional – styling for the widget container
  ref?: ScribeupWidgetViewRef; // optional – ref for imperative methods
/>
```

**Ref methods:**
- `reload()` – reloads the current page
- `loadURL(url: string)` – loads a new URL

---

## Migration Note (0.7.x → 0.8.0)

- **Android:** add the OAuth deep link intent filter to `MainActivity`. See [Android: OAuth Deep Link](#android-oauth-deep-link).
- **Android:** `minSdkVersion` is now 23.
- The native iOS and Android SDKs no longer include Datadog. No action is needed.

See [RELEASES.md](./RELEASES.md) for the full list of changes.

---

## Migration Note (0.3.x → 0.6.0)

- `onExit` now receives **two parameters**: `(error, data)` instead of a single `data` object.
- New `onEvent(data)` listener added for real-time progress updates.

---

## Example Projects

This repository contains two fully-working example apps:

* **`example/`** – a bare React-Native app.
* **`example_expo/`** – an Expo app whose native projects are generated with `expo prebuild`.

Both examples use React Native 0.88 (the Expo example is on Expo SDK 58), which requires **Node 22.13 or later**.

Each example depends on the published `@scribeup/react-native-scribeup` package, so you can run one on its own: `npm install` in its folder, then build it like any React Native or Expo app.

To run an example against the SDK code in this repository instead, use the convenience scripts below from the repository **root**:

```bash
# ---------------------------
# Bare React-Native example
# ---------------------------

# iOS (default)
npm run dev

# Android
npm run dev -- --android

# ---------------------------
# Expo example
# ---------------------------

# iOS (default)
npm run expo

# Android
npm run expo -- --android
```

The first execution may take a while – the scripts:
1. Build a local tarball of the SDK.
2. Install it in the corresponding example app, in place of the published package (the example's `package.json` is not changed).
3. Install all native dependencies (including CocoaPods on iOS).
4. Start the Metro bundler and launch the app on the chosen simulator / emulator.

---

## Troubleshooting

1. **iOS: `The package '@scribeup/react-native-scribeup' doesn't seem to be linked`.**
   Make sure you ran `pod install` after installing the package and rebuilt the app.
2. **Expo Go crashes when opening the manager.**
   Expo Go does not include native code. Use a dev-client or production build.
3. **Android: the browser tab stays open after logging in to a merchant.**
   Add the intent filter from [Android: OAuth Deep Link](#android-oauth-deep-link) and check that its `host` matches your app's `applicationId`.
4. Still stuck? Reach us at **dev@scribeup.io** or open an issue.

---

## Release Notes

See [RELEASES.md](./RELEASES.md).

---

## Author

[ScribeUp](https://scribeup.io)

---

## License

ScribeUpSDK is released under the MIT license. See the [LICENSE](./LICENSE) file for details.
