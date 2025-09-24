// Camera Controller for 3D Solar System Navigation
class CameraController {
    constructor(camera, domElement) {
        this.camera = camera;
        this.domElement = domElement;
        this.controls = null;
        
        // Camera states
        this.isAutoRotating = false;
        this.autoRotateSpeed = 0.5;
        
        // Camera presets
        this.presets = {
            overview: { position: { x: 0, y: 300, z: 500 }, target: { x: 0, y: 0, z: 0 } },
            innerPlanets: { position: { x: 0, y: 100, z: 200 }, target: { x: 0, y: 0, z: 0 } },
            outerPlanets: { position: { x: 0, y: 500, z: 1000 }, target: { x: 0, y: 0, z: 0 } },
            sun: { position: { x: 50, y: 50, z: 100 }, target: { x: 0, y: 0, z: 0 } }
        };
        
        // Animation properties
        this.isAnimating = false;
        this.animationDuration = 2000; // ms
        
        // Initialize controls
        this.init();
        
        // Debug: Check if method exists
        console.log('🔍 animateToPosition method exists:', typeof this.animateToPosition === 'function');
    }
    
    // Initialize camera controls
    init() {
        // Set up OrbitControls
        this.controls = new THREE.OrbitControls(this.camera, this.domElement);
        this.configureControls();
        
        // Set initial camera position
        this.resetToOverview();
        
        // Set up event listeners
        this.setupEventListeners();
        
        console.log('Camera controller initialized');
        console.log('CameraController class loaded successfully!');
    }
    
    // Configure OrbitControls settings
    configureControls() {
        if (!this.controls) return;
        
        // Control settings
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        
        // Distance constraints
        this.controls.minDistance = CONSTANTS.MIN_CAMERA_DISTANCE;
        this.controls.maxDistance = CONSTANTS.MAX_CAMERA_DISTANCE;
        
        // Vertical angle constraints
        this.controls.maxPolarAngle = Math.PI; // Allow full vertical rotation
        this.controls.minPolarAngle = 0;
        
        // Rotation settings
        this.controls.rotateSpeed = 0.5;
        this.controls.zoomSpeed = 1.0;
        this.controls.panSpeed = 0.8;
        
        // Auto-rotate settings (initially disabled)
        this.controls.autoRotate = false;
        this.controls.autoRotateSpeed = this.autoRotateSpeed;
        
        // Enable all controls
        this.controls.enableRotate = true;
        this.controls.enableZoom = true;
        this.controls.enablePan = true;
    }
    
    // Set up event listeners
    setupEventListeners() {
        // Listen for renderer resize events
        window.addEventListener('renderer-resize', this.handleResize.bind(this));
        
        // Listen for control changes
        if (this.controls) {
            this.controls.addEventListener('change', this.handleControlChange.bind(this));
            this.controls.addEventListener('start', this.handleControlStart.bind(this));
            this.controls.addEventListener('end', this.handleControlEnd.bind(this));
        }
        
        // Keyboard shortcuts
        window.addEventListener('keydown', this.handleKeyboard.bind(this));
        
        // Mouse interaction for planet selection
        this.domElement.addEventListener('click', this.handleMouseClick.bind(this));
        this.domElement.addEventListener('mousemove', this.handleMouseMove.bind(this));
        
        // Raycasting for object selection
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredObject = null;
    }
    
    // Handle window resize
    handleResize(event) {
        const { width, height } = event.detail;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }
    
    // Handle control changes
    handleControlChange() {
        // Dispatch camera change event
        window.dispatchEvent(new CustomEvent('camera-change', {
            detail: {
                position: this.camera.position.clone(),
                target: this.controls.target.clone()
            }
        }));
    }
    
    // Handle control start (user starts interacting)
    handleControlStart() {
        // Disable auto-rotate when user interacts
        if (this.isAutoRotating) {
            this.controls.autoRotate = false;
        }
    }
    
