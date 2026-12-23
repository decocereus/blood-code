#!/bin/sh
# Builds "Blood Code.app" from a finished web build. WEB names that build (dist by default), OUT the folder for the app.
set -e
cd "$(dirname "$0")/../.."
web="${WEB:-dist}"; out="${OUT:-.out/mac}"; app="$out/Blood Code.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/web"
rsync -a --delete "$web/" "$app/Contents/Resources/web/"
cp native/mac/Info.plist "$app/Contents/"; [ -f native/mac/icon.icns ] && cp native/mac/icon.icns "$app/Contents/Resources/"
for arch in ${ARCHS:-arm64 x86_64}; do xcrun --sdk macosx swiftc -Osize -swift-version 5 $FLAGS -target $arch-apple-macosx14.0 native/mac/main.swift -o "$out/$arch"; done
cd "$out"; lipo -create $(for a in ${ARCHS:-arm64 x86_64}; do echo $a; done) -output "Blood Code.app/Contents/MacOS/Blood Code"; for a in ${ARCHS:-arm64 x86_64}; do rm "$a"; done
strip -x "Blood Code.app/Contents/MacOS/Blood Code"; codesign --force --sign "${SIGN:--}" "Blood Code.app"; du -sh "Blood Code.app"
