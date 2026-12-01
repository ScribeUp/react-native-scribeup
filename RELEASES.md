# ScribeUp React Native SDK: Release Notes

All notable changes to the ScribeUp React Native SDK are documented here, organized by version.

---

## [0.9.0](https://www.npmjs.com/package/@scribeup/react-native-scribeup/v/0.9.0)

### Changed
- Updated the native Android SDK ([`io.scribeup:scribeupsdk`](https://github.com/ScribeUp/scribeup-sdk-android)) from 0.14.3 to 0.15.0.

### Fixed
- Android: in release builds minified with R8, opening `<ScribeUp>` crashed with "Invalid TypeToken; must specify type parameters". This affects Expo apps with `android.enableMinifyInReleaseBuilds=true` and bare apps with `enableProguardInReleaseBuilds = true`. The native SDK now includes the required R8 rules.

---

## [0.8.0](https://www.npmjs.com/package/@scribeup/react-native-scribeup/v/0.8.0)

### Removed
- Removed the Datadog SDK dependency. The native iOS and Android SDKs no longer bundle Datadog or its transitive dependencies.

### Changed
- Updated the native iOS SDK ([`ScribeUpSDK`](https://github.com/ScribeUp/scribeup-sdk-ios)) from 0.9.10 to 0.10.2.
- Updated the native Android SDK ([`io.scribeup:scribeupsdk`](https://github.com/ScribeUp/scribeup-sdk-android)) from 0.10.8 to 0.14.3.
- Android: the native SDK no longer ships exported components, which removes the vulnerability scanner findings they caused in host apps.

### Fixed
- iOS: `<ScribeUp>` failed to open with error 1005 ("Cannot find root view controller") in apps that use the scene-based lifecycle, including apps created from the React Native 0.88+ template or Expo SDK 58+. The SDK is now presented from the active window scene's top-most view controller.
- Android: release builds made with Android Gradle Plugin 9 and R8 (including new React Native 0.88 and Expo SDK 58 apps) no longer crash at startup with "Failed to create an instance of class androidx.work.impl.WorkDatabase". The native SDK now ships the R8 rule that keeps WorkManager's database constructor.
- TypeScript: the types the README uses (`ScribeupWidgetViewRef`, `ExitError`, `JsonObject`) are now exported from the package. `ScribeupWidgetViewProps`, `ScribeUpProps` and `JsonValue` are exported too.
- TypeScript: apps on React Native 0.88+ no longer get type errors from `ScribeUpWidget` when they type-check. No runtime change.

### Breaking (Android)
- Apps must add the `scribeup://{applicationId}/closeSafari` intent filter to `MainActivity`. See the README section [Android: OAuth Deep Link](./README.md#android-oauth-deep-link). The native SDK no longer registers its own activity for this OAuth callback, so without the filter the Chrome Custom Tab stays open after third-party login. No code changes are needed: the library forwards the deep link to the native SDK.
- `minSdkVersion` is now 23.