    // Handle control end (user stops interacting)
    handleControlEnd() {
        // Re-enable auto-rotate if it was enabled
        if (this.isAutoRotating) {
            setTimeout(() => {
                this.controls.autoRotate = true;
            }, 2000); // Wait 2 seconds before resuming auto-rotate
        }
    }
    
    // Handle keyboard shortcuts
    handleKeyboard(event) {
        if (event.target.tagName === 'INPUT') return; // Don't interfere with inputs
        
        switch (event.key.toLowerCase()) {
            // Camera presets
            case '1':
                this.setCameraPreset('overview');
                break;
            case '2':
                this.setCameraPreset('innerPlanets');
                break;
            case '3':
                this.setCameraPreset('outerPlanets');
                break;
            case '0':
                this.setCameraPreset('sun');
                break;
                
            // Planet navigation shortcuts
            case 'q':
                this.focusOnPlanet('mercury');
                break;
            case 'w':
                this.focusOnPlanet('venus');
                break;
            case 'e':
                this.focusOnPlanet('earth');
                break;
            case 't':
                this.focusOnPlanet('mars');
                break;
            case 'y':
                this.focusOnPlanet('jupiter');
                break;
            case 'u':
                this.focusOnPlanet('saturn');
                break;
            case 'i':
                this.focusOnPlanet('uranus');
                break;
            case 'o':
                this.focusOnPlanet('neptune');
                break;
            case 'm':
                this.focusOnPlanet('earth-moon');
                break;
                
            // Camera controls
            case 'r':
                this.resetToOverview();
                break;
            case 'a':
                this.toggleAutoRotate();
                break;
            case 'f':
                this.toggleFollowMode();
                break;
            case 'h':
                this.showKeyboardHelp();
                break;
            case 'escape':
                this.hideKeyboardHelp();
                break;
            case ' ':
                event.preventDefault();
                // Space key functionality removed for real-time simulation
                break;
        }
    }
    
    // Update camera controls (call in animation loop)
    update(deltaTime) {
        if (this.controls) {
            this.controls.update();
        }
    }
    
    // Reset camera to overview position
    resetToOverview() {
        console.log('Resetting camera to overview - focusing on Sun at origin');
        this.setCameraPreset('overview');
        
        // Ensure the controls are properly targeting the Sun
        if (this.controls) {
            this.controls.target.set(0, 0, 0); // Explicitly target the Sun at origin
            this.controls.update();
        }
    }
    
    // Set camera to a preset position
    setCameraPreset(presetName, animate = true) {
        const preset = this.presets[presetName];
        if (!preset) {
            console.warn(`Camera preset '${presetName}' not found`);
            return;
        }
        
        if (animate && !this.isAnimating) {
            this.animateCameraTo(preset.position, preset.target);
        } else {
            this.setCameraPosition(preset.position, preset.target);
        }
    }
    
    // Set camera position and target immediately
    setCameraPosition(position, target) {
        this.camera.position.set(position.x, position.y, position.z);
        
        if (this.controls) {
            this.controls.target.set(target.x, target.y, target.z);
            this.controls.update();
        }
    }
    
    // Animate camera to position
    animateCameraTo(targetPosition, targetLookAt) {
        if (this.isAnimating) return;
        
        this.isAnimating = true;
        
        const startPosition = this.camera.position.clone();
        const startTarget = this.controls.target.clone();
        const endPosition = new THREE.Vector3(targetPosition.x, targetPosition.y, targetPosition.z);
        const endTarget = new THREE.Vector3(targetLookAt.x, targetLookAt.y, targetLookAt.z);
        
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / this.animationDuration, 1);
            
            // Use ease-in-out cubic for smooth animation
            const easedProgress = MathUtils.easeInOutCubic(progress);
            
            // Interpolate position
            this.camera.position.lerpVectors(startPosition, endPosition, easedProgress);
            
            // Interpolate target
            this.controls.target.lerpVectors(startTarget, endTarget, easedProgress);
            this.controls.update();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.isAnimating = false;
                
