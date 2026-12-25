#!/usr/bin/env bash
# Downloads the official Android platform/build tools into this project, not globally.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p toolchain/build toolchain/platform
[ -f toolchain/build-tools.zip ] || curl -fL --retry 2 https://dl.google.com/android/repository/build-tools_r35_linux.zip -o toolchain/build-tools.zip
[ -f toolchain/platform.zip ] || curl -fL --retry 2 https://dl.google.com/android/repository/platform-35_r02.zip -o toolchain/platform.zip
[ -f toolchain/ecj.jar ] || curl -fL --retry 2 https://repo.maven.apache.org/maven2/org/eclipse/jdt/ecj/3.38.0/ecj-3.38.0.jar -o toolchain/ecj.jar
unzip -tq toolchain/build-tools.zip
unzip -tq toolchain/platform.zip
unzip -oq toolchain/build-tools.zip -d toolchain/build
unzip -oq toolchain/platform.zip -d toolchain/platform
printf '%s\n' "Ready. Run ./build.sh (Java, keytool, zip, unzip required)."
