# 🖥️ VoiceFX Studio Desktop App Guide

This guide will help you convert your VoiceFX Studio web application into a downloadable desktop app for Windows, macOS, and Linux.

## 📋 Prerequisites

1. **Node.js** (already installed in your Replit environment)
2. **Electron dependencies** (already installed via npm)

## 🚀 Quick Start - Building Desktop App

### Method 1: Using Build Scripts (Recommended)

**For Windows:**
```bash
chmod +x build-desktop.bat
./build-desktop.bat
```

**For Linux/macOS:**
```bash
chmod +x build-desktop.sh
./build-desktop.sh
```

### Method 2: Manual Commands

1. **Build the web app first:**
   ```bash
   npm run build
   ```

2. **Build desktop app for specific platforms:**

   **Windows (.exe installer):**
   ```bash
   npx electron-builder --config electron/build-config.js --win
   ```

   **macOS (.dmg installer):**
   ```bash
   npx electron-builder --config electron/build-config.js --mac
   ```

   **Linux (.AppImage):**
   ```bash
   npx electron-builder --config electron/build-config.js --linux
   ```

## 📁 Output Files

After building, you'll find your desktop installers in the `dist-electron/` folder:

- **Windows**: `VoiceFX Studio Setup 1.0.0.exe`
- **macOS**: `VoiceFX Studio-1.0.0.dmg`
- **Linux**: `VoiceFX Studio-1.0.0.AppImage`

## 🧪 Testing During Development

To test the desktop app during development:

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **In a new terminal, run Electron:**
   ```bash
   npx electron electron/main.js
   ```

Or use the combined command:
```bash
npx concurrently "npm run dev" "wait-on http://localhost:5000 && electron electron/main.js"
```

## 🎯 Distribution Options

### Option 1: Local Installation
1. Build the desktop app using the methods above
2. Share the installer files (.exe, .dmg, .AppImage) with users
3. Users run the installer to install VoiceFX Studio on their computers

### Option 2: Web Deployment (Already Available)
Your app is already deployed on Replit and accessible via web browser at your Replit URL.

### Option 3: Portable Version
The built applications are already portable - users can run them without installation by:
- **Windows**: Running the .exe file
- **macOS**: Opening the .dmg and dragging to Applications
- **Linux**: Making the .AppImage executable and running it

## 🔧 Customization

### App Icons
To customize the app icon:
1. Create `electron/assets/` folder
2. Add your icons:
   - `icon.ico` (Windows)
   - `icon.icns` (macOS)
   - `icon.png` (Linux)

### App Information
Edit `electron/build-config.js` to customize:
- App name and description
- Company information
- File associations
- Auto-updater settings

### Security Settings
The electron app includes security best practices:
- Context isolation enabled
- Node integration disabled
- Remote module disabled
- Secure content loading

## 🌐 Alternative: Progressive Web App (PWA)

You can also make VoiceFX Studio installable as a PWA:

1. **Add a web app manifest** (`public/manifest.json`):
```json
{
  "name": "VoiceFX Studio",
  "short_name": "VoiceFX",
  "description": "Professional voice effects in real-time",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#2C3E50",
  "theme_color": "#3498DB",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

2. **Add service worker** for offline functionality
3. **Users can install** directly from their browser

## 🏆 Recommended Approach

For maximum reach and ease of distribution:

1. **Deploy on Replit** (web version) - ✅ Already done
2. **Build Electron app** for desktop users who want offline access
3. **Create PWA version** for mobile and easy installation

## 🆘 Troubleshooting

**Build fails on Windows:**
- Install Visual Studio Build Tools
- Run: `npm install --global windows-build-tools`

**App won't start:**
- Check that all dependencies are built properly
- Verify the `dist/` folder contains your built web app
- Check console for error messages

**Large file sizes:**
- Electron apps are typically 100-200MB due to bundled Chromium
- This is normal for Electron applications
- Consider using electron-builder's compression options

## 📋 File Checklist

Make sure these files exist in your project:
- ✅ `electron/main.js` - Main Electron process
- ✅ `electron/preload.js` - Security preload script
- ✅ `electron/build-config.js` - Build configuration
- ✅ `build-desktop.sh` - Linux/macOS build script
- ✅ `build-desktop.bat` - Windows build script

Now you're ready to create desktop versions of VoiceFX Studio!