                // Dispatch animation complete event
                window.dispatchEvent(new CustomEvent('camera-animation-complete', {
                    detail: { position: endPosition, target: endTarget }
                }));
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    // Focus on a specific object
    focusOnObject(object, distance = null) {
        if (!object) return;
        
        const objectPosition = object.position.clone();
        const objectSize = this.getObjectSize(object);
        
        // Calculate appropriate distance based on object size
        const focusDistance = distance || Math.max(objectSize * 3, 10);
        
        // Calculate camera position
        const direction = this.camera.position.clone().sub(objectPosition).normalize();
        const cameraPosition = objectPosition.clone().add(direction.multiplyScalar(focusDistance));
        
        this.animateCameraTo(cameraPosition, objectPosition);
    }
    
    // Get object bounding sphere radius
    getObjectSize(object) {
        const box = new THREE.Box3().setFromObject(object);
        const sphere = new THREE.Sphere();
        box.getBoundingSphere(sphere);
        return sphere.radius;
    }
    
    // Toggle auto-rotate
    toggleAutoRotate() {
        this.isAutoRotating = !this.isAutoRotating;
        if (this.controls) {
            this.controls.autoRotate = this.isAutoRotating;
        }
        
        // Provide user feedback
        if (this.isAutoRotating) {
            console.log('🎥 Cinematic mode enabled - Camera will slowly rotate around the solar system');
        } else {
            console.log('🎮 Manual control restored - Use mouse to navigate freely');
        }
        
        // Dispatch event for UI update
        window.dispatchEvent(new CustomEvent('auto-rotate-toggle', {
            detail: { enabled: this.isAutoRotating }
        }));
        
        return this.isAutoRotating;
    }
    
    // Set auto-rotate speed
    setAutoRotateSpeed(speed) {
        this.autoRotateSpeed = speed;
        if (this.controls) {
            this.controls.autoRotateSpeed = speed;
        }
    }
    
    // Get camera information
    getCameraInfo() {
        return {
            position: this.camera.position.clone(),
            target: this.controls ? this.controls.target.clone() : new THREE.Vector3(),
            distance: this.controls ? this.controls.getDistance() : 0,
            isAutoRotating: this.isAutoRotating,
            isAnimating: this.isAnimating
        };
    }
    
    // Save current camera state
    saveCameraState() {
        return {
            position: this.camera.position.clone(),
            target: this.controls.target.clone(),
            zoom: this.camera.zoom,
            fov: this.camera.fov
        };
    }
    
    // Restore camera state
    restoreCameraState(state, animate = false) {
        if (animate) {
            this.animateCameraTo(state.position, state.target);
        } else {
            this.setCameraPosition(state.position, state.target);
        }
        
        if (state.zoom !== undefined) {
            this.camera.zoom = state.zoom;
        }
        
        if (state.fov !== undefined) {
            this.camera.fov = state.fov;
            this.camera.updateProjectionMatrix();
        }
    }
    
    // Enable/disable controls
    setControlsEnabled(enabled) {
        if (!this.controls) return;
        
        this.controls.enabled = enabled;
    }
    
    // Handle mouse click for planet selection
    handleMouseClick(event) {
        if (this.isAnimating) return; // Don't interfere with camera animation
        
        // Calculate mouse position in normalized device coordinates
        const rect = this.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Update raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Get scene manager and check for intersections
        if (window.solarSystemApp && window.solarSystemApp.sceneManager) {
            const sceneManager = window.solarSystemApp.sceneManager;
            const intersectableObjects = [];
            
            // Add all celestial bodies to intersectable objects
            sceneManager.celestialBodies.forEach((body, name) => {
                if (body.getMesh()) {
                    const mesh = body.getMesh();
                    mesh.userData.bodyName = name;
                    mesh.userData.bodyData = body.getData();
                    intersectableObjects.push(mesh);
                }
            });
            
            const intersects = this.raycaster.intersectObjects(intersectableObjects);
            
            if (intersects.length > 0) {
                const selectedObject = intersects[0].object;
                const bodyName = selectedObject.userData.bodyName;
                
                console.log(`Selected: ${bodyName}`);
                
                // Trigger planet selection event
                window.dispatchEvent(new CustomEvent('planet-selected', { 
                    detail: { planetName: bodyName } 
                }));
                
                // Focus camera on selected planet
                this.focusOnPlanet(bodyName);
            }
        }
    }
    
