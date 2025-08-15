# CosmoTune Radio Player 🎵🌍

CosmoTune is a premium web-based radio player that offers an immersive experience for discovering and listening to radio stations from around the world. Featuring a stunning 3D globe visualization, real-time audio equalizer, and intelligent station recommendations.

## ✨ Enhanced Features

### 🎧 Audio Experience
- 🎛️ **Real-time Audio Equalizer** - 6-band EQ with frequency visualization
- 📊 **Live Audio Visualization** - Dynamic frequency bars and spectrum display
- 🔊 **High-Quality Streaming** - Support for multiple audio formats and bitrates
- 🎵 **Smart Recommendations** - AI-powered station suggestions based on listening history
- 📱 **Seamless Playback** - Smooth transitions between stations with error recovery

### 🌍 Enhanced Globe Visualization
- 🌐 **Interactive 3D Earth** - Click stations directly on the globe
- 📍 **Real-time Station Markers** - Live station locations with visual feedback
- ✨ **Dynamic Animations** - Beautiful arcs and atmospheric effects
- 🎯 **Smart Navigation** - Auto-zoom to regions and countries

### 🔍 Advanced Search & Discovery
- 🔎 **Smart Search** - Intelligent search with auto-suggestions
- 🏷️ **Advanced Filters** - Filter by country, genre, language, and bitrate
- ⭐ **Quality Indicators** - Station ratings, vote counts, and quality metrics
- 📊 **Trending Stations** - Popular and highly-rated stations
- 🎯 **Personalized Discovery** - Recommendations based on your preferences

### 🎨 Modern UI/UX
- 🌓 **Theme Switching** - Beautiful dark/light mode with smooth transitions
- ✨ **Glass Morphism** - Modern blur effects and translucent elements
- 🎞️ **Smooth Animations** - Fluid transitions and micro-interactions
- 📱 **Mobile-First Design** - Optimized for all screen sizes and touch devices
- 🔔 **Smart Notifications** - Non-intrusive feedback system

### ⌨️ Accessibility & Control
- ⌨️ **Keyboard Shortcuts** - Full keyboard navigation and control
- 🎮 **Media Keys Support** - Hardware media key integration
- ♿ **ARIA Compliance** - Screen reader friendly
- 🎯 **Focus Management** - Clear visual focus indicators
- 📖 **Built-in Help** - Comprehensive shortcuts guide

### 👤 User Experience
- ❤️ **Smart Favorites** - Save and organize your favorite stations
- 📚 **Listening History** - Track and revisit recently played stations
- ⚙️ **Personalized Settings** - Customizable preferences and defaults
- 🔗 **Station Sharing** - Share stations with friends and social media
- 💾 **Data Persistence** - All preferences saved locally

## 🛠️ Technologies Used

### Core Technologies
- **JavaScript (ES6+)** - Modern async/await, modules, and advanced features
- **Web Audio API** - Real-time audio processing and equalizer
- **Canvas API** - Custom audio visualizations and graphics
- **CSS Custom Properties** - Dynamic theming and responsive design
- **Local Storage API** - Persistent user data and preferences

### 3D Visualization
- **Three.js** - 3D graphics and WebGL rendering
- **Globe.GL** - Interactive Earth visualization
- **WebGL Shaders** - Custom visual effects and animations

### External APIs
- **Radio Browser API** - Comprehensive radio station database
- **Geolocation API** - Location-based station discovery
- **Share API** - Native sharing capabilities

### Styling & UI
- **Tailwind CSS** - Utility-first CSS framework
- **CSS Grid & Flexbox** - Modern responsive layouts
- **CSS Animations** - Smooth transitions and micro-interactions
- **Google Fonts** - Enhanced typography

## 🚀 Getting Started

### Quick Start
```bash
# Clone the repository
git clone https://github.com/your-username/cosmotune-radio.git

# Navigate to the project directory
cd cosmotune-radio

# Open in your browser
open index.html
```

### For Development
```bash
# Serve with a local server (recommended)
python -m http.server 8000
# or
npx serve .

# Open http://localhost:8000 in your browser
```

### Browser Compatibility
- ✅ Chrome 60+ (recommended)
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+

*Note: Web Audio API features require modern browser support*

## 📁 Project Structure

```
cosmotune-radio/
├── index.html              # Main application page
├── player.js              # Enhanced core application logic
├── player-original.js     # Original player backup
├── styles.css            # Enhanced styling with themes
├── contact.html          # Contact information page
├── contact.js           # Contact form functionality
├── README.md            # Project documentation
├── LICENSE              # MIT license
└── .gitignore          # Git ignore file
```

## ⌨️ Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Play/Pause | `Space` |
| Next Station | `→` |
| Previous Station | `←` |
| Volume Up | `↑` |
| Volume Down | `↓` |
| Mute/Unmute | `M` |
| Toggle Favorite | `F` |
| Search | `Ctrl + K` |
| Toggle Theme | `Ctrl + T` |
| Show Help | `?` |

## 🎛️ Equalizer Controls

- **6-Band EQ**: 60Hz, 170Hz, 350Hz, 1kHz, 3.5kHz, 10kHz
- **±12dB Range**: Fine-tune each frequency band
- **Real-time Visualization**: See frequency spectrum in real-time
- **Preset Save/Load**: Save your custom EQ settings
- **Visual Feedback**: Live audio bars and canvas visualization

## 🌟 What's New in v2.0

### Major Enhancements
- 🎛️ **Audio Equalizer** - Real-time 6-band EQ with visualization
- 🌓 **Theme System** - Beautiful dark/light mode switching
- 🔍 **Advanced Search** - Smart filtering and auto-suggestions
- ⌨️ **Keyboard Control** - Full accessibility support
- 📱 **Mobile Optimization** - Enhanced touch experience
- 🎨 **Modern UI** - Glass morphism and smooth animations
- 🔔 **Notification System** - Smart user feedback
- 📊 **Analytics** - Listening history and recommendations

### Performance Improvements
- ⚡ **Faster Loading** - Optimized API calls and caching
- 🔄 **Better Error Handling** - Automatic retry and fallback
- 💾 **Smart Caching** - Reduced bandwidth usage
- 🎯 **Debounced Search** - Smoother search experience

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

Need help? Have suggestions?
- 📧 Email: [contact page](contact.html)
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/cosmotune-radio/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/your-username/cosmotune-radio/discussions)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Radio Browser API](https://www.radio-browser.info/) for the comprehensive station database
- [Three.js](https://threejs.org/) for 3D visualization capabilities
- [Globe.GL](https://github.com/vasturiano/globe.gl) for the interactive globe
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first styling
- The open-source community for inspiration and contributions

---

**Made with ❤️ by Farai S**

*Experience radio like never before with CosmoTune! 🎵*
