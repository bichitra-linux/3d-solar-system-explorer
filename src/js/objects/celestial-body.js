// Celestial Body - Represents planets, moons, and the sun
class CelestialBody {
    constructor(data, textureLoader) {
        this.data = data;
        this.textureLoader = textureLoader;
        
        // 3D objects
        this.mesh = null;
        this.atmosphereMesh = null;
        this.ringMesh = null;
        
        // Orbital properties
        this.orbitalRadius = data.distance * CONSTANTS.DISTANCE_SCALE;
        this.orbitalPeriod = data.orbitalPeriod || 0;
        this.rotationPeriod = data.rotationPeriod || 24;
        this.axialTilt = data.axialTilt || 0;
        this.eccentricity = data.eccentricity || 0;
        this.inclination = data.inclination || 0;
        
        // Visual properties - use different scaling for stars vs planets
        if (data.type === 'star') {
            this.radius = data.radius * CONSTANTS.SUN_SCALE;
        } else {
            this.radius = data.radius * CONSTANTS.PLANET_SCALE;
        }
        this.color = data.color;
        this.isSelected = false;
        this.isLowQuality = false;
        
        // Parent object (for moons)
        this.parent = null;
        
        // LOD (Level of Detail)
        this.currentLOD = CONSTANTS.LOD_SEGMENTS.HIGH;
        
        // Animation properties
        this.rotationSpeed = 0;
        this.orbitalSpeed = 0;
        
        this.calculateAnimationSpeeds();
    }
    
    // Calculate animation speeds based on real astronomical data
    calculateAnimationSpeeds() {
        // Rotation speed (radians per simulation time unit)
        // Note: Negative rotation periods indicate retrograde rotation (like Venus)
        if (this.rotationPeriod !== 0) {
            const rotationPeriodSeconds = Math.abs(this.rotationPeriod) * 3600; // Convert hours to seconds
            this.rotationSpeed = (2 * Math.PI) / rotationPeriodSeconds;
            
            // Reverse direction for retrograde rotation
            if (this.rotationPeriod < 0) {
                this.rotationSpeed = -this.rotationSpeed;
            }
        } else {
            this.rotationSpeed = 0;
        }
        
        // Orbital speed (radians per simulation time unit)
        if (this.orbitalPeriod > 0) {
            const orbitalPeriodSeconds = this.orbitalPeriod * 86400; // Convert days to seconds
            this.orbitalSpeed = (2 * Math.PI) / orbitalPeriodSeconds;
        } else {
            this.orbitalSpeed = 0;
        }
        
        // Debug logging with Earth comparisons for verification
        if (this.data.name) {
            const earthRotationSpeed = (2 * Math.PI) / (24 * 3600); // Earth's rotation: 24 hours
            const earthOrbitalSpeed = (2 * Math.PI) / (365.25 * 86400); // Earth's orbit: 365.25 days
            
            console.log(`${this.data.name} realistic timing:`, {
                rotationPeriod: this.rotationPeriod + ' hours',
                orbitalPeriod: this.orbitalPeriod + ' days',
                rotationVsEarth: this.rotationSpeed !== 0 ? (earthRotationSpeed / Math.abs(this.rotationSpeed)).toFixed(2) + 'x' : 'N/A',
                orbitalVsEarth: this.orbitalSpeed !== 0 ? (earthOrbitalSpeed / this.orbitalSpeed).toFixed(2) + 'x' : 'N/A',
                retrograde: this.rotationPeriod < 0 ? 'YES' : 'NO'
            });
        }
    }
    
