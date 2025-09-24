// Mathematical utility functions for 3D solar system calculations
class MathUtils {
    
    // Convert degrees to radians
    static degToRad(degrees) {
        return degrees * Math.PI / 180;
    }
    
    // Convert radians to degrees
    static radToDeg(radians) {
        return radians * 180 / Math.PI;
    }
    
    // Calculate orbital position using Kepler's laws
    static calculateOrbitalPosition(time, orbitalPeriod, distance, eccentricity, inclination, longitudeOfPeriapsis = 0) {
        // Mean anomaly
        const M = (2 * Math.PI * time) / orbitalPeriod;
        
        // Eccentric anomaly (simplified calculation)
        let E = M;
        for (let i = 0; i < 5; i++) {
            E = M + eccentricity * Math.sin(E);
        }
        
        // True anomaly
        const nu = 2 * Math.atan2(
            Math.sqrt(1 + eccentricity) * Math.sin(E / 2),
            Math.sqrt(1 - eccentricity) * Math.cos(E / 2)
        );
        
        // Distance from focus
        const r = distance * (1 - eccentricity * eccentricity) / (1 + eccentricity * Math.cos(nu));
        
        // Position in orbital plane
        const x_orbital = r * Math.cos(nu + longitudeOfPeriapsis);
        const y_orbital = r * Math.sin(nu + longitudeOfPeriapsis);
        
        // Apply inclination
        const incRad = this.degToRad(inclination);
        const x = x_orbital;
        const y = y_orbital * Math.cos(incRad);
        const z = y_orbital * Math.sin(incRad);
        
        return { x, y, z, distance: r };
    }
    
    // Calculate scaled position for visualization
    static scalePosition(position, scale) {
        return {
            x: position.x * scale,
            y: position.y * scale,
            z: position.z * scale
        };
    }
    
    // Linear interpolation
    static lerp(start, end, factor) {
        return start + (end - start) * factor;
    }
    
    // Spherical linear interpolation for vectors
    static slerp(start, end, factor) {
        const dot = start.dot(end);
        const clampedDot = Math.max(-1, Math.min(1, dot));
        const theta = Math.acos(clampedDot) * factor;
        
        const relative = end.clone().sub(start.clone().multiplyScalar(clampedDot)).normalize();
        
        return start.clone()
            .multiplyScalar(Math.cos(theta))
            .add(relative.multiplyScalar(Math.sin(theta)));
    }
    
    // Clamp value between min and max
    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }
    
    // Map a value from one range to another
    static map(value, inMin, inMax, outMin, outMax) {
        return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
    }
    
    // Calculate distance between two 3D points
    static distance3D(pos1, pos2) {
        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        const dz = pos2.z - pos1.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    
    // Generate random number within range
    static randomRange(min, max) {
        return Math.random() * (max - min) + min;
    }
    
    // Generate random point on sphere surface
    static randomPointOnSphere(radius) {
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.sin(phi) * Math.sin(theta);
        const z = radius * Math.cos(phi);
        
        return { x, y, z };
    }
    
    // Calculate elliptical orbit points for visualization
    static generateOrbitPoints(distance, eccentricity, inclination, points = 256) {
        const orbitPoints = [];
        
        for (let i = 0; i < points; i++) {
            const angle = (i / points) * 2 * Math.PI;
            const r = distance * (1 - eccentricity * eccentricity) / (1 + eccentricity * Math.cos(angle));
            
            const x = r * Math.cos(angle);
            const y = r * Math.sin(angle);
            const z = 0;
            
            // Apply inclination
            const incRad = this.degToRad(inclination);
            const finalX = x;
            const finalY = y * Math.cos(incRad);
            const finalZ = y * Math.sin(incRad);
            
            orbitPoints.push(new THREE.Vector3(finalX, finalY, finalZ));
        }
        
        return orbitPoints;
    }
    
    // Calculate level of detail based on distance
    static calculateLOD(distance, camera) {
        const cameraDistance = camera.position.distanceTo(distance);
        
        if (cameraDistance < CONSTANTS.LOD_DISTANCES.HIGH) {
            return CONSTANTS.LOD_SEGMENTS.HIGH;
        } else if (cameraDistance < CONSTANTS.LOD_DISTANCES.MEDIUM) {
            return CONSTANTS.LOD_SEGMENTS.MEDIUM;
        } else {
            return CONSTANTS.LOD_SEGMENTS.LOW;
        }
    }
    
    // Smooth step function for animations
    static smoothstep(min, max, value) {
        const x = this.clamp((value - min) / (max - min), 0, 1);
        return x * x * (3 - 2 * x);
    }
    
    // Ease in-out cubic function
    static easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    // Calculate apparent magnitude for brightness scaling
    static calculateApparentMagnitude(absoluteMagnitude, distance) {
        // Simplified apparent magnitude calculation
        return absoluteMagnitude + 5 * Math.log10(distance / 10);
    }
    
    // Convert Cartesian to Spherical coordinates
    static cartesianToSpherical(x, y, z) {
        const r = Math.sqrt(x * x + y * y + z * z);
        const theta = Math.atan2(y, x);
        const phi = Math.acos(z / r);
        
        return { r, theta, phi };
    }
    
    // Convert Spherical to Cartesian coordinates
    static sphericalToCartesian(r, theta, phi) {
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        
        return { x, y, z };
    }
}