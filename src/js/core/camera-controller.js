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
            case 'r':
                this.resetToOverview();
                break;
            case 'a':
                this.toggleAutoRotate();
                break;
            case ' ':
                event.preventDefault();
                // Pause/play functionality can be handled by the main app
                window.dispatchEvent(new CustomEvent('space-pressed'));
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
        this.setCameraPreset('overview');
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
    
    // Dispose of resources
    dispose() {
        if (this.controls) {
            this.controls.dispose();
            this.controls = null;
        }
        
        window.removeEventListener('renderer-resize', this.handleResize.bind(this));
        window.removeEventListener('keydown', this.handleKeyboard.bind(this));
    }
}