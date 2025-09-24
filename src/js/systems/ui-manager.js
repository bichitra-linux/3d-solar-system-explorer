// UI Manager - Handles all user interface interactions and updates
class UIManager {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        
        // UI elements
        this.elements = {
            loadingScreen: document.getElementById('loading-screen'),
            app: document.getElementById('app'),
            planetInfo: document.getElementById('planet-info'),
            controlPanel: document.getElementById('control-panel'),
            planetList: document.getElementById('planet-list'),
            instructions: document.getElementById('instructions'),
            performanceMonitor: document.getElementById('performance-monitor')
        };
        
        // Control elements
        this.controls = {
            timeSpeed: document.getElementById('time-speed'),
            speedValue: document.getElementById('speed-value'),
            playPause: document.getElementById('play-pause'),
            resetView: document.getElementById('reset-view'),
            showOrbits: document.getElementById('show-orbits'),
            autoRotate: document.getElementById('auto-rotate'),
            closeInfo: document.getElementById('close-info')
        };
        
        // Info elements
        this.infoElements = {
            planetName: document.getElementById('planet-name'),
            planetRadius: document.getElementById('planet-radius'),
            planetDistance: document.getElementById('planet-distance'),
            planetPeriod: document.getElementById('planet-period'),
            planetRotation: document.getElementById('planet-rotation'),
            planetDescription: document.getElementById('planet-description')
        };
        
        // Loading progress
        this.loadingProgress = 0;
        
