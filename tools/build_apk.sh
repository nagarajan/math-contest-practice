#!/bin/sh
# Build the Android app and put it in app/public so the site serves it at /math/math-practice.apk
set -e
cd "$(dirname "$0")/../android"
[ -n "$JAVA_HOME" ] || export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
./gradlew -q assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../app/public/math-practice.apk
echo "Wrote app/public/math-practice.apk"
