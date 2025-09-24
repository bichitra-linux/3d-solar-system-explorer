// Scene Manager - Central hub for managing the 3D scene
class SceneManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.cameraController = null;
        this.performanceMonitor = null;
        this.textureLoader = null;
        
        // Scene objects
        this.celestialBodies = new Map();
        this.orbitSystems = new Map();
        this.starfield = null;
        
        // Lighting
        this.lights = [];
        
        // Animation properties (real-time simulation)
        this.currentTime = 0;
        this.deltaTime = 0;
        this.lastTime = 0;
        
        // Scene settings
        this.showOrbits = true;
        this.selectedPlanet = null;
        this.showNames = false;
        
        // Initialize scene
        this.init();
    }
    
    // Initialize the scene
    init() {
        // Create main scene
        this.scene = new THREE.Scene();
        this.scene.fog = null; // No fog in space
        
        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75, // FOV
            window.innerWidth / window.innerHeight, // Aspect ratio
            0.1, // Near clipping plane
            10000 // Far clipping plane
        );
        
        // Initialize renderer
        const canvas = document.getElementById('three-canvas');
        const rendererSetup = new RendererSetup(canvas);
        this.renderer = rendererSetup.init();
        
        // Initialize camera controller
        console.log('About to instantiate CameraController. Available?', typeof CameraController);
        if (typeof CameraController === 'undefined') {
            console.error('CameraController is not defined! Check script loading order.');
            throw new Error('CameraController is not defined');
        }
        this.cameraController = new CameraController(this.camera, canvas);
        
        // Initialize performance monitor
        this.performanceMonitor = new PerformanceMonitor();
        this.performanceMonitor.startMonitoring();
        
        // Initialize texture loader
        this.textureLoader = new TextureLoader();
        
        // Set up lighting
        this.setupLighting();
        
        // Set up event listeners
        this.setupEventListeners();
        
        console.log('Scene Manager initialized');
        console.log(`🕐 Simulation Speed: 1 real minute = ${(CONSTANTS.TIME_SCALE * 60) / 86400} simulated days`);
        console.log('⏱️ All planetary speeds are now astronomically accurate!');
    }
    
    // Set up lighting system
    setupLighting() {
        // Sun light (point light at origin)
        const sunLight = new THREE.PointLight(0xFFFFFF, 2, 0, 2);
        sunLight.position.set(0, 0, 0);
        sunLight.castShadow = false; // Disabled for performance
        this.scene.add(sunLight);
        this.lights.push(sunLight);
        
        // Ambient light for visibility
        const ambientLight = new THREE.AmbientLight(0x404040, 0.1);
        this.scene.add(ambientLight);
        this.lights.push(ambientLight);
        
        // Add subtle directional light for better planet visibility
        const directionalLight = new THREE.DirectionalLight(0xFFFFFF, 0.5);
        directionalLight.position.set(1, 1, 0.5).normalize();
        this.scene.add(directionalLight);
        this.lights.push(directionalLight);
    }
    
    // Set up event listeners
    setupEventListeners() {
        // Performance monitoring callbacks
        this.performanceMonitor.setCallbacks({
            onLowPerformance: (fps) => {
                console.warn(`Low performance detected: ${fps} FPS`);
                this.optimizeForPerformance();
            },
            onPerformanceRestore: (fps) => {
                console.log(`Performance restored: ${fps} FPS`);
            }
        });
        
        // Camera events
        window.addEventListener('camera-change', this.handleCameraChange.bind(this));
        
        // Space key functionality removed for real-time simulation
    }
    
    // Handle camera changes
    handleCameraChange(event) {
        // Update LOD based on camera distance
        this.updateLevelOfDetail();
    }
    
    // Create solar system objects
    async createSolarSystem() {
        try {
            // Create starfield background
            await this.createStarfield();
            
            // Create the Sun
            await this.createSun();
            
            // Create planets
            await this.createPlanets();
            
            // Create dwarf planets (temporarily disabled to fix Mercury orbit issue)
            // await this.createDwarfPlanets();
            
        console.log('Solar system created successfully');
        
    } catch (error) {
        console.error('Failed to create solar system:', error);
    }
}

