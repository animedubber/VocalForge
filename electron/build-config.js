const builder = require('electron-builder');
const path = require('path');

const config = {
  appId: 'com.voicefx.studio',
  productName: 'VoiceFX Studio',
  directories: {
    output: 'dist-electron',
    buildResources: 'electron/assets'
  },
  files: [
    'electron/main.js',
    'electron/preload.js',
    'dist/**/*',
    'package.json'
  ],
  extraMetadata: {
    main: 'electron/main.js'
  },
  win: {
    target: [
      {
        target: 'nsis',
        arch: ['x64']
      }
    ],
    icon: 'electron/assets/icon.ico'
  },
  mac: {
    target: [
      {
        target: 'dmg',
        arch: ['x64', 'arm64']
      }
    ],
    icon: 'electron/assets/icon.icns'
  },
  linux: {
    target: [
      {
        target: 'AppImage',
        arch: ['x64']
      }
    ],
    icon: 'electron/assets/icon.png'
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true
  }
};

module.exports = config;