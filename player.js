// CosmoTune Radio Player - Enhanced Version
// Main JavaScript file for all app logic, UI updates, and event handling
// Author: Farai S
// Last updated: 2025-08-15
//
// This file handles:
// - Globe visualization with improved interactivity
// - Enhanced fetching and rendering of radio stations
// - Advanced audio playback controls with equalizer
// - User authentication and profile management
// - Favorites and history with better UX
// - Settings and preferences with theme switching
// - Accessibility and keyboard navigation
// - Real-time audio visualization
// - Advanced search and filtering
// - Notification system

// --- Enhanced Audio Player State ---
const audio = new Audio();
let isPlaying = false;
let currentStationIndex = 0;
let stations = [];
let filteredStations = [];
let favorites = JSON.parse(localStorage.getItem("radioFavorites")) || [];
let listeningHistory = JSON.parse(localStorage.getItem("listeningHistory")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let users = JSON.parse(localStorage.getItem("users")) || [];
let currentTheme = localStorage.getItem("theme") || "dark";
let userPreferences = JSON.parse(localStorage.getItem("userPreferences")) || {
  autoplay: true,
  defaultVolume: 70,
  showEqualizer: true,
  enableNotifications: true
};

// Performance monitoring
let performanceMetrics = {
  stationsLoaded: 0,
  apiResponseTime: 0,
  lastUpdated: null
};

// --- Audio Context for Equalizer ---
let audioContext;
let audioSource;
let analyser;
let equalizerFilters = [];
let dataArray;
let isEqualizerEnabled = false;

// --- Enhanced Theme Management ---
function initializeTheme() {
  document.documentElement.setAttribute('data-theme', currentTheme);
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
}

function toggleTheme() {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  localStorage.setItem('theme', currentTheme);
  showNotification(`Switched to ${currentTheme} theme`, 'success');
}

// --- Enhanced Notification System ---
function showNotification(message, type = 'info', duration = 4000) {
  if (!userPreferences.enableNotifications) return;
  
  const container = document.getElementById('notificationContainer');
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  notification.innerHTML = `
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <i class="fas ${getNotificationIcon(type)} mr-3"></i>
        <span>${message}</span>
      </div>
      <button class="ml-4 text-gray-400 hover:text-white" onclick="this.parentElement.parentElement.remove()">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;
  
  container.appendChild(notification);
  
  // Trigger show animation
  setTimeout(() => notification.classList.add('show'), 100);
  
  // Auto remove
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 400);
  }, duration);
}

function getNotificationIcon(type) {
  switch (type) {
    case 'success': return 'fa-check-circle';
    case 'error': return 'fa-exclamation-circle';
    case 'warning': return 'fa-exclamation-triangle';
    default: return 'fa-info-circle';
  }
}

// --- Enhanced Audio Equalizer ---
function initializeAudioContext() {
  if (!audioContext && (window.AudioContext || window.webkitAudioContext)) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      setupEqualizer();
    } catch (error) {
      console.warn('Audio Context not supported:', error);
      showNotification('Equalizer not supported in this browser', 'warning');
    }
  }
}

function setupEqualizer() {
  if (!audioContext || audioSource) return;
  
  try {
    // Create audio source from the audio element
    audioSource = audioContext.createMediaElementSource(audio);
    
    // Create analyser for visualization
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);
    
    // Create equalizer filters
    const frequencies = [60, 170, 350, 1000, 3500, 10000];
    equalizerFilters = frequencies.map((freq, index) => {
      const filter = audioContext.createBiquadFilter();
      filter.type = index === 0 ? 'lowshelf' : index === frequencies.length - 1 ? 'highshelf' : 'peaking';
      filter.frequency.setValueAtTime(freq, audioContext.currentTime);
      filter.Q.setValueAtTime(1, audioContext.currentTime);
      filter.gain.setValueAtTime(0, audioContext.currentTime);
      return filter;
    });
    
    // Connect the audio graph
    audioSource.connect(equalizerFilters[0]);
    for (let i = 0; i < equalizerFilters.length - 1; i++) {
      equalizerFilters[i].connect(equalizerFilters[i + 1]);
    }
    equalizerFilters[equalizerFilters.length - 1].connect(analyser);
    analyser.connect(audioContext.destination);
    
    isEqualizerEnabled = true;
    setupEqualizerUI();
    startVisualization();
    
  } catch (error) {
    console.warn('Failed to setup equalizer:', error);
    showNotification('Failed to initialize equalizer', 'error');
  }
}

function setupEqualizerUI() {
  const equalizerSliders = document.querySelectorAll('#equalizerModal input[type="range"]');
  equalizerSliders.forEach((slider, index) => {
    slider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value);
      if (equalizerFilters[index]) {
        equalizerFilters[index].gain.setValueAtTime(value, audioContext.currentTime);
      }
      // Update display
      const valueDisplay = slider.parentElement.querySelector('.eq-value');
      valueDisplay.textContent = `${value >= 0 ? '+' : ''}${value.toFixed(1)} dB`;
    });
  });
  
  // Reset equalizer
  document.getElementById('resetEqualizer')?.addEventListener('click', () => {
    equalizerSliders.forEach((slider, index) => {
      slider.value = 0;
      if (equalizerFilters[index]) {
        equalizerFilters[index].gain.setValueAtTime(0, audioContext.currentTime);
      }
      const valueDisplay = slider.parentElement.querySelector('.eq-value');
      valueDisplay.textContent = '+0.0 dB';
    });
    showNotification('Equalizer reset to default', 'success');
  });
  
  // Save equalizer settings
  document.getElementById('saveEqualizer')?.addEventListener('click', () => {
    const settings = {};
    equalizerSliders.forEach((slider, index) => {
      settings[`eq${index}`] = parseFloat(slider.value);
    });
    localStorage.setItem('equalizerSettings', JSON.stringify(settings));
    showNotification('Equalizer settings saved', 'success');
  });
  
  // Load saved settings
  loadEqualizerSettings();
}

function loadEqualizerSettings() {
  try {
    const savedSettings = JSON.parse(localStorage.getItem('equalizerSettings'));
    if (savedSettings) {
      Object.keys(savedSettings).forEach((key, index) => {
        const slider = document.getElementById(`eq${key.replace('eq', '')}`);
        if (slider) {
          slider.value = savedSettings[key];
          if (equalizerFilters[index]) {
            equalizerFilters[index].gain.setValueAtTime(savedSettings[key], audioContext.currentTime);
          }
          const valueDisplay = slider.parentElement.querySelector('.eq-value');
          if (valueDisplay) {
            valueDisplay.textContent = `${savedSettings[key] >= 0 ? '+' : ''}${savedSettings[key].toFixed(1)} dB`;
          }
        }
      });
    }
  } catch (error) {
    console.warn('Failed to load equalizer settings:', error);
  }
}

// --- Enhanced Audio Visualization ---
function startVisualization() {
  if (!analyser) return;
  
  const canvas = document.getElementById('equalizerCanvas');
  const canvasContext = canvas.getContext('2d');
  const bars = document.querySelectorAll('.equalizer-bar');
  
  function animate() {
    if (!isPlaying) {
      requestAnimationFrame(animate);
      return;
    }
    
    analyser.getByteFrequencyData(dataArray);
    
    // Update canvas visualization
    if (canvas && canvasContext) {
      canvasContext.clearRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = canvas.width / dataArray.length * 2;
      let x = 0;
      
      for (let i = 0; i < dataArray.length; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        
        const gradient = canvasContext.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
        gradient.addColorStop(0, '#3b82f6');
        gradient.addColorStop(1, '#8b5cf6');
        
        canvasContext.fillStyle = gradient;
        canvasContext.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        
        x += barWidth + 1;
      }
    }
    
    // Update simple bar visualization
    bars.forEach((bar, index) => {
      const dataIndex = Math.floor((index / bars.length) * dataArray.length);
      const height = (dataArray[dataIndex] / 255) * 100;
      bar.style.height = Math.max(height, 10) + '%';
    });
    
    requestAnimationFrame(animate);
  }
  
  animate();
}

// --- Enhanced Keyboard Shortcuts ---
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Ignore if user is typing in an input field
    if (e.target.matches('input, textarea, select')) return;
    
    switch (e.key) {
      case ' ':
        e.preventDefault();
        togglePlayPause();
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextStation();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        previousStation();
        break;
      case 'ArrowUp':
        e.preventDefault();
        changeVolume(5);
        break;
      case 'ArrowDown':
        e.preventDefault();
        changeVolume(-5);
        break;
      case 'm':
      case 'M':
        e.preventDefault();
        toggleMute();
        break;
      case 'f':
      case 'F':
        e.preventDefault();
        toggleFavorite();
        break;
      case '?':
        e.preventDefault();
        showShortcutsModal();
        break;
    }
    
    // Ctrl combinations
    if (e.ctrlKey) {
      switch (e.key) {
        case 'k':
        case 'K':
          e.preventDefault();
          focusSearch();
          break;
        case 't':
        case 'T':
          e.preventDefault();
          toggleTheme();
          break;
      }
    }
  });
}

function changeVolume(delta) {
  const volumeSlider = document.getElementById('volumeSlider');
  const currentVolume = parseInt(volumeSlider.value);
  const newVolume = Math.max(0, Math.min(100, currentVolume + delta));
  volumeSlider.value = newVolume;
  audio.volume = newVolume / 100;
  showNotification(`Volume: ${newVolume}%`, 'info', 1500);
}

function focusSearch() {
  const searchInput = document.getElementById('searchInput');
  searchInput.focus();
  searchInput.select();
}

function showShortcutsModal() {
  const modal = document.getElementById('shortcutsModal');
  modal.classList.add('show');
}

// --- Enhanced Search and Filtering ---
let searchTimeout;
function setupAdvancedSearch() {
  const searchInput = document.getElementById('searchInput');
  const toggleAdvanced = document.getElementById('toggleAdvancedSearch');
  const advancedFilters = document.getElementById('advancedFilters');
  const countryFilter = document.getElementById('countryFilter');
  const genreFilter = document.getElementById('genreFilter');
  const languageFilter = document.getElementById('languageFilter');
  
  // Toggle advanced search
  toggleAdvanced.addEventListener('click', () => {
    advancedFilters.classList.toggle('hidden');
    const isVisible = !advancedFilters.classList.contains('hidden');
    toggleAdvanced.innerHTML = `
      <i class="fas fa-sliders-h mr-2"></i> 
      ${isVisible ? 'Hide' : 'Show'} Advanced Search
    `;
  });
  
  // Debounced search
  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      performSearch(e.target.value);
    }, 500);
  });
  
  // Filter event listeners
  [countryFilter, genreFilter, languageFilter].forEach(filter => {
    filter.addEventListener('change', applyFilters);
  });
  
  document.getElementById('clearFilters').addEventListener('click', clearAllFilters);
  document.getElementById('applyFilters').addEventListener('click', applyFilters);
  
  // Populate filter options
  populateFilterOptions();
}

function populateFilterOptions() {
  // This would be populated from the API or predefined lists
  const countries = ['United States', 'United Kingdom', 'Germany', 'France', 'Canada', 'Australia', 'Japan', 'Brazil'];
  const genres = ['Pop', 'Rock', 'Jazz', 'Classical', 'Electronic', 'Hip Hop', 'Country', 'News', 'Talk'];
  const languages = ['English', 'Spanish', 'French', 'German', 'Portuguese', 'Japanese', 'Italian', 'Russian'];
  
  populateSelect('countryFilter', countries);
  populateSelect('genreFilter', genres);
  populateSelect('languageFilter', languages);
}

function populateSelect(selectId, options) {
  const select = document.getElementById(selectId);
  options.forEach(option => {
    const optionElement = document.createElement('option');
    optionElement.value = option.toLowerCase();
    optionElement.textContent = option;
    select.appendChild(optionElement);
  });
}

function performSearch(query) {
  if (!query.trim()) {
    fetchStations();
    return;
  }
  
  // Determine search type
  let searchType = 'name';
  if (query.match(/^[a-zA-Z\s]+$/)) {
    // Could be country or genre
    searchType = 'name'; // Default to name search
  }
  
  fetchStations(query, searchType);
}

function applyFilters() {
  const country = document.getElementById('countryFilter').value;
  const genre = document.getElementById('genreFilter').value;
  const language = document.getElementById('languageFilter').value;
  
  let filtered = [...stations];
  
  if (country) {
    filtered = filtered.filter(station => 
      station.country && station.country.toLowerCase().includes(country)
    );
  }
  
  if (genre) {
    filtered = filtered.filter(station => 
      station.tags && station.tags.toLowerCase().includes(genre)
    );
  }
  
  if (language) {
    filtered = filtered.filter(station => 
      station.language && station.language.toLowerCase().includes(language)
    );
  }
  
  filteredStations = filtered;
  renderFilteredStations();
  showNotification(`Applied filters - ${filtered.length} stations found`, 'success');
}

function clearAllFilters() {
  document.getElementById('countryFilter').value = '';
  document.getElementById('genreFilter').value = '';
  document.getElementById('languageFilter').value = '';
  filteredStations = [...stations];
  renderStations();
  showNotification('All filters cleared', 'success');
}

function renderFilteredStations() {
  const container = document.getElementById('stationsContainer');
  const stationsToRender = filteredStations.length > 0 ? filteredStations : stations;
  
  if (stationsToRender.length === 0) {
    container.innerHTML = `
      <div class="col-span-3 text-center py-10 fade-in">
        <i class="fas fa-search text-4xl text-gray-500 mb-4"></i>
        <p class="text-xl">No stations match your filters.</p>
        <button onclick="clearAllFilters()" class="btn-primary mt-4">Clear Filters</button>
      </div>
    `;
    return;
  }
  
  renderStations(stationsToRender);
}

// --- Enhanced Station Management ---
function addToHistory(station) {
  // Remove if already exists
  listeningHistory = listeningHistory.filter(s => s.stationuuid !== station.stationuuid);
  
  // Add to beginning
  listeningHistory.unshift({
    ...station,
    listenedAt: new Date().toISOString()
  });
  
  // Keep only last 50 entries
  listeningHistory = listeningHistory.slice(0, 50);
  
  localStorage.setItem('listeningHistory', JSON.stringify(listeningHistory));
}

function getStationRecommendations() {
  // Simple recommendation based on listening history
  const genreCounts = {};
  const countryCounts = {};
  
  listeningHistory.forEach(station => {
    if (station.tags) {
      const genres = station.tags.split(',').map(g => g.trim().toLowerCase());
      genres.forEach(genre => {
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      });
    }
    
    if (station.country) {
      const country = station.country.toLowerCase();
      countryCounts[country] = (countryCounts[country] || 0) + 1;
    }
  });
  
  // Find most listened genres and countries
  const topGenres = Object.keys(genreCounts).sort((a, b) => genreCounts[b] - genreCounts[a]).slice(0, 3);
  const topCountries = Object.keys(countryCounts).sort((a, b) => countryCounts[b] - countryCounts[a]).slice(0, 2);
  
  // Filter stations based on preferences
  return stations.filter(station => {
    const stationGenres = station.tags ? station.tags.toLowerCase().split(',').map(g => g.trim()) : [];
    const stationCountry = station.country ? station.country.toLowerCase() : '';
    
    return topGenres.some(genre => stationGenres.includes(genre)) ||
           topCountries.includes(stationCountry);
  }).slice(0, 10);
}

// --- Enhanced Globe Visualization ---
const globe = Globe()
  .globeImageUrl("//unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
  .bumpImageUrl("//unpkg.com/three-globe/example/img/earth-topology.png")
  .backgroundImageUrl("//unpkg.com/three-globe/example/img/night-sky.png")
  .showAtmosphere(true)
  .atmosphereColor("rgba(63, 201, 255, 0.2)")
  .atmosphereAltitude(0.25)
  .pointLabel('name')
  .pointAltitude(0.01)
  .pointColor('color')
  .pointRadius('size')
  .onPointClick(point => {
    if (point.stationIndex !== undefined) {
      playStation(point.stationIndex);
    }
  })(document.getElementById("globeViz"));

// Enhanced globe animation
function animateGlobe() {
  globe.controls().autoRotate = true;
  globe.controls().autoRotateSpeed = 0.3;
  globe.controls().enableZoom = true;
  globe.controls().enablePan = true;
  requestAnimationFrame(animateGlobe);
}

// Enhanced globe data with more visual effects
const N = 50;
const gData = [...Array(N).keys()].map(() => ({
  lat: (Math.random() - 0.5) * 180,
  lng: (Math.random() - 0.5) * 360,
  size: Math.random() * 0.3 + 0.1,
  color: ["#3b82f6", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b"][
    Math.round(Math.random() * 4)
  ],
}));

globe
  .pointsData(gData)
  .pointAltitude(0.01)
  .pointColor("color")
  .pointRadius("size");

// Enhanced arcs with more dynamic animation
const arcsData = [...Array(25).keys()].map(() => {
  const src = gData[Math.round(Math.random() * (N - 1))];
  const dst = gData[Math.round(Math.random() * (N - 1))];
  return {
    startLat: src.lat,
    startLng: src.lng,
    endLat: dst.lat,
    endLng: dst.lng,
    color: ['#3b82f6', '#8b5cf6'],
  };
});

globe
  .arcsData(arcsData)
  .arcColor("color")
  .arcDashLength(0.6)
  .arcDashGap(0.2)
  .arcDashAnimateTime(2000)
  .arcStroke(1);

// Make globe responsive
window.addEventListener("resize", () => {
  globe.camera().aspect = window.innerWidth / window.innerHeight;
  globe.camera().updateProjectionMatrix();
  globe.width([window.innerWidth]);
  globe.height([window.innerHeight]);
});

// --- Enhanced Station Fetching ---
async function fetchStations(searchTerm = "", searchType = "name") {
  const stationsContainer = document.getElementById("stationsContainer");
  stationsContainer.innerHTML = `
    <div class="col-span-3 flex justify-center py-10">
      <div class="loading-spinner"></div>
    </div>
  `;

  try {
    const apiEndpoints = [
      "https://de1.api.radio-browser.info/json",
      "https://nl1.api.radio-browser.info/json",
      "https://at1.api.radio-browser.info/json",
      "https://fr1.api.radio-browser.info/json",
    ];

    let url;
    let response;
    let finalEndpoint;

    for (const endpoint of apiEndpoints) {
      try {
        if (searchTerm) {
          if (searchType === "country") {
            url = `${endpoint}/stations/bycountry/${encodeURIComponent(
              searchTerm
            )}?limit=100&hidebroken=true&order=votes&reverse=true`;
          } else if (searchType === "tag" || searchType === "genre") {
            url = `${endpoint}/stations/bytag/${encodeURIComponent(
              searchTerm
            )}?limit=100&hidebroken=true&order=votes&reverse=true`;
          } else {
            url = `${endpoint}/stations/search?name=${encodeURIComponent(
              searchTerm
            )}&limit=100&hidebroken=true&order=votes&reverse=true`;
          }
        } else {
          url = `${endpoint}/stations/topvote/100`;
        }

        response = await fetch(url, {
          method: "GET",
          headers: {
            "User-Agent": "CosmoTune/2.0",
            Accept: "application/json",
          },
        });

        if (response.ok) {
          finalEndpoint = endpoint;
          break;
        }
      } catch (endpointError) {
        continue;
      }
    }

    if (!response || !response.ok) {
      throw new Error("All API endpoints failed");
    }

    stations = await response.json();

    // Enhanced filtering
    stations = stations
      .filter(
        (station) =>
          station.url_resolved &&
          station.name &&
          station.url_resolved.startsWith("http") &&
          station.bitrate >= 64 // Minimum quality
      )
      .filter(
        (station, index, self) =>
          index ===
          self.findIndex((s) => s.url_resolved === station.url_resolved)
      )
      .sort((a, b) => (b.votes || 0) - (a.votes || 0)); // Sort by popularity

    if (stations.length === 0) {
      stationsContainer.innerHTML = `
        <div class="col-span-3 text-center py-10 fade-in">
          <i class="fas fa-satellite-dish text-4xl text-gray-500 mb-4"></i>
          <p class="text-xl">No stations found. Try a different search term.</p>
        </div>
      `;
      return;
    }

    filteredStations = [...stations];
    renderStations();
    updateGlobeWithStations();
    showNotification(`Loaded ${stations.length} stations successfully!`, "success");

  } catch (error) {
    console.error("Error fetching stations:", error);
    loadMockStations(searchTerm);
  }
}

// Enhanced mock data loading
function loadMockStations(searchTerm = "") {
  const mockStations = [
    {
      stationuuid: "mock-1",
      name: "BBC Radio 1",
      country: "United Kingdom",
      state: "England",
      url_resolved: "http://stream.live.vc.bbcmedia.co.uk/bbc_radio_one",
      favicon: "https://static.mytuner.mobi/media/tvos_radios/2LS2zx3Geb.png",
      tags: "pop, rock, music, entertainment",
      language: "english",
      votes: 1250,
      bitrate: 128
    },
    {
      stationuuid: "mock-2",
      name: "KEXP 90.3 FM",
      country: "United States",
      state: "Washington",
      url_resolved: "https://kexp-mp3-128.streamguys1.com/kexp128.mp3",
      favicon: "https://kexp.org/favicon.ico",
      tags: "alternative, indie, experimental",
      language: "english",
      votes: 980,
      bitrate: 128
    },
    {
      stationuuid: "mock-3",
      name: "FIP Radio",
      country: "France",
      state: "Paris",
      url_resolved: "https://icecast.radiofrance.fr/fip-hifi.aac",
      favicon: "https://www.fip.fr/favicon.ico",
      tags: "eclectic, world, electronic, jazz",
      language: "french",
      votes: 850,
      bitrate: 256
    },
    {
      stationuuid: "mock-4",
      name: "SomaFM Groove Salad",
      country: "United States",
      state: "California",
      url_resolved: "https://ice1.somafm.com/groovesalad-256-mp3",
      favicon: "https://somafm.com/favicon.ico",
      tags: "ambient, electronic, chill",
      language: "english",
      votes: 720,
      bitrate: 256
    },
    {
      stationuuid: "mock-5",
      name: "Radio Swiss Jazz",
      country: "Switzerland",
      state: "Zurich",
      url_resolved: "http://stream.srg-ssr.ch/m/rsj/mp3_128",
      favicon: "https://www.radioswissjazz.ch/favicon.ico",
      tags: "jazz, smooth jazz, contemporary",
      language: "multilingual",
      votes: 680,
      bitrate: 128
    },
    // Add more enhanced mock stations...
  ];

  if (searchTerm) {
    stations = mockStations.filter(
      (station) =>
        station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.tags.toLowerCase().includes(searchTerm.toLowerCase())
    );
  } else {
    stations = mockStations;
  }

  filteredStations = [...stations];
  renderStations();
  updateGlobeWithStations();
  showNotification(`API unavailable - showing ${stations.length} demo stations`, "warning");
}

// --- Enhanced Station Card Creation ---
function createStationCard(station, index, isFavorite) {
  const card = document.createElement("div");
  card.className = "radio-card p-6 cursor-pointer fade-in";
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Play ${station.name}`);
  
  const bitrate = station.bitrate ? `${station.bitrate}k` : 'N/A';
  const votes = station.votes ? station.votes : 0;
  
  card.innerHTML = `
    <div class="flex items-start mb-4">
      <div class="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mr-4 overflow-hidden shadow-lg">
        ${
          station.favicon
            ? `<img src="${station.favicon}" alt="${station.name}" class="w-full h-full object-cover" onerror="this.parentElement.innerHTML='<i class=\"fas fa-broadcast-tower text-white\"></i>'"/>`
            : `<i class="fas fa-broadcast-tower text-white"></i>`
        }
      </div>
      <div class="flex-1 min-w-0">
        <h4 class="font-bold text-lg truncate mb-1">${station.name}</h4>
        <p class="text-sm text-gray-400 truncate">
          <i class="fas fa-map-marker-alt mr-1"></i>
          ${station.country || "Unknown"}${station.state ? ", " + station.state : ""}
        </p>
        <div class="flex items-center space-x-3 mt-2 text-xs">
          <span class="px-2 py-1 bg-blue-900 rounded-full">${bitrate}</span>
          <span class="px-2 py-1 bg-green-900 rounded-full">
            <i class="fas fa-thumbs-up mr-1"></i>${votes}
          </span>
          <span class="px-2 py-1 bg-purple-900 rounded-full">${station.language || "Multi"}</span>
        </div>
      </div>
    </div>
    <p class="text-gray-300 text-sm mb-4 line-clamp-2">
      <i class="fas fa-tags mr-2"></i>
      ${station.tags || "Various music and talk"}
    </p>
    <div class="flex justify-between items-center">
      <div class="flex space-x-2">
        <button class="favorite-btn p-2 rounded-full transition-colors ${
          isFavorite ? "text-red-400 hover:text-red-300" : "text-gray-400 hover:text-red-400"
        }" data-id="${station.stationuuid}" title="${isFavorite ? "Remove from favorites" : "Add to favorites"}">
          <i class="fas fa-heart"></i>
        </button>
        <button class="share-btn p-2 rounded-full text-gray-400 hover:text-blue-400 transition-colors" title="Share station">
          <i class="fas fa-share"></i>
        </button>
      </div>
      <button class="play-btn btn-primary text-sm" data-index="${index}">
        <i class="fas fa-play mr-2"></i> Play
      </button>
    </div>
  `;

  // Enhanced event listeners
  const favoriteBtn = card.querySelector(".favorite-btn");
  const playBtn = card.querySelector(".play-btn");
  const shareBtn = card.querySelector(".share-btn");

  favoriteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFavorite(station.stationuuid);
    const newIsFavorite = favorites.some(fav => fav.stationuuid === station.stationuuid);
    favoriteBtn.className = `favorite-btn p-2 rounded-full transition-colors ${
      newIsFavorite ? "text-red-400 hover:text-red-300" : "text-gray-400 hover:text-red-400"
    }`;
    showNotification(
      newIsFavorite ? "Added to favorites" : "Removed from favorites",
      "success"
    );
  });

  playBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    playStation(index);
  });

  shareBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    shareStation(station);
  });

  // Card click to play
  card.addEventListener("click", () => playStation(index));
  
  // Keyboard support
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      playStation(index);
    }
  });

  return card;
}

