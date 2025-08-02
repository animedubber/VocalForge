# 🎙️ VoiceFX Studio

A professional-grade real-time voice effects web application built with React and Web Audio API. Transform your voice instantly with studio-quality effects and manage custom voice models with ease.

![VoiceFX Studio Interface](https://img.shields.io/badge/Interface-Professional%20Audio%20Software-blue)
![Real-time Processing](https://img.shields.io/badge/Latency-<100ms-green)
![Voice Models](https://img.shields.io/badge/Voice%20Models-Up%20to%20500-orange)

## ✨ Features

### 🎚️ Real-Time Voice Effects
- **Pitch Shifting**: Adjust voice pitch from deep bass to high squeaky tones
- **Reverb/Echo**: Add professional room reverb and echo effects
- **Robot Voice**: Transform speech into robotic, modulated sounds
- **Speed Control**: Change playback speed while maintaining pitch
- **Audio Filtering**: Apply high-pass and low-pass filters for tone shaping
- **Voice Models**: Custom voice transformation using AI voice models

### 🎛️ Professional Audio Interface
- **Real-time Visualization**: Live waveform display and audio level meters
- **Low Latency Processing**: Sub-100ms latency for seamless real-time effects
- **Device Management**: Select from multiple microphone inputs
- **Master Volume Control**: Precise output level adjustment
- **Bypass Mode**: Instantly disable all effects for A/B comparison

### 🤖 Voice Model Management
- **Custom Voice Models**: Add up to 500 voice models via URL
- **Easy Management**: Copy/paste voice model links with custom names
- **Active Selection**: Choose which voice models to apply
- **Organized Library**: View, edit, and delete saved voice models
- **Real-time Integration**: Seamlessly switch between voice models

### 🎨 Modern User Experience
- **Professional Design**: Clean, studio-inspired interface
- **Dark/Light Modes**: Comfortable viewing in any environment
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Intuitive Controls**: Slider-based parameter adjustment
- **Visual Feedback**: Real-time meters and status indicators

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Modern web browser with Web Audio API support
- Microphone access for voice input

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/voicefx-studio.git
   cd voicefx-studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:5000
   ```

## 🎯 How to Use

### Basic Voice Effects

1. **Enable Microphone**
   - Click the microphone button to grant audio permissions
   - Select your preferred input device

2. **Choose an Effect**
   - Click any effect button (Pitch, Reverb, Robot, Speed, Filter)
   - Adjust effect parameters using the sliders

3. **Fine-tune Parameters**
   - **Intensity**: Controls the strength of the effect
   - **Rate**: Adjusts effect-specific parameters (speed, frequency, etc.)
   - **Mix**: Blends dry and wet signals (where applicable)

### Voice Model Integration

1. **Add Voice Models**
   - Select the "Voice Model" effect
   - Click "Add Voice" in the voice model panel
   - Paste your voice model URL and give it a name

2. **Manage Your Collection**
   - View all saved voice models in the scrollable list
   - Select active models for processing
   - Delete unwanted models as needed

3. **Apply Voice Transformations**
   - Choose from your saved voice models
   - Adjust intensity and parameters for custom results

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript for robust component architecture
- **Vite** for lightning-fast development and building
- **Tailwind CSS** for responsive, utility-first styling
- **Radix UI** components for accessible, professional UI elements
- **TanStack Query** for efficient server state management

### Audio Processing
- **Web Audio API** for real-time, low-latency audio manipulation
- **Canvas API** for live audio visualization
- **MediaDevices API** for microphone access and device management

### Backend
- **Node.js** with Express.js for API server
- **PostgreSQL** with Drizzle ORM for voice model storage
- **In-memory storage** for development with database fallback

## 📊 Audio Specifications

- **Sample Rate**: 48kHz for professional audio quality
- **Latency**: <100ms end-to-end processing
- **Bit Depth**: 32-bit floating point internal processing
- **Effects Chain**: Modular, real-time audio node graph
- **Voice Models**: Support for up to 500 custom models

## 🎚️ Effect Details

### Pitch Shifting
Transform vocal pitch while maintaining natural speech characteristics. Perfect for character voices, gender transformation, or creative vocal effects.

### Reverb/Echo
Add spatial depth with configurable room reverb. Simulates various acoustic environments from intimate rooms to large concert halls.

### Robot Voice
Create mechanical, synthesized speech effects using ring modulation and filtering. Ideal for sci-fi characters or futuristic voice processing.

### Speed Control
Adjust playback speed for slow-motion or fast-forward effects while maintaining pitch integrity through advanced time-stretching algorithms.

### Audio Filtering
Shape your voice's frequency response with high-pass and low-pass filters. Remove unwanted frequencies or create telephone-style effects.

## 🔧 Advanced Configuration

### Custom Voice Models
Voice models can be loaded from any publicly accessible URL. The system supports various audio model formats and provides real-time processing integration.

### Audio Quality Settings
Adjust sample rates and buffer sizes for optimal performance based on your hardware capabilities and latency requirements.

### Device Management
Support for multiple input devices with automatic fallback and device change detection for professional studio setups.

## 🤝 Contributing

We welcome contributions! Please read our contributing guidelines and submit pull requests for any improvements.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes with proper testing
4. Submit a pull request with detailed description

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Web Audio API documentation and community
- React and TypeScript communities
- Professional audio software inspiration
- Open source audio processing libraries

---

**Built with ❤️ for creators, streamers, podcasters, and audio enthusiasts**

Transform your voice. Unleash your creativity. Experience professional-grade audio effects in your browser.