    // Create the 3D mesh
    async create() {
        try {
            // Create main planet geometry
            const segments = this.isLowQuality ? 
                CONSTANTS.LOD_SEGMENTS.LOW : CONSTANTS.LOD_SEGMENTS.HIGH;
            
            const geometry = new THREE.SphereGeometry(this.radius, segments, segments);
            
            // Load textures
            let texture, nightTexture, cloudsTexture, normalMap, specularMap;
            
            if (this.data.texture && this.textureLoader) {
                try {
                    texture = await this.textureLoader.loadTexture(this.data.texture);
                    
                    // Load additional Earth textures if available
                    if (this.data.nightTexture) {
                        nightTexture = await this.textureLoader.loadTexture(this.data.nightTexture);
                    }
                    if (this.data.cloudsTexture) {
                        cloudsTexture = await this.textureLoader.loadTexture(this.data.cloudsTexture);
                    }
                    if (this.data.normalMap) {
                        normalMap = await this.textureLoader.loadTexture(this.data.normalMap);
                    }
                    if (this.data.specularMap) {
                        specularMap = await this.textureLoader.loadTexture(this.data.specularMap);
                    }
                } catch (error) {
                    console.warn(`Failed to load texture for ${this.data.name}, using procedural texture`);
                    texture = this.textureLoader.createProceduralTexture(this.data);
                }
            } else {
                texture = this.textureLoader.createProceduralTexture(this.data);
            }
            
            // Create material with enhanced textures
            const materialConfig = {
                map: texture,
                color: this.color
            };
            
            // Add normal map if available
            if (normalMap) {
                materialConfig.normalMap = normalMap;
            }
            
            // Add specular map if available
            if (specularMap) {
                materialConfig.specularMap = specularMap;
            }
            
            // Special handling for the Sun
            if (this.data.type === 'star') {
                // For the Sun, use MeshLambertMaterial which supports emissive properties
                materialConfig.emissive = new THREE.Color(this.color);
                materialConfig.emissiveIntensity = 0.5;
                this.material = new THREE.MeshLambertMaterial(materialConfig);
            } else {
                // Use MeshPhongMaterial for better lighting and texture support
                this.material = new THREE.MeshPhongMaterial(materialConfig);
            }
            
            // Create mesh
            this.mesh = new THREE.Mesh(geometry, this.material);
            this.mesh.userData = {
                celestialBody: this,
                name: this.data.name,
                type: this.data.type || 'planet',
                isAdaptive: true
            };
            
            // Apply axial tilt
            if (this.axialTilt) {
                this.mesh.rotation.z = MathUtils.degToRad(this.axialTilt);
            }
            
            // Create atmosphere if specified
            if (this.data.hasAtmosphere) {
                await this.createAtmosphere();
            }
            
            // Create rings if specified
            if (this.data.hasRings) {
                await this.createRings();
            }
            
        // Set initial position
        if (this.data.type === 'star') {
            // Stars (Sun) stay at origin
            this.mesh.position.set(0, 0, 0);
            console.log(`${this.data.name} positioned at origin`);
        } else {
            // Planets get randomized starting positions
            const initialPhase = Math.random() * 2 * Math.PI;
            this.initialPhase = initialPhase;
            this.updatePosition(0);
        }            console.log(`Created celestial body: ${this.data.name}`);
            
        } catch (error) {
            console.error(`Failed to create celestial body ${this.data.name}:`, error);
        }
    }
    
