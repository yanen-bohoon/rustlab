#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
BT="${BUILD_TOOLS:-$PWD/toolchain/build/android-15}"
PLATFORM="${ANDROID_JAR:-$PWD/toolchain/platform/android-35/android.jar}"
ECJ="${ECJ_JAR:-$PWD/toolchain/ecj.jar}"
mkdir -p build/classes build/dex dist
rm -f build/resources.zip build/unsigned.apk build/aligned.apk build/dex/classes.dex
"$BT/aapt2" compile --dir app/res -o build/resources.zip
"$BT/aapt2" link -I "$PLATFORM" --manifest app/AndroidManifest.xml -A app/assets build/resources.zip -o build/unsigned.apk
java -jar "$ECJ" -proc:none -source 1.8 -target 1.8 -classpath "$PLATFORM" -d build/classes app/src/cn/rustlab/embedded/slow/MainActivity.java
"$BT/d8" --min-api 26 --lib "$PLATFORM" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q -X ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
if [ -n "${RUSTLAB_KEYSTORE:-}" ]; then
  KEY="$RUSTLAB_KEYSTORE"
  PASS="${RUSTLAB_KEYSTORE_PASS:?Set RUSTLAB_KEYSTORE_PASS for your own signing key}"
  ALIAS="${RUSTLAB_KEY_ALIAS:-rustlab}"
  [ -f "$KEY" ] || { echo "Signing key does not exist: $KEY" >&2; exit 1; }
else
  KEY="$PWD/.signing/rustlab-debug.jks"
  PASS=android
  ALIAS=androiddebugkey
  mkdir -p "$(dirname "$KEY")"
  if [ ! -f "$KEY" ]; then
    keytool -genkeypair -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=RustLab Local Debug" -keystore "$KEY" -storepass "$PASS" -keypass "$PASS"
  fi
fi
"$BT/apksigner" sign --ks "$KEY" --ks-key-alias "$ALIAS" --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --out dist/RustLab-slow-v2.1.apk build/aligned.apk
"$BT/apksigner" verify --verbose --print-certs dist/RustLab-slow-v2.1.apk
"$BT/aapt2" dump badging dist/RustLab-slow-v2.1.apk | sed -n '1,20p'
