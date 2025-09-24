// Main Application - 3D Solar System Explorer Entry Point
class SolarSystemExplorer {
    constructor() {
        // Core systems
        this.sceneManager = null;
        this.uiManager = null;
        this.interactionSystem = null;
        this.orbitalMechanics = null;
        
        // Animation
        this.animationId = null;
        this.isRunning = false;
        this.lastTime = 0;
        
        // Performance tracking
        this.frameCount = 0;
        this.lastFPSUpdate = 0;
        
        // Application state
        this.initialized = false;
        this.loadingComplete = false;
    }
    
    // Initialize the application
    async init() {
        try {
            console.log('Initializing 3D Solar System Explorer...');
            
            // Check WebGL support
            if (!RendererSetup.isWebGLSupported()) {
                throw new Error('WebGL not supported');
            }
            
            // Initialize core systems
            await this.initializeSystems();
            
            // Load and create solar system
            await this.loadSolarSystem();
            
            // Start the application
            this.start();
            
            this.initialized = true;
            console.log('🎉 3D Solar System Explorer initialized successfully!');
            console.log('🌟 Your cosmic journey awaits! Use mouse to navigate:');
            console.log('   • Drag to rotate • Wheel to zoom • Right-click to pan');
            console.log('📝 Note: Texture 404 errors are normal - using beautiful procedural materials!');
            
        } catch (error) {
            console.error('Failed to initialize Solar System Explorer:', error);
            this.handleInitializationError(error);
        }
    }
    
    // Initialize all core systems
    async initializeSystems() {
        // Initialize scene manager
        this.sceneManager = new SceneManager();
        
        // Initialize UI manager
        this.uiManager = new UIManager(this.sceneManager);
        
        // Initialize interaction system
        this.interactionSystem = new InteractionSystem(this.sceneManager);
        
        // Set up interaction callbacks
        this.interactionSystem.setCallbacks({
            onPlanetClick: (planetName, isDoubleClick) => {
                console.log(`Planet interaction: ${planetName}`);
                // UI manager will handle the planet selection event
            },
            onPlanetHover: (planetName, duration) => {
                // Could show tooltips or brief info
                if (duration > 1000) { // Show tooltip after 1 second
                    // this.showTooltip(planetName);
                }
            },
            onBackgroundClick: (isDoubleClick) => {
                // Deselect and potentially reset view
                if (isDoubleClick) {
                    this.uiManager.showNotification('View reset', 'info', 1500);
                }
            }
        });
        
        // Initialize orbital mechanics
        this.orbitalMechanics = new OrbitalMechanics(this.sceneManager);
    }
    
    // Load and create the solar system
    async loadSolarSystem() {
        try {
            // Show loading progress
            this.updateLoadingProgress(0, 'Initializing solar system...');
            
            // Create solar system with progress tracking
            const loadingSteps = [
                { step: 'starfield', progress: 0.2, message: 'Creating starfield...' },
                { step: 'sun', progress: 0.4, message: 'Creating the Sun...' },
                { step: 'planets', progress: 0.8, message: 'Creating planets...' },
                { step: 'complete', progress: 1.0, message: 'Solar system ready!' }
            ];
            
            for (const { step, progress, message } of loadingSteps) {
                this.updateLoadingProgress(progress, message);
                
                switch (step) {
                    case 'starfield':
                        await this.sceneManager.createStarfield();
                        break;
                    case 'sun':
                        await this.sceneManager.createSun();
                        break;
                    case 'planets':
                        await this.sceneManager.createPlanets();
                        break;
                    case 'complete':
                        this.loadingComplete = true;
                        // Reset camera to overview position focusing on the Sun
                        this.sceneManager.resetCameraToOverview();
                        window.dispatchEvent(new CustomEvent('loading-complete'));
                        break;
                }
                
                // Small delay to show progress
                await this.delay(200);
            }
            
        } catch (error) {
            console.error('Failed to load solar system:', error);
            throw error;
        }
    }
    
    // Update loading progress
    updateLoadingProgress(progress, message) {
        window.dispatchEvent(new CustomEvent('loading-progress', {
            detail: { progress, message }
        }));
    }
    
    // Start the application
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.lastTime = performance.now();
        this.animate();
        
