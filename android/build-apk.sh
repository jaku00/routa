#!/bin/bash
# Builds dist/Routa.apk without Gradle.
#   sudo apt install aapt apksigner dalvik-exchange zipalign android-sdk-platform-23 default-jdk
# Signing: set ROUTA_KEYSTORE and ROUTA_STOREPASS. Without them a throwaway debug key is used,
# and such an APK cannot update an installed release build.
set -e; cd "$(dirname "$0")"; python3 ../build.py
J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out; mkdir -p out/c out/assets; cp ../dist/index.html out/assets/
javac -source 8 -target 8 -nowarn -bootclasspath $J -d out/c $(find src -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/c || dalvik-exchange --dex --output=out/classes.dex out/c
aapt package -f -M AndroidManifest.xml -S res -A out/assets -I $J -0 arsc -F out/u.apk
(cd out && aapt add u.apk classes.dex)
if [ -z "$ROUTA_KEYSTORE" ]; then
  ROUTA_KEYSTORE=out/debug.jks; export ROUTA_STOREPASS=android
  keytool -genkeypair -keystore $ROUTA_KEYSTORE -storepass android -keypass android -alias routa -keyalg RSA -keysize 2048 -validity 10000 -dname CN=RoutaDebug
fi
zipalign -p -f 4 out/u.apk ../dist/Routa.apk
apksigner sign --ks "$ROUTA_KEYSTORE" --ks-pass env:ROUTA_STOREPASS --min-sdk-version 26 ../dist/Routa.apk
apksigner verify -v --print-certs --min-sdk-version 26 ../dist/Routa.apk | head -8