// Enhanced station rendering
function renderStations(stationsToRender = stations) {
  const stationsContainer = document.getElementById("stationsContainer");
  stationsContainer.innerHTML = "";
  
  if (stationsToRender.length === 0) {
    stationsContainer.innerHTML = `
      <div class="col-span-3 text-center py-10 fade-in">
        <i class="fas fa-search text-4xl text-gray-500 mb-4"></i>
        <p class="text-xl mb-4">No stations found</p>
        <button onclick="clearAllFilters()" class="btn-secondary">Clear Filters</button>
      </div>
    `;
    return;
  }

  stationsToRender.forEach((station, index) => {
    const isFavorite = favorites.some(
      (fav) => fav.stationuuid === station.stationuuid
    );
    const card = createStationCard(station, index, isFavorite);
    card.classList.add('slide-up');
    stationsContainer.appendChild(card);
  });
}

// Enhanced globe station updates
function updateGlobeWithStations() {
  // Add station data to globe if coordinates exist
  const stationPoints = stations
    .filter(station => station.geo_lat && station.geo_long)
    .map((station, index) => ({
      lat: parseFloat(station.geo_lat),
      lng: parseFloat(station.geo_long),
      size: 0.15,
      color: '#3b82f6',
      name: station.name,
      stationIndex: index
    }));

  globe.pointsData([...gData, ...stationPoints]);
}

