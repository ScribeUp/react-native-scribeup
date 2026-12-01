set -e

# Default to iOS if no platform specified
PLATFORM="ios"

# Parse command line arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --ios)
      PLATFORM="ios"
      shift
      ;;
    --android)
      PLATFORM="android"
      shift
      ;;
    *)
      echo "Unknown option: $1"
      echo "Usage: npm run dev [--ios|--android]"
      exit 1
      ;;
  esac
done

PACKAGE_VERSION=$(node -p -e "require('./package.json').version")
echo "Package version: $PACKAGE_VERSION"

# Remove the tarball if it exists
TARBALL="scribeup-react-native-scribeup-${PACKAGE_VERSION}.tgz"
if [ -f "$TARBALL" ]; then
  echo "Removing existing tarball: $TARBALL"
  rm "$TARBALL"
fi

npm pack

cd example
rm package-lock.json || true
rm -rf node_modules
npm i

# The example depends on the published package. Install the tarball built above
# over it, without changing package.json, so the app runs this checkout's SDK code.
echo "Installing local SDK tarball: $TARBALL"
npm i --no-save "../$TARBALL"

if [ "$PLATFORM" = "ios" ]; then
  echo "Starting iOS development server..."
  ./node_modules/.bin/concurrently "npx react-native start --reset-cache" "cd ios && (test -f Podfile.lock && pod update ScribeUpSDK || true) && pod install && cd ../ && npm run ios"
elif [ "$PLATFORM" = "android" ]; then
  echo "Starting Android development server..."
  ./node_modules/.bin/concurrently "npx react-native start --reset-cache" "npm run android"
fi