        // Initialize UI
        this.init();
    }
    
    // Initialize UI manager
    init() {
        this.setupEventListeners();
        this.createPlanetButtons();
        this.hideApp(); // Start with loading screen
        
        console.log('UI Manager initialized');
    }
    
    // Set up event listeners
    setupEventListeners() {
        // Control panel events
        if (this.controls.timeSpeed) {
            this.controls.timeSpeed.addEventListener('input', this.handleTimeSpeedChange.bind(this));
        }
        
        if (this.controls.playPause) {
            this.controls.playPause.addEventListener('click', this.handlePlayPause.bind(this));
        }
        
        if (this.controls.resetView) {
            this.controls.resetView.addEventListener('click', this.handleResetView.bind(this));
        }
        
        if (this.controls.showOrbits) {
            this.controls.showOrbits.addEventListener('change', this.handleShowOrbits.bind(this));
        }
        
        if (this.controls.autoRotate) {
            this.controls.autoRotate.addEventListener('change', this.handleAutoRotate.bind(this));
        }
        
        if (this.controls.closeInfo) {
            this.controls.closeInfo.addEventListener('click', this.handleCloseInfo.bind(this));
        }
        
        // Scene manager events
        window.addEventListener('planet-selected', this.handlePlanetSelected.bind(this));
        window.addEventListener('play-pause-toggle', this.handlePlayPauseToggle.bind(this));
        window.addEventListener('time-speed-change', this.handleTimeSpeedUpdate.bind(this));
        window.addEventListener('auto-rotate-toggle', this.handleAutoRotateToggle.bind(this));
        
        // Loading events
        window.addEventListener('loading-progress', this.handleLoadingProgress.bind(this));
        window.addEventListener('loading-complete', this.handleLoadingComplete.bind(this));
    }
    
    // Create planet selection buttons
    createPlanetButtons() {
        const planetButtonsContainer = document.getElementById('planet-buttons');
        if (!planetButtonsContainer) return;
        
        // Add Sun button
        this.createPlanetButton(PLANETARY_DATA.sun, planetButtonsContainer, 'sun');
        
        // Add planet buttons
        PLANETARY_DATA.planets.forEach((planet, index) => {
            this.createPlanetButton(planet, planetButtonsContainer, planet.name.toLowerCase());
        });
    }
    
    // Create individual planet button
    createPlanetButton(planetData, container, planetKey) {
        const button = document.createElement('button');
        button.className = 'planet-btn';
        button.dataset.planet = planetKey;
        
        // Color indicator
        const colorDiv = document.createElement('div');
        colorDiv.className = 'planet-color';
        colorDiv.style.backgroundColor = `#${planetData.color.toString(16).padStart(6, '0')}`;
        
        // Planet name
        const nameSpan = document.createElement('span');
        nameSpan.textContent = planetData.name;
        
        button.appendChild(colorDiv);
        button.appendChild(nameSpan);
        
        // Click handler
        button.addEventListener('click', () => {
            this.selectPlanet(planetKey);
        });
        
        container.appendChild(button);
    }
    
    // Handle time speed slider change
    handleTimeSpeedChange(event) {
        const speed = parseFloat(event.target.value);
        this.sceneManager.setTimeSpeed(speed);
        
        // Update display
        if (this.controls.speedValue) {
            this.controls.speedValue.textContent = `${speed.toFixed(1)}x`;
            this.controls.speedValue.classList.add('changed');
            
            setTimeout(() => {
                this.controls.speedValue.classList.remove('changed');
            }, 500);
        }
    }
    
    // Handle play/pause button
    handlePlayPause() {
        const isPlaying = this.sceneManager.togglePlayPause();
        this.updatePlayPauseButton(isPlaying);
    }
    
    // Handle reset view button
    handleResetView() {
        this.sceneManager.cameraController.resetToOverview();
        this.sceneManager.selectPlanet(null);
    }
    
    // Handle show orbits checkbox
    handleShowOrbits(event) {
        this.sceneManager.toggleOrbits();
    }
    
    // Handle auto rotate checkbox
    handleAutoRotate(event) {
        this.sceneManager.cameraController.toggleAutoRotate();
    }
    
    // Handle close info button
    handleCloseInfo() {
        this.hidePlanetInfo();
        this.sceneManager.selectPlanet(null);
    }
    
    // Handle planet selection from scene
    handlePlanetSelected(event) {
        const planetName = event.detail.planetName;
        
        if (planetName) {
            this.showPlanetInfo(planetName);
            this.updatePlanetButtons(planetName);
        } else {
            this.hidePlanetInfo();
            this.updatePlanetButtons(null);
        }
    }
    
    // Handle play/pause toggle from scene
    handlePlayPauseToggle(event) {
        this.updatePlayPauseButton(event.detail.isPlaying);
    }
    
    // Handle time speed change from scene
    handleTimeSpeedUpdate(event) {
        const speed = event.detail.speed;
        
        if (this.controls.timeSpeed) {
            this.controls.timeSpeed.value = speed;
        }
        
        if (this.controls.speedValue) {
            this.controls.speedValue.textContent = `${speed.toFixed(1)}x`;
        }
    }
    
    // Handle auto rotate toggle from scene
    handleAutoRotateToggle(event) {
        if (this.controls.autoRotate) {
            this.controls.autoRotate.checked = event.detail.enabled;
        }
    }
    
    // Handle loading progress
    handleLoadingProgress(event) {
        this.updateLoadingProgress(event.detail.progress);
    }
    
    // Handle loading complete
    handleLoadingComplete() {
        this.showApp();
    }
    
    // Select a planet
    selectPlanet(planetName) {
        this.sceneManager.selectPlanet(planetName);
    }
    
    // Show planet information panel
    showPlanetInfo(planetName) {
        const planetData = this.getPlanetData(planetName);
        if (!planetData) return;
        
        // Update info elements
        if (this.infoElements.planetName) {
            this.infoElements.planetName.textContent = planetData.name;
        }
        
        if (this.infoElements.planetRadius) {
            this.infoElements.planetRadius.textContent = this.formatDistance(planetData.radius);
        }
        
        if (this.infoElements.planetDistance && planetData.distance) {
            this.infoElements.planetDistance.textContent = this.formatDistance(planetData.distance * 1000); // Convert to km
        }
        
        if (this.infoElements.planetPeriod && planetData.orbitalPeriod) {
            this.infoElements.planetPeriod.textContent = this.formatPeriod(planetData.orbitalPeriod);
        }
        
        if (this.infoElements.planetRotation && planetData.rotationPeriod) {
            this.infoElements.planetRotation.textContent = this.formatRotationPeriod(planetData.rotationPeriod);
        }
        
        if (this.infoElements.planetDescription && planetData.description) {
            this.infoElements.planetDescription.textContent = planetData.description;
        }
        
        // Show the panel
        if (this.elements.planetInfo) {
            this.elements.planetInfo.classList.remove('hidden');
        }
    }
    
    // Hide planet information panel
    hidePlanetInfo() {
        if (this.elements.planetInfo) {
            this.elements.planetInfo.classList.add('hidden');
        }
    }
    
    // Update planet buttons to show selection
    updatePlanetButtons(selectedPlanet) {
        const buttons = document.querySelectorAll('.planet-btn');
        
        buttons.forEach(button => {
            if (button.dataset.planet === selectedPlanet) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }
    
    // Update play/pause button
    updatePlayPauseButton(isPlaying) {
        if (this.controls.playPause) {
            this.controls.playPause.textContent = isPlaying ? '⏸️ Pause' : '▶️ Play';
        }
    }
    
    // Update loading progress
    updateLoadingProgress(progress) {
        this.loadingProgress = progress;
        
        const progressBar = document.querySelector('.loading-progress');
        const loadingText = document.getElementById('loading-text');
        
        if (progressBar) {
            progressBar.style.width = `${progress * 100}%`;
        }
        
        if (loadingText) {
            const percentage = Math.round(progress * 100);
            loadingText.textContent = `Loading textures... ${percentage}%`;
        }
    }
    
    // Show the main app (hide loading screen)
    showApp() {
        setTimeout(() => {
            if (this.elements.loadingScreen) {
                this.elements.loadingScreen.classList.add('fade-out');
                
                setTimeout(() => {
                    this.elements.loadingScreen.style.display = 'none';
                    
                    if (this.elements.app) {
                        this.elements.app.style.display = 'block';
                    }
                }, 1000);
            }
        }, 500);
    }
    
    // Hide the main app (show loading screen)
    hideApp() {
        if (this.elements.app) {
            this.elements.app.style.display = 'none';
        }
        
        if (this.elements.loadingScreen) {
            this.elements.loadingScreen.style.display = 'flex';
        }
    }
    
    // Get planet data by name
    getPlanetData(planetName) {
        if (planetName === 'sun') {
            return PLANETARY_DATA.sun;
        }
        
        return PLANETARY_DATA.planets.find(planet => 
            planet.name.toLowerCase() === planetName.toLowerCase()
        );
    }
    
    // Format distance for display
    formatDistance(km) {
        if (km < 1000) {
            return `${km.toFixed(0)} km`;
        } else if (km < 1000000) {
            return `${(km / 1000).toFixed(1)} thousand km`;
        } else {
            return `${(km / 1000000).toFixed(1)} million km`;
        }
    }
    
    // Format orbital period for display
    formatPeriod(days) {
        if (days < 1) {
            return `${(days * 24).toFixed(1)} hours`;
        } else if (days < 365) {
            return `${days.toFixed(1)} days`;
        } else {
            const years = (days / 365.25).toFixed(1);
            return `${years} years`;
        }
    }
    
    // Format rotation period for display
    formatRotationPeriod(hours) {
        if (Math.abs(hours) < 24) {
            return `${Math.abs(hours).toFixed(1)} hours${hours < 0 ? ' (retrograde)' : ''}`;
        } else {
            const days = (Math.abs(hours) / 24).toFixed(1);
            return `${days} days${hours < 0 ? ' (retrograde)' : ''}`;
        }
    }
    
    // Show notification
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
        `;
        
        if (type === 'error') {
            notification.style.borderLeft = '4px solid #ff4444';
        } else if (type === 'success') {
            notification.style.borderLeft = '4px solid #44ff44';
        } else {
            notification.style.borderLeft = '4px solid #4444ff';
        }
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in forwards';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    }
    
    // Toggle panel visibility
    togglePanel(panelId) {
        const panel = document.getElementById(panelId);
        if (panel) {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        }
    }
    
    // Update UI based on performance
    updatePerformanceUI(stats) {
        // This could adjust UI complexity based on performance
        if (stats.fps < 30) {
            // Reduce UI animations or effects
            document.body.classList.add('low-performance');
        } else {
            document.body.classList.remove('low-performance');
        }
    }
    
    // Get UI state
    getUIState() {
        return {
            appVisible: this.elements.app && this.elements.app.style.display !== 'none',
            planetInfoVisible: this.elements.planetInfo && !this.elements.planetInfo.classList.contains('hidden'),
            loadingProgress: this.loadingProgress
        };
    }
    
    // Dispose of UI manager
    dispose() {
        // Remove event listeners
        window.removeEventListener('planet-selected', this.handlePlanetSelected.bind(this));
        window.removeEventListener('play-pause-toggle', this.handlePlayPauseToggle.bind(this));
        window.removeEventListener('time-speed-change', this.handleTimeSpeedUpdate.bind(this));
        window.removeEventListener('auto-rotate-toggle', this.handleAutoRotateToggle.bind(this));
        window.removeEventListener('loading-progress', this.handleLoadingProgress.bind(this));
        window.removeEventListener('loading-complete', this.handleLoadingComplete.bind(this));
        
        console.log('UI Manager disposed');
    }
}