// --- Enhanced Audio Playback ---
async function playStation(index) {
  if (index < 0 || index >= stations.length) return;

  const station = stations[index];
  currentStationIndex = index;

  // Initialize audio context on first play (user interaction required)
  if (!audioContext) {
    initializeAudioContext();
  }

  // Update UI immediately for better UX
  updatePlayerUI(station);
  addToHistory(station);

  try {
    // Stop current playback
    audio.pause();
    audio.currentTime = 0;

    // Set new source
    audio.src = station.url_resolved;
    audio.load();

    const playPromise = audio.play();
    
    if (playPromise !== undefined) {
      await playPromise;
      isPlaying = true;
      updatePlayButton(true);
      showNotification(`Now playing: ${station.name}`, "success");
      
      // Setup audio context connection if equalizer is enabled
      if (audioContext && audioContext.state === 'suspended') {
        await audioContext.resume();
      }
    }
  } catch (error) {
    console.error('Playback failed:', error);
    showNotification(`Failed to play: ${station.name}`, "error");
    
    // Try fallback or skip to next
    if (userPreferences.autoplay && stations.length > 1) {
      setTimeout(() => nextStation(), 2000);
    }
  }
}

function updatePlayerUI(station) {
  document.getElementById("stationName").textContent = station.name;
  document.getElementById("stationLocation").textContent = 
    `${station.country || ""}${station.state ? ", " + station.state : ""}`;
  
  const stationLogo = document.getElementById("stationLogo");
  stationLogo.src = station.favicon || "https://via.placeholder.com/60x60/3b82f6/ffffff?text=♪";
  stationLogo.alt = station.name;

  // Update favorite button state
  const favoriteBtn = document.getElementById("favoriteBtn");
  const isFavorite = favorites.some(fav => fav.stationuuid === station.stationuuid);
  favoriteBtn.className = `p-2 transition-colors ${
    isFavorite ? "text-red-400 hover:text-red-300" : "text-gray-400 hover:text-red-400"
  }`;
}