    // Handle mouse move for hover effects
    handleMouseMove(event) {
        // Calculate mouse position in normalized device coordinates
        const rect = this.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Update raycaster
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Get scene manager and check for intersections
        if (window.solarSystemApp && window.solarSystemApp.sceneManager) {
            const sceneManager = window.solarSystemApp.sceneManager;
            const intersectableObjects = [];
            
            // Add all celestial bodies to intersectable objects
            sceneManager.celestialBodies.forEach((body, name) => {
                if (body.getMesh()) {
                    const mesh = body.getMesh();
                    mesh.userData.bodyName = name;
                    intersectableObjects.push(mesh);
                }
            });
            
            const intersects = this.raycaster.intersectObjects(intersectableObjects);
            
            // Update cursor style
            if (intersects.length > 0) {
                this.domElement.style.cursor = 'pointer';
                const hoveredName = intersects[0].object.userData.bodyName;
                
                if (this.hoveredObject !== hoveredName) {
                    this.hoveredObject = hoveredName;
                    // Could add hover effects here (like glow, tooltip, etc.)
                    this.showHoverTooltip(hoveredName, event);
                }
            } else {
                this.domElement.style.cursor = 'default';
                if (this.hoveredObject) {
                    this.hoveredObject = null;
                    this.hideHoverTooltip();
                }
            }
        }
    }
    
    // Focus camera on a specific planet
    focusOnPlanet(planetName) {
        if (window.solarSystemApp && window.solarSystemApp.sceneManager) {
            const sceneManager = window.solarSystemApp.sceneManager;
            const planet = sceneManager.celestialBodies.get(planetName);
            
            if (planet && planet.getMesh()) {
                const planetMesh = planet.getMesh();
                const planetPosition = planetMesh.position.clone();
                const planetData = planet.getData();
                
                // Calculate appropriate camera distance based on planet size
                let distance = planetData.radius * CONSTANTS.PLANET_SCALE * 5;
                distance = Math.max(distance, 10); // Minimum distance
                distance = Math.min(distance, 200); // Maximum distance
                
                const cameraPosition = {
                    x: planetPosition.x + distance * 0.7,
                    y: planetPosition.y + distance * 0.5,
                    z: planetPosition.z + distance * 0.7
                };
                
                const target = {
                    x: planetPosition.x,
                    y: planetPosition.y,
                    z: planetPosition.z
                };
                
                this.animateCameraTo(cameraPosition, target);
            }
        }
    }
    
    // Show hover tooltip
    showHoverTooltip(planetName, event) {
        // Create or update tooltip
        let tooltip = document.getElementById('planet-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'planet-tooltip';
            tooltip.style.cssText = `
                position: fixed;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 8px 12px;
                border-radius: 4px;
                font-size: 12px;
                pointer-events: none;
                z-index: 1000;
                border: 1px solid #444;
            `;
            document.body.appendChild(tooltip);
        }
        
        // Update tooltip content and position
        const planetData = this.getPlanetDisplayName(planetName);
        tooltip.textContent = planetData;
        tooltip.style.left = (event.clientX + 10) + 'px';
        tooltip.style.top = (event.clientY - 30) + 'px';
        tooltip.style.display = 'block';
    }
    
    // Hide hover tooltip
    hideHoverTooltip() {
        const tooltip = document.getElementById('planet-tooltip');
        if (tooltip) {
            tooltip.style.display = 'none';
        }
    }
    
    // Get display name for planet
    getPlanetDisplayName(planetName) {
        const nameMap = {
            'sun': 'Sun ☀️',
            'mercury': 'Mercury 🪐',
            'venus': 'Venus ♀',
            'earth': 'Earth 🌍',
            'mars': 'Mars 🔴',
            'jupiter': 'Jupiter 🪐',
            'saturn': 'Saturn 🪐',
            'uranus': 'Uranus 🪐',
            'neptune': 'Neptune 🪐',
            'earth-moon': 'Moon 🌙'
        };
        
        return nameMap[planetName] || planetName.charAt(0).toUpperCase() + planetName.slice(1);
    }
    
