#!/usr/bin/env bash
# Copy SwiftPM resources into the app and compile its String Catalog for
# runtime localization. Usage: embed-localizations.sh <app> [build-dir]
set -euo pipefail

APP_DIR="${1:?usage: embed-localizations.sh <path/to/SimpleSpread.app> [build-dir]}"
BUILD_DIR="${2:-.build/release}"
APP_NAME="SimpleSpread"
RESOURCE_BUNDLE_NAME="${APP_NAME}_SpreadsheetUI.bundle"
SOURCE_BUNDLE="${BUILD_DIR}/${RESOURCE_BUNDLE_NAME}"
APP_RESOURCES="${APP_DIR}/Contents/Resources"
APP_RESOURCE_BUNDLE="${APP_RESOURCES}/${RESOURCE_BUNDLE_NAME}"
CATALOG="Sources/SpreadsheetUI/Resources/Localizable.xcstrings"

if [[ ! -d "$SOURCE_BUNDLE" ]]; then
    echo "error: SwiftPM resource bundle not found at $SOURCE_BUNDLE" >&2
    exit 1
fi

if [[ ! -f "$CATALOG" ]]; then
    echo "error: String Catalog not found at $CATALOG" >&2
    exit 1
fi

XCRSTRINGSTOOL="$(xcrun --find xcstringstool 2>/dev/null || true)"
if [[ -z "$XCRSTRINGSTOOL" && -x /Applications/Xcode.app/Contents/Developer/usr/bin/xcstringstool ]]; then
    XCRSTRINGSTOOL=/Applications/Xcode.app/Contents/Developer/usr/bin/xcstringstool
fi
if [[ -z "$XCRSTRINGSTOOL" ]]; then
    echo "error: xcstringstool not found; install full Xcode or set DEVELOPER_DIR" >&2
    exit 1
fi

LOCALIZATION_DIR="$(mktemp -d)"
trap 'rm -rf "$LOCALIZATION_DIR"' EXIT

"$XCRSTRINGSTOOL" compile "$CATALOG" \
    --output-directory "$LOCALIZATION_DIR" \
    --serialization-format binary

if [[ ! -d "${LOCALIZATION_DIR}/zh-Hans.lproj" ]]; then
    echo "error: zh-Hans was not produced by xcstringstool" >&2
    exit 1
fi

rm -rf "$APP_RESOURCE_BUNDLE"
cp -R "$SOURCE_BUNDLE" "$APP_RESOURCE_BUNDLE"
rm -f "${APP_RESOURCE_BUNDLE}/Localizable.xcstrings"

# The package bundle carries strings used through AppResources.bundle. The
# main app also needs the compiled table for SwiftUI's Text("literal") lookups.
cp -R "${LOCALIZATION_DIR}/zh-Hans.lproj" "${APP_RESOURCE_BUNDLE}/zh-Hans.lproj"
mkdir -p "$APP_RESOURCES"
cp -R "${LOCALIZATION_DIR}/zh-Hans.lproj" "${APP_RESOURCES}/zh-Hans.lproj"