function updatePlayButton(playing) {
  const playPauseBtn = document.getElementById("playPauseBtn");
  playPauseBtn.innerHTML = playing 
    ? '<i class="fas fa-pause"></i>' 
    : '<i class="fas fa-play"></i>';
    
  // Update all station play buttons
  document.querySelectorAll(".play-btn").forEach((btn, btnIndex) => {
    const btnStationIndex = parseInt(btn.getAttribute("data-index"));
    if (btnStationIndex === currentStationIndex) {
      btn.innerHTML = playing
        ? '<i class="fas fa-pause mr-2"></i> Playing'
        : '<i class="fas fa-play mr-2"></i> Play';
      btn.classList.toggle('bg-green-600', playing);
      btn.classList.toggle('bg-blue-600', !playing);
    } else {
      btn.innerHTML = '<i class="fas fa-play mr-2"></i> Play';
      btn.classList.remove('bg-green-600');
      btn.classList.add('bg-blue-600');
    }
  });
}

function togglePlayPause() {
  if (!audio.src) {
    if (stations.length > 0) {
      playStation(0);
    }
    return;
  }

  if (isPlaying) {
    audio.pause();
    isPlaying = false;
  } else {
    audio.play().then(() => {
      isPlaying = true;
    }).catch(error => {
      console.error('Play failed:', error);
      showNotification('Playback failed', 'error');
    });
  }
  
  updatePlayButton(isPlaying);
}