// Reset camera to overview position focusing on the Sun
resetCameraToOverview() {
    if (this.cameraController) {
        console.log('Resetting camera to overview position');
        this.cameraController.resetToOverview();
    }
}    // Create starfield background
    async createStarfield() {
        this.starfield = new Starfield();
        await this.starfield.create(this.textureLoader);
        this.scene.add(this.starfield.getMesh());
        
        // Add Milky Way background if created
        if (this.starfield.milkyWayMesh) {
            this.scene.add(this.starfield.milkyWayMesh);
        }
    }
    
    // Create the Sun
    async createSun() {
        const sunData = PLANETARY_DATA.sun;
        const sun = new CelestialBody(sunData, this.textureLoader);
        await sun.create();
        
        this.scene.add(sun.getMesh());
        this.celestialBodies.set('sun', sun);
    }
    
    // Create planets and their moons
    async createPlanets() {
        for (const planetData of PLANETARY_DATA.planets) {
            // Create planet
            const planet = new CelestialBody(planetData, this.textureLoader);
            await planet.create();
            
            this.scene.add(planet.getMesh());
            this.celestialBodies.set(planetData.name.toLowerCase(), planet);
            
            // Create orbit system
            const orbitSystem = new OrbitSystem(planetData);
            orbitSystem.create();
            this.scene.add(orbitSystem.getMesh());
            this.orbitSystems.set(planetData.name.toLowerCase(), orbitSystem);
            
            // Create moons
            if (planetData.moons && planetData.moons.length > 0) {
                for (const moonData of planetData.moons) {
                    const moon = new CelestialBody(moonData, this.textureLoader);
                    await moon.create();
                    
                    // Moons orbit their parent planet (don't add to scene - they're children of planets)
                    moon.setParent(planet.getMesh());
                    this.celestialBodies.set(`${planetData.name.toLowerCase()}-${moonData.name.toLowerCase()}`, moon);
                }
            }
        }
    }
    
    // Update scene (call in animation loop)
    update(currentTime) {
        // Calculate delta time
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Update time in real-time (no acceleration)
        this.currentTime += this.deltaTime * CONSTANTS.TIME_SCALE / 1000; // Convert milliseconds to seconds
        
        // Update camera controls
        this.cameraController.update(this.deltaTime);
        
        // Update celestial bodies
        this.updateCelestialBodies();
        
        // Update performance monitor
        this.performanceMonitor.update(this.renderer);
        
        // Update level of detail
        if (this.deltaTime > 100) { // Only update LOD occasionally
            this.updateLevelOfDetail();
        }
    }
    
    // Update all celestial bodies
    updateCelestialBodies() {
        this.celestialBodies.forEach((body, name) => {
            if (name !== 'sun') {
                body.update(this.currentTime, this.camera);
            } else {
                // Sun only rotates
                body.rotate(this.currentTime);
            }
        });
    }
    
    // Update level of detail based on camera distance
    updateLevelOfDetail() {
        this.celestialBodies.forEach((body) => {
            body.updateLOD(this.camera);
        });
    }
    
    // Render the scene
    render() {
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
    
    // Time control methods removed for real-time simulation
    
    // Toggle orbit visibility
    toggleOrbits() {
        this.showOrbits = !this.showOrbits;
        
        this.orbitSystems.forEach((orbitSystem) => {
            orbitSystem.setVisible(this.showOrbits);
        });
        
        return this.showOrbits;
    }
    
    // Select a planet
    selectPlanet(planetName) {
        // Deselect previous planet
        if (this.selectedPlanet) {
            const previousPlanet = this.celestialBodies.get(this.selectedPlanet);
            if (previousPlanet) {
                previousPlanet.setSelected(false);
            }
            
            const previousOrbit = this.orbitSystems.get(this.selectedPlanet);
            if (previousOrbit) {
                previousOrbit.setSelected(false);
            }
        }
        
        // Select new planet
        this.selectedPlanet = planetName;
        
        if (planetName) {
            const planet = this.celestialBodies.get(planetName);
            if (planet) {
                planet.setSelected(true);
                
                // Focus camera on planet
                this.cameraController.focusOnObject(planet.getMesh());
            }
            
            const orbit = this.orbitSystems.get(planetName);
            if (orbit) {
                orbit.setSelected(true);
            }
        }
        
        // Dispatch event for UI update
        window.dispatchEvent(new CustomEvent('planet-selected', {
            detail: { planetName: planetName }
        }));
    }
    
    // Get planet by screen coordinates (for clicking)
    getPlanetAtScreenCoords(x, y) {
        const mouse = new THREE.Vector2();
        mouse.x = (x / window.innerWidth) * 2 - 1;
        mouse.y = -(y / window.innerHeight) * 2 + 1;
        
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, this.camera);
        
        const intersectableObjects = [];
        this.celestialBodies.forEach((body) => {
            const mesh = body.getMesh();
            if (mesh && mesh.visible) {
                intersectableObjects.push(mesh);
            }
        });
        
        const intersects = raycaster.intersectObjects(intersectableObjects);
        
        if (intersects.length > 0) {
            const intersectedObject = intersects[0].object;
            
            // Find which celestial body this mesh belongs to
            for (const [name, body] of this.celestialBodies) {
                if (body.getMesh() === intersectedObject) {
                    return name;
                }
            }
        }
        
        return null;
    }
    
    // Optimize for performance
    optimizeForPerformance() {
        // Reduce geometry detail
        this.celestialBodies.forEach((body) => {
            body.setLowQuality(true);
        });
        
        // Disable some visual effects
        this.orbitSystems.forEach((orbit) => {
            orbit.setSimplified(true);
        });
        
        console.log('Performance optimization applied');
    }
    
    // Get scene statistics
    getSceneStats() {
        return {
            celestialBodies: this.celestialBodies.size,
            orbitSystems: this.orbitSystems.size,
            lights: this.lights.length,
            currentTime: this.currentTime,
            showOrbits: this.showOrbits,
            selectedPlanet: this.selectedPlanet
        };
    }
    
    // Dispose of all resources
    dispose() {
        // Dispose celestial bodies
        this.celestialBodies.forEach((body) => {
            body.dispose();
        });
        this.celestialBodies.clear();
        
        // Dispose orbit systems
        this.orbitSystems.forEach((orbit) => {
            orbit.dispose();
        });
        this.orbitSystems.clear();
        
        // Dispose starfield
        if (this.starfield) {
            this.starfield.dispose();
        }
        
        // Dispose camera controller
        if (this.cameraController) {
            this.cameraController.dispose();
        }
        
        // Dispose texture loader
        if (this.textureLoader) {
            this.textureLoader.clearCache();
        }
        
        // Clear scene
        if (this.scene) {
            this.scene.clear();
        }
        
        // Dispose renderer
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        console.log('Scene Manager disposed');
    }
    
    togglePlanetNames(show) {
        this.showNames = show;
        // This would be implemented to show/hide planet name labels
        // For now, we'll just log the toggle
        console.log(`Planet names ${show ? 'shown' : 'hidden'}`);
    }
}