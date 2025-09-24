// Interaction System - Handles user interactions with the 3D scene
class InteractionSystem {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        this.domElement = sceneManager.renderer.domElement;
        
        // Interaction state
        this.isInteracting = false;
        this.lastInteractionTime = 0;
        
        // Mouse/touch tracking
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        
        // Touch support
        this.touches = new Map();
        this.lastTouchDistance = 0;
        
        // Interaction callbacks
        this.callbacks = {
            onPlanetClick: null,
            onPlanetHover: null,
            onBackgroundClick: null
        };
        
        // Hover state
        this.hoveredObject = null;
        this.hoverStartTime = 0;
        
        // Double-click detection
        this.lastClickTime = 0;
        this.doubleClickThreshold = 500; // ms
        
        // Initialize interactions
        this.init();
    }
    
    // Initialize interaction system
    init() {
        this.setupEventListeners();
        console.log('Interaction system initialized');
    }
    
    // Set up event listeners
    setupEventListeners() {
        // Mouse events
        this.domElement.addEventListener('click', this.handleClick.bind(this), false);
        this.domElement.addEventListener('mousemove', this.handleMouseMove.bind(this), false);
        this.domElement.addEventListener('mousedown', this.handleMouseDown.bind(this), false);
        this.domElement.addEventListener('mouseup', this.handleMouseUp.bind(this), false);
        this.domElement.addEventListener('wheel', this.handleWheel.bind(this), false);
        
        // Touch events for mobile
        this.domElement.addEventListener('touchstart', this.handleTouchStart.bind(this), false);
        this.domElement.addEventListener('touchmove', this.handleTouchMove.bind(this), false);
        this.domElement.addEventListener('touchend', this.handleTouchEnd.bind(this), false);
        
        // Keyboard events
        window.addEventListener('keydown', this.handleKeyDown.bind(this), false);
        
        // Prevent context menu on right-click
        this.domElement.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        }, false);
        
        // Cursor management
        this.domElement.style.cursor = 'grab';
    }
    
    // Handle mouse click
    handleClick(event) {
        event.preventDefault();
        
        const currentTime = performance.now();
        const isDoubleClick = currentTime - this.lastClickTime < this.doubleClickThreshold;
        this.lastClickTime = currentTime;
        
        // Update mouse coordinates
        this.updateMouseCoordinates(event);
        
        // Raycast to find intersected objects
        const intersectedObject = this.getIntersectedObject();
        
        if (intersectedObject) {
            const planetName = this.getPlanetNameFromObject(intersectedObject);
            
            if (planetName) {
                // Planet clicked
                this.handlePlanetClick(planetName, isDoubleClick);
            }
        } else {
            // Background clicked
            this.handleBackgroundClick(isDoubleClick);
        }
    }
    
    // Handle mouse movement
    handleMouseMove(event) {
        event.preventDefault();
        
        // Update mouse coordinates
        this.updateMouseCoordinates(event);
        
        // Handle hover effects
        this.handleHover();
        
        // Update cursor based on interaction state
        this.updateCursor();
    }
    
    // Handle mouse down
    handleMouseDown(event) {
        this.isInteracting = true;
        this.lastInteractionTime = performance.now();
        this.domElement.style.cursor = 'grabbing';
    }
    
    // Handle mouse up
    handleMouseUp(event) {
        this.isInteracting = false;
        this.updateCursor();
    }
    
    // Handle mouse wheel
    handleWheel(event) {
        // Wheel events are handled by camera controls
        // This is just for tracking interaction state
        this.isInteracting = true;
        this.lastInteractionTime = performance.now();
        
        setTimeout(() => {
            this.isInteracting = false;
        }, 100);
    }
    
    // Handle touch start
    handleTouchStart(event) {
        event.preventDefault();
        
        this.isInteracting = true;
        this.lastInteractionTime = performance.now();
        
        // Track touches
        for (let i = 0; i < event.touches.length; i++) {
            const touch = event.touches[i];
            this.touches.set(touch.identifier, {
                x: touch.clientX,
                y: touch.clientY,
                startTime: performance.now()
            });
        }
        
        // Handle pinch gesture
        if (event.touches.length === 2) {
            const touch1 = event.touches[0];
            const touch2 = event.touches[1];
            this.lastTouchDistance = this.getTouchDistance(touch1, touch2);
        }
    }
    
    // Handle touch move
    handleTouchMove(event) {
        event.preventDefault();
        
        // Update touch positions
        for (let i = 0; i < event.touches.length; i++) {
            const touch = event.touches[i];
            if (this.touches.has(touch.identifier)) {
                this.touches.set(touch.identifier, {
                    ...this.touches.get(touch.identifier),
                    x: touch.clientX,
                    y: touch.clientY
                });
            }
        }
        
        // Handle pinch zoom
        if (event.touches.length === 2) {
            const touch1 = event.touches[0];
            const touch2 = event.touches[1];
            const currentDistance = this.getTouchDistance(touch1, touch2);
            
            // This would be handled by camera controls, but we track it for interaction state
            this.lastTouchDistance = currentDistance;
        }
    }
    
    // Handle touch end
    handleTouchEnd(event) {
        event.preventDefault();
        
        // Handle tap (touch equivalent of click)
        if (event.changedTouches.length === 1) {
            const touch = event.changedTouches[0];
            const touchData = this.touches.get(touch.identifier);
            
            if (touchData) {
                const touchDuration = performance.now() - touchData.startTime;
                const touchDistance = Math.sqrt(
                    Math.pow(touch.clientX - touchData.x, 2) +
                    Math.pow(touch.clientY - touchData.y, 2)
                );
                
                // Consider it a tap if it was short and didn't move much
                if (touchDuration < 300 && touchDistance < 10) {
                    this.handleTouchTap(touch);
                }
            }
        }
        
        // Remove ended touches
        for (let i = 0; i < event.changedTouches.length; i++) {
            const touch = event.changedTouches[i];
            this.touches.delete(touch.identifier);
        }
        
        // Update interaction state
        if (this.touches.size === 0) {
            this.isInteracting = false;
        }
    }
    
    // Handle touch tap (mobile click equivalent)
    handleTouchTap(touch) {
        // Convert touch to mouse coordinates
        this.mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
        
        // Find intersected object
        const intersectedObject = this.getIntersectedObject();
        
        if (intersectedObject) {
            const planetName = this.getPlanetNameFromObject(intersectedObject);
            if (planetName) {
                this.handlePlanetClick(planetName, false);
            }
        } else {
            this.handleBackgroundClick(false);
        }
    }
    
    // Handle keyboard input
    handleKeyDown(event) {
        // Skip if typing in an input field
        if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
            return;
        }
        
        switch (event.key.toLowerCase()) {
            case 'escape':
                // Deselect current planet
                this.sceneManager.selectPlanet(null);
                break;
                
            case 'h':
                // Toggle help/instructions
                this.toggleInstructions();
                break;
                
            case 'f':
                // Toggle fullscreen
                this.toggleFullscreen();
                break;
                
            case 'p':
                // Toggle performance monitor
                if (this.sceneManager.performanceMonitor) {
                    this.sceneManager.performanceMonitor.toggleOverlay();
                }
                break;
                
            // Number keys for planet selection
            case '1': case '2': case '3': case '4':
            case '5': case '6': case '7': case '8':
                const planetIndex = parseInt(event.key) - 1;
                const planets = PLANETARY_DATA.planets;
                if (planetIndex < planets.length) {
                    const planetName = planets[planetIndex].name.toLowerCase();
                    this.sceneManager.selectPlanet(planetName);
                }
                break;
        }
    }
    
    // Update mouse coordinates from event
    updateMouseCoordinates(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
    
    // Get intersected object using raycasting
    getIntersectedObject() {
        this.raycaster.setFromCamera(this.mouse, this.sceneManager.camera);
        
        // Get all celestial body meshes
        const intersectableObjects = [];
        this.sceneManager.celestialBodies.forEach((body) => {
            const mesh = body.getMesh();
            if (mesh && mesh.visible) {
                intersectableObjects.push(mesh);
            }
        });
        
        const intersects = this.raycaster.intersectObjects(intersectableObjects);
        
        return intersects.length > 0 ? intersects[0].object : null;
    }
    
    // Get planet name from Three.js object
    getPlanetNameFromObject(object) {
        if (object.userData && object.userData.name) {
            return object.userData.name.toLowerCase();
        }
        
        // Look for celestial body in userData
        if (object.userData && object.userData.celestialBody) {
            return object.userData.celestialBody.data.name.toLowerCase();
        }
        
        return null;
    }
    
    // Handle planet click
    handlePlanetClick(planetName, isDoubleClick) {
        console.log(`Planet clicked: ${planetName}${isDoubleClick ? ' (double-click)' : ''}`);
        
        // Select the planet
        this.sceneManager.selectPlanet(planetName);
        
        // If double-click, focus closely on the planet
        if (isDoubleClick) {
            const celestialBody = this.sceneManager.celestialBodies.get(planetName);
            if (celestialBody) {
                const mesh = celestialBody.getMesh();
                this.sceneManager.cameraController.focusOnObject(mesh, celestialBody.getRadius() * 5);
            }
        }
        
        // Trigger callback
        if (this.callbacks.onPlanetClick) {
            this.callbacks.onPlanetClick(planetName, isDoubleClick);
        }
        
        // Highlight the planet
        const celestialBody = this.sceneManager.celestialBodies.get(planetName);
        if (celestialBody) {
            celestialBody.highlight();
        }
    }
    
    // Handle background click
    handleBackgroundClick(isDoubleClick) {
        console.log('Background clicked');
        
        // Deselect current planet
        this.sceneManager.selectPlanet(null);
        
        // If double-click, reset camera view
        if (isDoubleClick) {
            this.sceneManager.cameraController.resetToOverview();
        }
        
        // Trigger callback
        if (this.callbacks.onBackgroundClick) {
            this.callbacks.onBackgroundClick(isDoubleClick);
        }
    }
    
    // Handle hover effects
    handleHover() {
        const intersectedObject = this.getIntersectedObject();
        const planetName = intersectedObject ? this.getPlanetNameFromObject(intersectedObject) : null;
        
        // Handle hover state changes
        if (planetName !== this.hoveredObject) {
            // Stop hovering previous object
            if (this.hoveredObject) {
                this.handleHoverEnd(this.hoveredObject);
            }
            
            // Start hovering new object
            if (planetName) {
                this.handleHoverStart(planetName);
            }
            
            this.hoveredObject = planetName;
            this.hoverStartTime = performance.now();
        }
        
        // Trigger hover callback
        if (this.callbacks.onPlanetHover && planetName) {
            this.callbacks.onPlanetHover(planetName, performance.now() - this.hoverStartTime);
        }
    }
    
    // Handle hover start
    handleHoverStart(planetName) {
        // Add subtle highlight effect
        const celestialBody = this.sceneManager.celestialBodies.get(planetName);
        if (celestialBody && celestialBody.material) {
            celestialBody.material.emissive = new THREE.Color(0x111111);
            celestialBody.material.emissiveIntensity = 0.1;
        }
    }
    
    // Handle hover end
    handleHoverEnd(planetName) {
        // Remove highlight effect (unless selected)
        const celestialBody = this.sceneManager.celestialBodies.get(planetName);
        if (celestialBody && celestialBody.material && !celestialBody.isSelected) {
            celestialBody.material.emissive = new THREE.Color(0x000000);
            celestialBody.material.emissiveIntensity = 0;
        }
    }
    
    // Update cursor based on interaction state
    updateCursor() {
        if (this.isInteracting) {
            this.domElement.style.cursor = 'grabbing';
        } else if (this.hoveredObject) {
            this.domElement.style.cursor = 'pointer';
        } else {
            this.domElement.style.cursor = 'grab';
        }
    }
    
    // Calculate distance between two touches
    getTouchDistance(touch1, touch2) {
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    // Toggle instructions panel
    toggleInstructions() {
        const instructionsPanel = document.getElementById('instructions');
        if (instructionsPanel) {
            instructionsPanel.style.display = 
                instructionsPanel.style.display === 'none' ? 'block' : 'none';
        }
    }
    
    // Toggle fullscreen mode
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.warn('Could not enter fullscreen:', err);
            });
        } else {
            document.exitFullscreen().catch(err => {
                console.warn('Could not exit fullscreen:', err);
            });
        }
    }
    
    // Set interaction callbacks
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }
    
    // Get interaction state
    getInteractionState() {
        return {
            isInteracting: this.isInteracting,
            hoveredObject: this.hoveredObject,
            lastInteractionTime: this.lastInteractionTime,
            activeTouches: this.touches.size
        };
    }
    
    // Enable/disable interactions
    setEnabled(enabled) {
        this.domElement.style.pointerEvents = enabled ? 'auto' : 'none';
    }
    
    // Dispose of interaction system
    dispose() {
        // Remove event listeners
        this.domElement.removeEventListener('click', this.handleClick.bind(this));
        this.domElement.removeEventListener('mousemove', this.handleMouseMove.bind(this));
        this.domElement.removeEventListener('mousedown', this.handleMouseDown.bind(this));
        this.domElement.removeEventListener('mouseup', this.handleMouseUp.bind(this));
        this.domElement.removeEventListener('wheel', this.handleWheel.bind(this));
        
        this.domElement.removeEventListener('touchstart', this.handleTouchStart.bind(this));
        this.domElement.removeEventListener('touchmove', this.handleTouchMove.bind(this));
        this.domElement.removeEventListener('touchend', this.handleTouchEnd.bind(this));
        
        window.removeEventListener('keydown', this.handleKeyDown.bind(this));
        
        // Clear state
        this.touches.clear();
        this.hoveredObject = null;
        
        console.log('Interaction system disposed');
    }
}