function nextStation() {
  if (stations.length === 0) return;
  const nextIndex = (currentStationIndex + 1) % stations.length;
  playStation(nextIndex);
}

function previousStation() {
  if (stations.length === 0) return;
  const prevIndex = currentStationIndex === 0 ? stations.length - 1 : currentStationIndex - 1;
  playStation(prevIndex);
}

function toggleMute() {
  const muteBtn = document.getElementById("muteBtn");
  const volumeSlider = document.getElementById("volumeSlider");
  
  if (audio.muted) {
    audio.muted = false;
    muteBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
    volumeSlider.value = audio.volume * 100;
  } else {
    audio.muted = true;
    muteBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
  }
}

function toggleFavorite(stationId = null) {
  const targetStationId = stationId || (stations[currentStationIndex] && stations[currentStationIndex].stationuuid);
  if (!targetStationId) return;

  const station = stations.find(s => s.stationuuid === targetStationId);
  if (!station) return;

  const existingIndex = favorites.findIndex(fav => fav.stationuuid === targetStationId);
  
  if (existingIndex >= 0) {
    favorites.splice(existingIndex, 1);
  } else {
    favorites.push(station);
  }
  
  localStorage.setItem("radioFavorites", JSON.stringify(favorites));
  
  // Update UI
  if (!stationId) {
    updatePlayerUI(station);
  }
}

