#!/bin/bash

echo "🚀 Building VoiceFX Studio Desktop App..."

# Step 1: Build the web application
echo "📦 Building web application..."
npm run build

# Step 2: Build for Windows
echo "🖥️ Building Windows desktop app..."
npx electron-builder --config electron/build-config.js --win

# Step 3: Build for macOS (if on macOS)
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 Building macOS desktop app..."
    npx electron-builder --config electron/build-config.js --mac
fi

# Step 4: Build for Linux
echo "🐧 Building Linux desktop app..."
npx electron-builder --config electron/build-config.js --linux

echo "✅ Desktop app build complete! Check the 'dist-electron' folder for your installers."