        console.log('Solar System Explorer started');
    }
    
    // Stop the application
    stop() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        console.log('Solar System Explorer stopped');
    }
    
    // Main animation loop
    animate(currentTime = performance.now()) {
        if (!this.isRunning) return;
        
        // Update systems
        this.update(currentTime);
        
        // Render the scene
        this.render();
        
        // Update performance metrics
        this.updatePerformance(currentTime);
        
        // Continue animation loop
        this.animationId = requestAnimationFrame(this.animate.bind(this));
    }
    
    // Update all systems
    update(currentTime) {
        if (!this.sceneManager) return;
        
        // Update scene manager (handles celestial bodies, camera, etc.)
        this.sceneManager.update(currentTime);
        
        // Update orbital mechanics if needed
        if (this.orbitalMechanics) {
            // Orbital mechanics updates are handled within celestial bodies
            // but could be used for advanced calculations or predictions
        }
    }
    
    // Render the scene
    render() {
        if (this.sceneManager) {
            this.sceneManager.render();
        }
    }
    
    // Update performance metrics
    updatePerformance(currentTime) {
        this.frameCount++;
        
        // Update FPS counter every second
        if (currentTime - this.lastFPSUpdate >= 1000) {
            const fps = this.frameCount;
            this.frameCount = 0;
            this.lastFPSUpdate = currentTime;
            
            // Update UI with performance info
            if (this.uiManager) {
                this.uiManager.updatePerformanceUI({ fps });
            }
        }
    }
    
    // Handle initialization errors
    handleInitializationError(error) {
        const errorMessage = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(20, 20, 20, 0.95);
                color: white;
                padding: 40px;
                border-radius: 15px;
                text-align: center;
                font-family: 'Arial', sans-serif;
                max-width: 500px;
                z-index: 10000;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
            ">
                <h2 style="color: #ff6b35; margin-bottom: 20px;">🚀 Houston, We Have a Problem!</h2>
                <p style="margin-bottom: 20px; line-height: 1.6;">
                    The 3D Solar System Explorer couldn't launch properly.
                </p>
                <p style="margin-bottom: 30px; font-size: 14px; color: #ccc;">
                    Error: ${error.message}
                </p>
                <div style="margin-bottom: 20px;">
                    <h3 style="color: #ffd700; margin-bottom: 10px;">Troubleshooting:</h3>
                    <ul style="text-align: left; color: #ddd; font-size: 14px; line-height: 1.5;">
                        <li>• Update your browser to the latest version</li>
                        <li>• Enable hardware acceleration in browser settings</li>
                        <li>• Update your graphics drivers</li>
                        <li>• Close other tabs to free up memory</li>
                        <li>• Try refreshing the page</li>
                    </ul>
                </div>
                <button onclick="location.reload()" style="
                    background: linear-gradient(45deg, #ffd700, #ff6b35);
                    color: #000;
                    border: none;
                    padding: 12px 24px;
                    border-radius: 25px;
                    cursor: pointer;
                    font-size: 16px;
                    font-weight: bold;
                    margin-right: 10px;
                    transition: transform 0.2s ease;
                " onmouseover="this.style.transform='translateY(-2px)'" 
                   onmouseout="this.style.transform='translateY(0)'">
                    🔄 Try Again
                </button>
                <button onclick="window.open('https://get.webgl.org/', '_blank')" style="
                    background: rgba(255, 255, 255, 0.1);
                    color: #fff;
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    padding: 12px 24px;
                    border-radius: 25px;
                    cursor: pointer;
                    font-size: 16px;
                    transition: background 0.2s ease;
                " onmouseover="this.style.background='rgba(255, 255, 255, 0.2)'" 
                   onmouseout="this.style.background='rgba(255, 255, 255, 0.1)'">
                    ℹ️ WebGL Info
                </button>
            </div>
        `;
        
        // Hide loading screen and show error
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.innerHTML = errorMessage;
        } else {
            document.body.innerHTML = errorMessage;
        }
    }
    
    // Utility function for delays
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // Get application info
    getInfo() {
        return {
            version: '1.0.0',
            initialized: this.initialized,
            running: this.isRunning,
            loadingComplete: this.loadingComplete,
            webglVersion: RendererSetup.getWebGLVersion(),
            performance: this.sceneManager ? this.sceneManager.performanceMonitor.getStats() : null,
            sceneStats: this.sceneManager ? this.sceneManager.getSceneStats() : null
        };
    }
    
    // Resize handler
    handleResize() {
        if (this.sceneManager && this.sceneManager.renderer) {
            const width = window.innerWidth;
            const height = window.innerHeight;
            
            this.sceneManager.renderer.setSize(width, height);
            this.sceneManager.camera.aspect = width / height;
            this.sceneManager.camera.updateProjectionMatrix();
        }
    }
    
    // Dispose of all resources
    dispose() {
        // Stop animation
        this.stop();
        
        // Dispose systems
        if (this.interactionSystem) {
            this.interactionSystem.dispose();
        }
        
        if (this.uiManager) {
            this.uiManager.dispose();
        }
        
        if (this.sceneManager) {
            this.sceneManager.dispose();
        }
        
        // Clear state
        this.initialized = false;
        this.loadingComplete = false;
        
        console.log('Solar System Explorer disposed');
    }
}

// Application initialization
let solarSystemApp = null;

// Wait for OrbitControls to be available
function waitForOrbitControls() {
    return new Promise((resolve) => {
        const checkControls = () => {
            if (typeof THREE !== 'undefined' && THREE.OrbitControls) {
                console.log('✅ OrbitControls ready!');
                resolve();
            } else {
                console.log('⏳ Waiting for OrbitControls...');
                setTimeout(checkControls, 100);
            }
        };
        checkControls();
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Wait for OrbitControls to be available
        await waitForOrbitControls();
        
        solarSystemApp = new SolarSystemExplorer();
        await solarSystemApp.init();
        
        // Set up global resize handler
        window.addEventListener('resize', () => {
            if (solarSystemApp) {
                solarSystemApp.handleResize();
            }
        });
        
        // Set up page visibility handler (pause when tab is not visible)
        // Visibility change handling removed for real-time simulation
        // Real-time simulation continues regardless of tab visibility
        
        // Set up error handling
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
        });
        
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
        });
        
    } catch (error) {
        console.error('Failed to initialize application:', error);
    }
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (solarSystemApp) {
        solarSystemApp.dispose();
    }
});

// Expose app to global scope for debugging
window.SolarSystemApp = solarSystemApp;