// --- Utility Functions ---
function shareStation(station) {
  if (navigator.share) {
    navigator.share({
      title: `CosmoTune - ${station.name}`,
      text: `Listen to ${station.name} from ${station.country}`,
      url: window.location.href
    });
  } else {
    // Fallback to clipboard
    const shareText = `Check out ${station.name} from ${station.country} on CosmoTune!`;
    navigator.clipboard.writeText(shareText).then(() => {
      showNotification('Station info copied to clipboard!', 'success');
    }).catch(() => {
      showNotification('Unable to share station', 'error');
    });
  }
}

// --- Enhanced Modal Management ---
function setupModals() {
  // Auth modal
  const authModal = document.getElementById('authModal');
  const openAuthBtn = document.getElementById('openAuthModal');
  const closeAuthBtn = document.getElementById('closeAuthModal');
  
  openAuthBtn?.addEventListener('click', () => authModal.classList.add('show'));
  closeAuthBtn?.addEventListener('click', () => authModal.classList.remove('show'));
  
  // Equalizer modal
  const equalizerModal = document.getElementById('equalizerModal');
  const openEqualizerBtn = document.getElementById('equalizerToggle');
  const closeEqualizerBtn = document.getElementById('closeEqualizerModal');
  
  openEqualizerBtn?.addEventListener('click', () => equalizerModal.classList.add('show'));
  closeEqualizerBtn?.addEventListener('click', () => equalizerModal.classList.remove('show'));
  
  // Shortcuts modal
  const shortcutsModal = document.getElementById('shortcutsModal');
  const closeShortcutsBtn = document.getElementById('closeShortcutsModal');
  
  closeShortcutsBtn?.addEventListener('click', () => shortcutsModal.classList.remove('show'));
  
  // Click outside to close
  [authModal, equalizerModal, shortcutsModal].forEach(modal => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
      }
    });
  });
}