    // Create atmosphere effect
    async createAtmosphere() {
        if (!this.data.hasAtmosphere) return;
        
        const atmosphereRadius = this.radius * 1.1;
        const geometry = new THREE.SphereGeometry(atmosphereRadius, 32, 32);
        
        // Load custom atmosphere texture if available
        let atmosphereTexture;
        if (this.data.atmosphereTexture) {
            try {
                atmosphereTexture = await this.textureLoader.loadTexture(this.data.atmosphereTexture);
            } catch (error) {
                console.warn(`Failed to load atmosphere texture for ${this.data.name}, using procedural`);
                atmosphereTexture = this.textureLoader.createAtmosphereTexture(
                    this.data.atmosphereColor || this.color,
                    0.3
                );
            }
        } else {
            atmosphereTexture = this.textureLoader.createAtmosphereTexture(
                this.data.atmosphereColor || this.color,
                0.3
            );
        }
        
        const material = new THREE.MeshBasicMaterial({
            map: atmosphereTexture,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        
        this.atmosphereMesh = new THREE.Mesh(geometry, material);
        this.mesh.add(this.atmosphereMesh);
    }
    
    // Create ring system
    async createRings() {
        if (!this.data.hasRings) return;
        
        const innerRadius = (this.data.ringInnerRadius || this.radius * 1.5) * CONSTANTS.PLANET_SCALE;
        const outerRadius = (this.data.ringOuterRadius || this.radius * 2.5) * CONSTANTS.PLANET_SCALE;
        
        const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 64);
        
        // Load custom ring texture if available
        let ringTexture;
        if (this.data.ringTexture) {
            try {
                ringTexture = await this.textureLoader.loadTexture(this.data.ringTexture);
            } catch (error) {
                console.warn(`Failed to load ring texture for ${this.data.name}, using procedural`);
                ringTexture = this.textureLoader.createRingTexture(
                    innerRadius / outerRadius,
                    1.0,
                    0xCCCCCC
                );
            }
        } else {
            ringTexture = this.textureLoader.createRingTexture(
                innerRadius / outerRadius,
                1.0,
                0xCCCCCC
            );
        }
        
        const material = new THREE.MeshLambertMaterial({
            map: ringTexture,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        this.ringMesh = new THREE.Mesh(geometry, material);
        this.ringMesh.rotation.x = Math.PI / 2; // Make rings horizontal
        
        this.mesh.add(this.ringMesh);
    }
    
    // Update position based on orbital mechanics
    updatePosition(time) {
        if (this.data.type === 'star' || this.orbitalPeriod === 0) {
            // Sun stays at origin, or object doesn't orbit
            this.mesh.position.set(0, 0, 0);
            return;
        }
        
        // Calculate orbital position with proper timing and initial phase offset
        const orbitalPeriodSeconds = this.orbitalPeriod * 86400; // Convert days to seconds
        const timeWithPhase = time + (this.initialPhase || 0) / (2 * Math.PI) * orbitalPeriodSeconds;
        
        const orbitalPosition = MathUtils.calculateOrbitalPosition(
            timeWithPhase,
            orbitalPeriodSeconds,
            this.orbitalRadius,
            this.eccentricity,
            this.inclination
        );
        
        // Apply scaling
        const scaledPosition = MathUtils.scalePosition(orbitalPosition, 1);
        
        // Set position relative to parent (for moons) or absolute (for planets)
        if (this.parent) {
            // Moon position relative to parent planet
            const moonDistance = this.data.distance * CONSTANTS.PLANET_SCALE * 0.01; // Scale moon distances
            const moonAngle = time * this.orbitalSpeed;
            
            scaledPosition.x = Math.cos(moonAngle) * moonDistance;
            scaledPosition.z = Math.sin(moonAngle) * moonDistance;
            scaledPosition.y = 0;
        }
        
        this.mesh.position.set(scaledPosition.x, scaledPosition.y, scaledPosition.z);
    }
    
    // Update rotation based on real rotational periods
    rotate(time) {
        if (this.rotationSpeed !== 0) {
            // Calculate rotation angle based on simulation time and rotation speed
            const rotationAngle = time * this.rotationSpeed;
            this.mesh.rotation.y = rotationAngle;
        }
    }
    
    // Update the celestial body (call in animation loop)
    update(time, camera) {
        // Update position and rotation
        this.updatePosition(time);
        this.rotate(time);
        
        // Update level of detail if camera is provided
        if (camera) {
            this.updateLOD(camera);
        }
    }
    
    // Update Level of Detail based on camera distance
    updateLOD(camera) {
        if (!camera || !this.mesh) return;
        
        const distance = camera.position.distanceTo(this.mesh.position);
        const newLOD = MathUtils.calculateLOD(this.mesh.position, camera);
        
        // Only update if LOD changed significantly
        if (Math.abs(newLOD - this.currentLOD) > 8) {
            this.currentLOD = newLOD;
            this.updateGeometry();
        }
    }
    
    // Update geometry with new LOD
    updateGeometry() {
        if (!this.mesh) return;
        
        // Dispose old geometry
        this.mesh.geometry.dispose();
        
        // Create new geometry with updated LOD
        this.mesh.geometry = new THREE.SphereGeometry(
            this.radius,
            this.currentLOD,
            this.currentLOD
        );
    }
    
    // Set selection state
    setSelected(selected) {
        this.isSelected = selected;
        
        if (this.material) {
            if (selected) {
                this.material.emissive = new THREE.Color(0x333333);
                this.material.emissiveIntensity = 0.2;
            } else {
                this.material.emissive = new THREE.Color(0x000000);
                this.material.emissiveIntensity = 0;
            }
        }
    }
    
    // Set low quality mode
    setLowQuality(enabled) {
        this.isLowQuality = enabled;
        
        if (enabled) {
            this.currentLOD = CONSTANTS.LOD_SEGMENTS.LOW;
        } else {
            this.currentLOD = CONSTANTS.LOD_SEGMENTS.HIGH;
        }
        
        this.updateGeometry();
    }
    
    // Set parent object (for moons)
    setParent(parentMesh) {
        this.parent = parentMesh;
        if (parentMesh && this.mesh) {
            parentMesh.add(this.mesh);
        }
    }
    
    // Get mesh for scene addition
    getMesh() {
        return this.mesh;
    }
    
    // Get planet data
    getData() {
        return { ...this.data };
    }
    
    // Get current position
    getPosition() {
        return this.mesh ? this.mesh.position.clone() : new THREE.Vector3();
    }
    
    // Get radius
    getRadius() {
        return this.radius;
    }
    
    // Get distance from camera
    getDistanceFromCamera(camera) {
        if (!this.mesh || !camera) return Infinity;
        return camera.position.distanceTo(this.mesh.position);
    }
    
    // Animate to highlight the object
    highlight(duration = 1000) {
        if (!this.mesh) return;
        
        const originalScale = this.mesh.scale.clone();
        const targetScale = originalScale.clone().multiplyScalar(1.1);
        
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Pulse effect
            const scale = 1 + 0.1 * Math.sin(progress * Math.PI * 4);
            this.mesh.scale.setScalar(scale);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.mesh.scale.copy(originalScale);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    // Dispose of resources
    dispose() {
        if (this.mesh) {
            if (this.mesh.geometry) this.mesh.geometry.dispose();
            if (this.mesh.material) this.mesh.material.dispose();
            
            // Dispose atmosphere
            if (this.atmosphereMesh) {
                if (this.atmosphereMesh.geometry) this.atmosphereMesh.geometry.dispose();
                if (this.atmosphereMesh.material) this.atmosphereMesh.material.dispose();
            }
            
            // Dispose rings
            if (this.ringMesh) {
                if (this.ringMesh.geometry) this.ringMesh.geometry.dispose();
                if (this.ringMesh.material) this.ringMesh.material.dispose();
            }
            
            // Remove from parent
            if (this.mesh.parent) {
                this.mesh.parent.remove(this.mesh);
            }
        }
    }
}