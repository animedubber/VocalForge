@echo off
echo 🚀 Building VoiceFX Studio Desktop App...

REM Step 1: Build the web application
echo 📦 Building web application...
npm run build

REM Step 2: Build for Windows
echo 🖥️ Building Windows desktop app...
npx electron-builder --config electron/build-config.js --win

echo ✅ Desktop app build complete! Check the 'dist-electron' folder for your installer.
pause