// --- Enhanced Initialization ---
function initialize() {
  // Load saved preferences
  const savedPrefs = localStorage.getItem('userPreferences');
  if (savedPrefs) {
    userPreferences = { ...userPreferences, ...JSON.parse(savedPrefs) };
  }
  
  // Initialize theme
  initializeTheme();
  
  // Setup keyboard shortcuts
  setupKeyboardShortcuts();
  
  // Setup modals
  setupModals();
  
  // Setup advanced search
  setupAdvancedSearch();
  
  // Setup audio controls
  const volumeSlider = document.getElementById('volumeSlider');
  volumeSlider.addEventListener('input', (e) => {
    audio.volume = e.target.value / 100;
    
    // Update mute button
    const muteBtn = document.getElementById('muteBtn');
    muteBtn.innerHTML = e.target.value > 0 
      ? '<i class="fas fa-volume-up"></i>' 
      : '<i class="fas fa-volume-mute"></i>';
  });
  
  // Set initial volume
  volumeSlider.value = userPreferences.defaultVolume;
  audio.volume = userPreferences.defaultVolume / 100;
  
  // Setup play/pause button
  document.getElementById('playPauseBtn')?.addEventListener('click', togglePlayPause);
  document.getElementById('nextBtn')?.addEventListener('click', nextStation);
  document.getElementById('prevBtn')?.addEventListener('click', previousStation);
  document.getElementById('muteBtn')?.addEventListener('click', toggleMute);
  document.getElementById('favoriteBtn')?.addEventListener('click', () => toggleFavorite());
  
  // Setup search
  document.getElementById('searchBtn')?.addEventListener('click', () => {
    const query = document.getElementById('searchInput').value;
    performSearch(query);
  });
  
  // Load initial stations
  fetchStations();
  
  // Start globe animation
  animateGlobe();
  
  console.log('CosmoTune Enhanced initialized successfully!');
}

// Start the application
document.addEventListener('DOMContentLoaded', initialize);

// Export functions for global access
window.CosmoTune = {
  playStation,
  toggleFavorite,
  toggleTheme,
  showNotification,
  clearAllFilters
};