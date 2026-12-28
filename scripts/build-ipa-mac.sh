#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Step 1: Prepare web assets into www/"
node scripts/prepare-web.mjs

if [ ! -d "ios" ]; then
  echo "==> Step 2: Generate Capacitor iOS project"
  npx cap add ios
else
  echo "==> Step 2: Existing ios/ directory found, reusing"
fi

echo "==> Step 3: Configure AppIcon and Info.plist"
node scripts/configure-ios.mjs

echo "==> Step 4: Sync Capacitor iOS project"
npx cap sync ios

if [ -f "ios/App/Podfile" ] && [ ! -d "ios/App/App.xcworkspace" ]; then
  echo "==> Step 5: Install CocoaPods dependencies"
  (cd ios/App && pod install)
fi

if [ -d "ios/App/App.xcworkspace" ]; then
  BUILD_TARGET=(-workspace "ios/App/App.xcworkspace")
else
  BUILD_TARGET=(-project "ios/App/App.xcodeproj")
fi

echo "==> Step 6: Build unsigned Release iOS app"
rm -rf build dist
mkdir -p build/ipa/Payload dist

xcodebuild \
  "${BUILD_TARGET[@]}" \
  -scheme App \
  -configuration Release \
  -sdk iphoneos \
  -destination "generic/platform=iOS" \
  -derivedDataPath build/DerivedData \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  DEVELOPMENT_TEAM="" \
  PROVISIONING_PROFILE_SPECIFIER="" \
  build

APP_PATH="build/DerivedData/Build/Products/Release-iphoneos/App.app"
if [ ! -d "$APP_PATH" ]; then
  echo "ERROR: Built app bundle not found at $APP_PATH" >&2
  exit 1
fi

echo "==> Step 7: Package unsigned .ipa"
cp -R "$APP_PATH" build/ipa/Payload/App.app
IPA_PATH="$ROOT_DIR/dist/Sociology1Day-unsigned.ipa"
(cd build/ipa && zip -qr "$IPA_PATH" Payload)

echo "==> Step 8: Verify .ipa contents"
ZIP_LIST="$(unzip -Z1 "$IPA_PATH")"
for required in \
  "Payload/App.app/Info.plist" \
  "Payload/App.app/public/index.html" \
  "Payload/App.app/public/slides/slide_64.jpg"; do
  if ! grep -Fxq "$required" <<< "$ZIP_LIST"; then
    echo "ERROR: Missing expected entry in IPA: $required" >&2
    exit 1
  fi
done

ls -lh "$IPA_PATH"
echo "Done: $IPA_PATH"