    // Toggle follow mode for selected planet
    toggleFollowMode() {
        // This would follow a selected planet - implement if needed
        console.log('Follow mode toggle - feature can be implemented');
        
        // Dispatch event for UI to handle
        window.dispatchEvent(new CustomEvent('follow-mode-toggle'));
    }
    
    // Show keyboard shortcuts help
    showKeyboardHelp() {
        let helpModal = document.getElementById('keyboard-help-modal');
        
        if (!helpModal) {
            helpModal = document.createElement('div');
            helpModal.id = 'keyboard-help-modal';
            helpModal.innerHTML = `
                <div class="help-modal-overlay">
                    <div class="help-modal-content">
                        <h3>🚀 Interactive Controls</h3>
                        <div class="help-columns">
                            <div class="help-column">
                                <h4>🎯 Camera Presets</h4>
                                <p><kbd>1</kbd> Overview</p>
                                <p><kbd>2</kbd> Inner Planets</p>
                                <p><kbd>3</kbd> Outer Planets</p>
                                <p><kbd>0</kbd> Focus on Sun</p>
                                <p><kbd>R</kbd> Reset View</p>
                                
                                <h4>🎮 Navigation</h4>
                                <p><kbd>A</kbd> Auto Rotate</p>
                                <p><kbd>F</kbd> Follow Mode</p>
                                <p><kbd>H</kbd> Show/Hide Help</p>
                            </div>
                            <div class="help-column">
                                <h4>🪐 Planet Shortcuts</h4>
                                <p><kbd>Q</kbd> Mercury</p>
                                <p><kbd>W</kbd> Venus</p>
                                <p><kbd>E</kbd> Earth</p>
                                <p><kbd>T</kbd> Mars</p>
                                <p><kbd>Y</kbd> Jupiter</p>
                                <p><kbd>U</kbd> Saturn</p>
                                <p><kbd>I</kbd> Uranus</p>
                                <p><kbd>O</kbd> Neptune</p>
                                <p><kbd>M</kbd> Moon</p>
                                
                                <h4>🖱️ Mouse Controls</h4>
                                <p><strong>Click</strong> Select Planet</p>
                                <p><strong>Drag</strong> Rotate View</p>
                                <p><strong>Wheel</strong> Zoom</p>
                                <p><strong>Right Click + Drag</strong> Pan</p>
                            </div>
                        </div>
                        <div class="help-footer">
                            <p>Press <kbd>ESC</kbd> or click outside to close</p>
                        </div>
                    </div>
                </div>
            `;
            
            helpModal.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 2000;
                display: none;
            `;
            
            // Add CSS styles
            const style = document.createElement('style');
            style.textContent = `
                .help-modal-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.7);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    backdrop-filter: blur(5px);
                }
                
