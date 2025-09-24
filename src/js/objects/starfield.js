// Starfield - Creates a realistic star background
class Starfield {
    constructor() {
        this.mesh = null;
        this.geometry = null;
        this.material = null;
        
        // Starfield properties
        this.starCount = 10000;
        this.radius = 5000; // Large sphere radius
        this.starSizes = [];
        this.starColors = [];
        
        // Star types and colors (simplified stellar classification)
        this.starTypes = [
            { color: 0xFFFFFF, probability: 0.6, size: 1.0 },   // Main sequence (white)
            { color: 0xFFE4E1, probability: 0.15, size: 0.8 },  // Cooler stars (pale pink)
            { color: 0xE6E6FA, probability: 0.1, size: 1.2 },   // Hot stars (lavender)
            { color: 0xFFFACD, probability: 0.1, size: 0.9 },   // Yellow stars (lemon)
            { color: 0xFF6347, probability: 0.04, size: 1.5 },  // Red giants (tomato)
            { color: 0x87CEEB, probability: 0.01, size: 2.0 }   // Blue giants (sky blue)
        ];
    }
    
    // Create the starfield
    async create(textureLoader) {
        try {
            this.textureLoader = textureLoader;
            this.createStarGeometry();
            await this.createStarMaterial();
            this.createStarMesh();
            
            // Create Milky Way background
            this.milkyWayMesh = await this.createMilkyWayBackground();
            
            console.log(`Created starfield with ${this.starCount} stars`);
            
        } catch (error) {
            console.error('Failed to create starfield:', error);
        }
    }
    
