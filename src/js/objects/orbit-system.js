// Orbit System - Visualizes planetary orbits
class OrbitSystem {
    constructor(planetData) {
        this.planetData = planetData;
        this.mesh = null;
        this.orbitLine = null;
        
        // Orbit properties
        this.distance = planetData.distance * CONSTANTS.DISTANCE_SCALE;
        this.eccentricity = planetData.eccentricity || 0;
        this.inclination = planetData.inclination || 0;
        
        // Visual properties
        this.isVisible = true;
        this.isSelected = false;
        this.isSimplified = false;
        
        // Colors
        this.normalColor = CONSTANTS.COLORS.ORBIT_LINE;
        this.selectedColor = CONSTANTS.COLORS.SELECTED_ORBIT;
    }
    
    // Create the orbit visualization
    create() {
        try {
            this.mesh = new THREE.Group();
            this.mesh.userData = {
                orbitSystem: this,
                name: `${this.planetData.name}-orbit`,
                type: 'orbit'
            };
            
            // Create orbit line
            this.createOrbitLine();
            
            console.log(`Created orbit system for: ${this.planetData.name}`);
            
        } catch (error) {
            console.error(`Failed to create orbit system for ${this.planetData.name}:`, error);
        }
    }
    
    // Create the orbit line geometry
    createOrbitLine() {
        // Generate orbit points using elliptical orbit calculations
        const orbitPoints = MathUtils.generateOrbitPoints(
            this.distance,
            this.eccentricity,
            this.inclination,
            this.isSimplified ? 64 : CONSTANTS.ORBIT_POINTS
        );
        
        // Create geometry from points
        const geometry = new THREE.BufferGeometry().setFromPoints(orbitPoints);
        
        // Create material
        const material = new THREE.LineBasicMaterial({
            color: this.isSelected ? this.selectedColor : this.normalColor,
            transparent: true,
            opacity: this.isSelected ? 0.8 : 0.3,
            linewidth: this.isSelected ? 2 : 1
        });
        
        // Create line mesh
        this.orbitLine = new THREE.Line(geometry, material);
        this.orbitLine.userData = {
            type: 'orbit-line',
            planetName: this.planetData.name
        };
        
        // Add to group
        this.mesh.add(this.orbitLine);
        
        // Set initial visibility
        this.setVisible(this.isVisible);
    }
    
    // Update orbit visualization
    update(time, camera) {
        // Orbit lines don't need frequent updates unless we add animations
        // Could add subtle pulsing or trail effects here
        
        if (this.isSelected) {
            this.updateSelectedEffect(time);
        }
    }
    
    // Update selected orbit visual effect
    updateSelectedEffect(time) {
        if (!this.orbitLine || !this.isSelected) return;
        
        // Subtle pulsing effect for selected orbit
        const pulse = 0.5 + 0.3 * Math.sin(time * 0.002);
        this.orbitLine.material.opacity = pulse;
    }
    
    // Set visibility of the orbit
    setVisible(visible) {
        this.isVisible = visible;
        
        if (this.mesh) {
            this.mesh.visible = visible;
        }
    }
    
    // Set selection state
    setSelected(selected) {
        this.isSelected = selected;
        
        if (this.orbitLine && this.orbitLine.material) {
            this.orbitLine.material.color.setHex(
                selected ? this.selectedColor : this.normalColor
            );
            this.orbitLine.material.opacity = selected ? 0.8 : 0.3;
        }
    }
    
    // Set simplified mode for performance
    setSimplified(simplified) {
        this.isSimplified = simplified;
        
        // Recreate with lower detail
        if (this.orbitLine) {
            this.mesh.remove(this.orbitLine);
            this.orbitLine.geometry.dispose();
            this.orbitLine.material.dispose();
        }
        
        this.createOrbitLine();
    }
    
    // Get the mesh for scene addition
    getMesh() {
        return this.mesh;
    }
    
    // Get orbit data
    getOrbitData() {
        return {
            distance: this.distance,
            eccentricity: this.eccentricity,
            inclination: this.inclination,
            planetName: this.planetData.name
        };
    }
    
    // Animate orbit appearance
    animateIn(duration = 1000) {
        if (!this.orbitLine) return;
        
        // Start with transparent
        this.orbitLine.material.opacity = 0;
        
        const startOpacity = 0;
        const endOpacity = this.isSelected ? 0.8 : 0.3;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Smooth fade in
            const opacity = MathUtils.lerp(startOpacity, endOpacity, MathUtils.easeInOutCubic(progress));
            this.orbitLine.material.opacity = opacity;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    // Animate orbit disappearance
    animateOut(duration = 500) {
        if (!this.orbitLine) return Promise.resolve();
        
        const startOpacity = this.orbitLine.material.opacity;
        const endOpacity = 0;
        const startTime = performance.now();
        
        return new Promise((resolve) => {
            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                const opacity = MathUtils.lerp(startOpacity, endOpacity, progress);
                this.orbitLine.material.opacity = opacity;
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    this.setVisible(false);
                    resolve();
                }
            };
            
            requestAnimationFrame(animate);
        });
    }
    
    // Create orbit trail effect (for selected planets)
    createOrbitTrail() {
        if (!this.isSelected) return;
        
        // Could implement a trail effect showing recent orbital path
        // This would require tracking planet positions over time
    }
    
    // Get closest point on orbit to a given position
    getClosestPointOnOrbit(position) {
        if (!this.orbitLine) return null;
        
        const orbitPoints = this.orbitLine.geometry.attributes.position.array;
        let closestPoint = null;
        let minDistance = Infinity;
        
        for (let i = 0; i < orbitPoints.length; i += 3) {
            const point = new THREE.Vector3(
                orbitPoints[i],
                orbitPoints[i + 1],
                orbitPoints[i + 2]
            );
            
            const distance = point.distanceTo(position);
            if (distance < minDistance) {
                minDistance = distance;
                closestPoint = point;
            }
        }
        
        return closestPoint;
    }
    
    // Calculate orbital velocity at a given point (for educational purposes)
    getOrbitalVelocity(position) {
        // Simplified orbital velocity calculation
        const distance = position.length();
        const standardGravitationalParameter = 1.327e20; // Sun's GM in m³/s²
        
        if (distance > 0) {
            const velocity = Math.sqrt(standardGravitationalParameter / (distance * 1000));
            return velocity; // m/s
        }
        
        return 0;
    }
    
    // Get orbital period in readable format
    getOrbitalPeriodFormatted() {
        const days = this.planetData.orbitalPeriod;
        
        if (days < 365) {
            return `${Math.round(days)} days`;
        } else {
            const years = (days / 365.25).toFixed(1);
            return `${years} years`;
        }
    }
    
    // Check if a point is near the orbit (for interaction)
    isPointNearOrbit(point, threshold = 5) {
        const closestPoint = this.getClosestPointOnOrbit(point);
        if (!closestPoint) return false;
        
        return closestPoint.distanceTo(point) < threshold;
    }
    
    // Dispose of resources
    dispose() {
        if (this.orbitLine) {
            if (this.orbitLine.geometry) this.orbitLine.geometry.dispose();
            if (this.orbitLine.material) this.orbitLine.material.dispose();
        }
        
        if (this.mesh) {
            // Remove all children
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
    }
}