                .help-modal-content {
                    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f4c75 100%);
                    padding: 30px;
                    border-radius: 15px;
                    max-width: 600px;
                    max-height: 80vh;
                    overflow-y: auto;
                    border: 1px solid #444;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
                    color: white;
                }
                
                .help-modal-content h3 {
                    margin-top: 0;
                    text-align: center;
                    color: #ffd700;
                    font-size: 1.5em;
                }
                
                .help-columns {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 30px;
                    margin: 20px 0;
                }
                
                .help-column h4 {
                    color: #87ceeb;
                    margin-bottom: 10px;
                    border-bottom: 1px solid #444;
                    padding-bottom: 5px;
                }
                
                .help-column p {
                    margin: 5px 0;
                    display: flex;
                    align-items: center;
                }
                
                .help-modal-content kbd {
                    background: #333;
                    border: 1px solid #555;
                    border-radius: 4px;
                    padding: 2px 6px;
                    font-size: 0.9em;
                    font-weight: bold;
                    margin-right: 10px;
                    min-width: 20px;
                    text-align: center;
                    color: #ffd700;
                }
                
                .help-footer {
                    text-align: center;
                    margin-top: 20px;
                    padding-top: 15px;
                    border-top: 1px solid #444;
                    color: #aaa;
                    font-size: 0.9em;
                }
                
                @media (max-width: 600px) {
                    .help-columns {
                        grid-template-columns: 1fr;
                        gap: 20px;
                    }
                    .help-modal-content {
                        margin: 10px;
                        padding: 20px;
                    }
                }
            `;
            
            document.head.appendChild(style);
            document.body.appendChild(helpModal);
            
            // Click outside to close
            helpModal.addEventListener('click', (e) => {
                if (e.target === helpModal || e.target.classList.contains('help-modal-overlay')) {
                    this.hideKeyboardHelp();
                }
            });
        }
        
        helpModal.style.display = 'block';
    }
    
    // Hide keyboard shortcuts help
    hideKeyboardHelp() {
        const helpModal = document.getElementById('keyboard-help-modal');
        if (helpModal) {
            helpModal.style.display = 'none';
        }
    }
    
    // Dispose of resources
    dispose() {
        if (this.controls) {
            this.controls.dispose();
            this.controls = null;
        }
        
        window.removeEventListener('renderer-resize', this.handleResize.bind(this));
        window.removeEventListener('keydown', this.handleKeyboard.bind(this));
        this.domElement.removeEventListener('click', this.handleMouseClick.bind(this));
        this.domElement.removeEventListener('mousemove', this.handleMouseMove.bind(this));
        
        // Clean up tooltip
        const tooltip = document.getElementById('planet-tooltip');
        if (tooltip) {
            tooltip.remove();
        }
        
        // Clean up help modal
        const helpModal = document.getElementById('keyboard-help-modal');
        if (helpModal) {
            helpModal.remove();
        }
    }
    
    setCameraPreset(preset) {
        const presets = {
            overview: {
                position: { x: 0, y: 100, z: 200 },
                target: { x: 0, y: 0, z: 0 }
            },
            innerPlanets: {
                position: { x: 0, y: 40, z: 80 },
                target: { x: 0, y: 0, z: 0 }
            },
            outerPlanets: {
                position: { x: 0, y: 150, z: 300 },
                target: { x: 0, y: 0, z: 0 }
            }
        };
        
        const presetData = presets[preset];
        if (presetData) {
            this.animateToPosition(presetData.position, presetData.target);
        }
    }
    
    setFollowMode(enable) {
        this.followMode = enable;
        if (enable && this.focusedPlanet) {
            console.log(`Following ${this.focusedPlanet.name}...`);
        }
    }
    
    animateToPosition(targetPosition, targetLookAt, duration = 2000) {
        console.log('🎯 animateToPosition called with:', targetPosition, targetLookAt);
        // Store current position and target
        const startPosition = this.camera.position.clone();
        const startTarget = this.controls.target.clone();
        
        // Create target vectors
        const endPosition = new THREE.Vector3(targetPosition.x, targetPosition.y, targetPosition.z);
        const endTarget = new THREE.Vector3(targetLookAt.x, targetLookAt.y, targetLookAt.z);
        
        // Animation parameters
        const startTime = Date.now();
        
        const animateCamera = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function (ease-in-out)
            const eased = progress < 0.5 
                ? 2 * progress * progress 
                : 1 - Math.pow(-2 * progress + 2, 2) / 2;
            
            // Interpolate position
            this.camera.position.lerpVectors(startPosition, endPosition, eased);
            
            // Interpolate target
            const currentTarget = new THREE.Vector3().lerpVectors(startTarget, endTarget, eased);
            this.controls.target.copy(currentTarget);
            
            // Update controls
            this.controls.update();
            
            // Continue animation if not complete
            if (progress < 1) {
                requestAnimationFrame(animateCamera);
            } else {
                console.log('Camera animation completed');
            }
        };
        
        // Start the animation
        animateCamera();
    }
}

// Make sure CameraController is available globally for debugging
console.log('CameraController class defined!', CameraController);
window.CameraController = CameraController;