    // Create star geometry with positions and colors
    createStarGeometry() {
        this.geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(this.starCount * 3);
        const colors = new Float32Array(this.starCount * 3);
        
        for (let i = 0; i < this.starCount; i++) {
            // Generate random point on sphere surface
            const point = MathUtils.randomPointOnSphere(this.radius);
            
            // Set position
            positions[i * 3] = point.x;
            positions[i * 3 + 1] = point.y;
            positions[i * 3 + 2] = point.z;
            
            // Determine star type based on probability
            const starType = this.getRandomStarType();
            
            // Set color
            const color = new THREE.Color(starType.color);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        // Set attributes
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }
    
    // Get random star type based on probability distribution
    getRandomStarType() {
        const random = Math.random();
        let cumulativeProbability = 0;
        
        for (const starType of this.starTypes) {
            cumulativeProbability += starType.probability;
            if (random <= cumulativeProbability) {
                return starType;
            }
        }
        
        // Fallback to first type
        return this.starTypes[0];
    }
    
    // Create star material with point sprites
    async createStarMaterial() {
        // Try to load real star texture, fallback to procedural
        let starTexture;
        if (this.textureLoader) {
            try {
                starTexture = await this.textureLoader.loadTexture('../assets/textures/stars.jpg');
            } catch (error) {
                console.log('Using procedural star texture');
                starTexture = this.createStarTexture();
            }
        } else {
            starTexture = this.createStarTexture();
        }
        
        this.material = new THREE.PointsMaterial({
            map: starTexture,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: false,
            alphaTest: 0.1,
            size: 2.0  // Base size for all stars
        });
    }
    
    // Create star texture
    createStarTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        
        const context = canvas.getContext('2d');
        const centerX = 32;
        const centerY = 32;
        
        // Create radial gradient for star glow
        const gradient = context.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, 32
        );
        
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
        gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.4)');
        gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.1)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, 64, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // Create the star mesh
    createStarMesh() {
        this.mesh = new THREE.Points(this.geometry, this.material);
        this.mesh.userData = {
            starfield: this,
            name: 'starfield',
            type: 'background'
        };
        
        // Stars should not be affected by fog or lighting
        this.mesh.frustumCulled = false;
    }
    
    // Create Milky Way background sphere
    async createMilkyWayBackground() {
        if (!this.textureLoader) return null;
        
        try {
            // Load Milky Way texture
            const milkyWayTexture = await this.textureLoader.loadTexture('../assets/textures/stars_milky_way.jpg');
            
            // Create large sphere geometry
            const sphereGeometry = new THREE.SphereGeometry(this.radius * 2, 32, 32);
            
            // Create material with Milky Way texture
            const material = new THREE.MeshBasicMaterial({
                map: milkyWayTexture,
                side: THREE.BackSide, // Render on inside of sphere
                transparent: true,
                opacity: 0.6
            });
            
            // Create mesh
            const milkyWayMesh = new THREE.Mesh(sphereGeometry, material);
            milkyWayMesh.userData = {
                name: 'milky-way-background',
                type: 'background'
            };
            
            console.log('Created Milky Way background');
            return milkyWayMesh;
            
        } catch (error) {
            console.log('Failed to load Milky Way texture, skipping background');
            return null;
        }
    }
    
    // Update starfield (for any animations)
    update(time, camera) {
        // Starfield can have subtle rotation for visual interest
        if (this.mesh) {
            this.mesh.rotation.y += 0.00001; // Very slow rotation
        }
        
        // Rotate Milky Way background slightly different for depth effect
        if (this.milkyWayMesh) {
            this.milkyWayMesh.rotation.y += 0.000005; // Even slower rotation
        }
    }
    
    // Create constellation patterns (optional enhancement)
    createConstellations() {
        const constellationData = [
            // Big Dipper (simplified)
            {
                name: 'Big Dipper',
                stars: [
                    { ra: 165, dec: 61.75 },
                    { ra: 166.5, dec: 56.38 },
                    { ra: 176.5, dec: 53.69 },
                    { ra: 179.25, dec: 57.04 },
                    { ra: 193.5, dec: 55.96 },
                    { ra: 200.25, dec: 54.93 },
                    { ra: 206.25, dec: 49.31 }
                ]
            }
            // More constellations can be added here
        ];
        
        constellationData.forEach(constellation => {
            this.createConstellationLines(constellation);
        });
    }
    
    // Create lines connecting constellation stars
    createConstellationLines(constellation) {
        const points = [];
        
        constellation.stars.forEach(star => {
            // Convert right ascension and declination to 3D coordinates
            const ra = MathUtils.degToRad(star.ra);
            const dec = MathUtils.degToRad(star.dec);
            
            const x = this.radius * Math.cos(dec) * Math.cos(ra);
            const y = this.radius * Math.sin(dec);
            const z = this.radius * Math.cos(dec) * Math.sin(ra);
            
            points.push(new THREE.Vector3(x, y, z));
        });
        
        // Create geometry from points
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        
        const material = new THREE.LineBasicMaterial({
            color: 0x444444,
            transparent: true,
            opacity: 0.3
        });
        
        const constellationLine = new THREE.Line(geometry, material);
        constellationLine.userData = {
            constellation: constellation.name,
            type: 'constellation'
        };
        
        this.mesh.add(constellationLine);
    }
    
    // Add nebula effects
    createNebulae() {
        const nebulaCount = 5;
        
        for (let i = 0; i < nebulaCount; i++) {
            const nebulaGeometry = new THREE.PlaneGeometry(200, 200);
            
            // Create nebula texture
            const nebulaTexture = this.createNebulaTexture();
            
            const nebulaMaterial = new THREE.MeshBasicMaterial({
                map: nebulaTexture,
                transparent: true,
                opacity: 0.2,
                blending: THREE.AdditiveBlending
            });
            
            const nebula = new THREE.Mesh(nebulaGeometry, nebulaMaterial);
            
            // Random position on the celestial sphere
            const position = MathUtils.randomPointOnSphere(this.radius * 0.9);
            nebula.position.set(position.x, position.y, position.z);
            
            // Face the center
            nebula.lookAt(new THREE.Vector3(0, 0, 0));
            
            this.mesh.add(nebula);
        }
    }
    
    // Create nebula texture
    createNebulaTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        
        const context = canvas.getContext('2d');
        
        // Create cloudy pattern
        const imageData = context.getImageData(0, 0, 128, 128);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            const x = (i / 4) % 128;
            const y = Math.floor((i / 4) / 128);
            
            // Create cloudy noise pattern
            const noise1 = Math.sin(x * 0.1) * Math.sin(y * 0.1);
            const noise2 = Math.sin(x * 0.05) * Math.sin(y * 0.05);
            const noise = (noise1 + noise2) * 0.5 + 0.5;
            
            const intensity = Math.pow(noise, 2) * 255;
            
            // Purple/blue nebula colors
            data[i] = intensity * 0.8;     // Red
            data[i + 1] = intensity * 0.4; // Green
            data[i + 2] = intensity;       // Blue
            data[i + 3] = intensity * 0.5; // Alpha
        }
        
        context.putImageData(imageData, 0, 0);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // Adjust starfield brightness based on camera distance to sun
    adjustBrightness(sunDistance) {
        if (!this.material) return;
        
        // Fade stars when very close to sun (simulate sun's brightness)
        const maxDistance = 100;
        const minOpacity = 0.1;
        const maxOpacity = 1.0;
        
        const normalizedDistance = Math.min(sunDistance / maxDistance, 1);
        const opacity = MathUtils.lerp(minOpacity, maxOpacity, normalizedDistance);
        
        this.material.opacity = opacity;
    }
    
    // Get mesh for scene addition
    getMesh() {
        return this.mesh;
    }
    
    // Set visibility
    setVisible(visible) {
        if (this.mesh) {
            this.mesh.visible = visible;
        }
        if (this.milkyWayMesh) {
            this.milkyWayMesh.visible = visible;
        }
    }
    
    // Get starfield statistics
    getStats() {
        return {
            starCount: this.starCount,
            radius: this.radius,
            starTypes: this.starTypes.length,
            memoryUsage: this.geometry ? this.geometry.attributes.position.array.length * 4 : 0 // bytes
        };
    }
    
    // Dispose of resources
    dispose() {
        if (this.geometry) {
            this.geometry.dispose();
        }
        
        if (this.material) {
            if (this.material.map) {
                this.material.map.dispose();
            }
            this.material.dispose();
        }
        
        if (this.mesh) {
            // Remove any child objects (constellations, nebulae)
            while (this.mesh.children.length > 0) {
                const child = this.mesh.children[0];
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
                this.mesh.remove(child);
            }
            
            // Remove from parent
            if (this.mesh.parent) {
                this.mesh.parent.remove(this.mesh);
            }
        }
        
        // Clean up Milky Way background
        if (this.milkyWayMesh) {
            if (this.milkyWayMesh.geometry) {
                this.milkyWayMesh.geometry.dispose();
            }
            if (this.milkyWayMesh.material) {
                if (this.milkyWayMesh.material.map) {
                    this.milkyWayMesh.material.map.dispose();
                }
                this.milkyWayMesh.material.dispose();
            }
            if (this.milkyWayMesh.parent) {
                this.milkyWayMesh.parent.remove(this.milkyWayMesh);
            }
        }
    }
}