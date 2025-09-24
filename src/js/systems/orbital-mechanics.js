// Orbital Mechanics System - Handles realistic orbital calculations
class OrbitalMechanics {
    constructor(sceneManager) {
        this.sceneManager = sceneManager;
        
        // Gravitational constant (scaled for our simulation)
        this.G = CONSTANTS.GRAVITATIONAL_CONSTANT;
        
        // Central body (Sun) properties
        this.centralBodyMass = PLANETARY_DATA.sun.mass;
        
        // Time tracking
        this.timeScale = CONSTANTS.TIME_SCALE;
        this.simulationTime = 0;
        
        // Orbital elements cache
        this.orbitalElements = new Map();
        
        // Initialize orbital elements for all planets
        this.initializeOrbitalElements();
    }
    
    // Initialize orbital elements for all celestial bodies
    initializeOrbitalElements() {
        PLANETARY_DATA.planets.forEach(planet => {
            const elements = {
                // Semi-major axis (AU converted to simulation units)
                semiMajorAxis: planet.distance * CONSTANTS.DISTANCE_SCALE,
                
                // Eccentricity
                eccentricity: planet.eccentricity || 0,
                
                // Inclination (degrees to radians)
                inclination: MathUtils.degToRad(planet.inclination || 0),
                
                // Longitude of ascending node (simplified - using 0)
                longitudeOfAscendingNode: 0,
                
                // Argument of periapsis (simplified - using 0)
                argumentOfPeriapsis: 0,
                
                // Mean anomaly at epoch (starting position)
                meanAnomalyAtEpoch: Math.random() * 2 * Math.PI,
                
                // Orbital period (days to seconds)
                orbitalPeriod: planet.orbitalPeriod * 86400,
                
                // Mean motion (radians per second)
                meanMotion: (2 * Math.PI) / (planet.orbitalPeriod * 86400)
            };
            
            this.orbitalElements.set(planet.name.toLowerCase(), elements);
        });
    }
    
    // Calculate Keplerian orbital position
    calculateKeplerianPosition(bodyName, time) {
        const elements = this.orbitalElements.get(bodyName);
        if (!elements) return { x: 0, y: 0, z: 0 };
        
        // Mean anomaly at current time
        const meanAnomaly = elements.meanAnomalyAtEpoch + elements.meanMotion * time;
        
        // Solve Kepler's equation for eccentric anomaly
        const eccentricAnomaly = this.solveKeplersEquation(meanAnomaly, elements.eccentricity);
        
        // Calculate true anomaly
        const trueAnomaly = this.calculateTrueAnomaly(eccentricAnomaly, elements.eccentricity);
        
        // Calculate distance from focus
        const radius = elements.semiMajorAxis * (1 - elements.eccentricity * Math.cos(eccentricAnomaly));
        
        // Position in orbital plane
        const x_orbital = radius * Math.cos(trueAnomaly + elements.argumentOfPeriapsis);
        const y_orbital = radius * Math.sin(trueAnomaly + elements.argumentOfPeriapsis);
        const z_orbital = 0;
        
        // Apply 3D orbital transformations
        const position = this.applyOrbitalRotations({
            x: x_orbital,
            y: y_orbital,
            z: z_orbital
        }, elements);
        
        return position;
    }
    
    // Solve Kepler's equation using Newton-Raphson method
    solveKeplersEquation(meanAnomaly, eccentricity, tolerance = 1e-6, maxIterations = 20) {
        let eccentricAnomaly = meanAnomaly; // Initial guess
        
        for (let i = 0; i < maxIterations; i++) {
            const f = eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly;
            const fp = 1 - eccentricity * Math.cos(eccentricAnomaly);
            
            const delta = f / fp;
            eccentricAnomaly -= delta;
            
            if (Math.abs(delta) < tolerance) {
                break;
            }
        }
        
        return eccentricAnomaly;
    }
    
    // Calculate true anomaly from eccentric anomaly
    calculateTrueAnomaly(eccentricAnomaly, eccentricity) {
        const beta = eccentricity / (1 + Math.sqrt(1 - eccentricity * eccentricity));
        const trueAnomaly = eccentricAnomaly + 2 * Math.atan(
            beta * Math.sin(eccentricAnomaly) / (1 - beta * Math.cos(eccentricAnomaly))
        );
        
        return trueAnomaly;
    }
    
    // Apply 3D orbital rotations (inclination, ascending node, etc.)
    applyOrbitalRotations(orbitalPosition, elements) {
        const { x, y, z } = orbitalPosition;
        const { inclination, longitudeOfAscendingNode } = elements;
        
        // Rotation matrices for orbital plane to ecliptic conversion
        const cosI = Math.cos(inclination);
        const sinI = Math.sin(inclination);
        const cosO = Math.cos(longitudeOfAscendingNode);
        const sinO = Math.sin(longitudeOfAscendingNode);
        
        // Apply rotations
        const x_final = x * cosO - y * sinO * cosI;
        const y_final = x * sinO + y * cosO * cosI;
        const z_final = y * sinI;
        
        return { x: x_final, y: y_final, z: z_final };
    }
    
    // Calculate orbital velocity at current position
    calculateOrbitalVelocity(bodyName, position) {
        const elements = this.orbitalElements.get(bodyName);
        if (!elements) return { x: 0, y: 0, z: 0 };
        
        const r = Math.sqrt(position.x * position.x + position.y * position.y + position.z * position.z);
        const a = elements.semiMajorAxis;
        
        // Vis-viva equation: v² = μ(2/r - 1/a)
        const mu = this.G * this.centralBodyMass;
        const velocityMagnitude = Math.sqrt(mu * (2 / r - 1 / a));
        
        // Velocity direction (perpendicular to position vector in orbital plane)
        // This is a simplified calculation
        const velocityDirection = {
            x: -position.y,
            y: position.x,
            z: 0
        };
        
        // Normalize direction
        const directionMagnitude = Math.sqrt(
            velocityDirection.x * velocityDirection.x +
            velocityDirection.y * velocityDirection.y +
            velocityDirection.z * velocityDirection.z
        );
        
        if (directionMagnitude > 0) {
            velocityDirection.x /= directionMagnitude;
            velocityDirection.y /= directionMagnitude;
            velocityDirection.z /= directionMagnitude;
        }
        
        return {
            x: velocityDirection.x * velocityMagnitude,
            y: velocityDirection.y * velocityMagnitude,
            z: velocityDirection.z * velocityMagnitude
        };
    }
    
    // Calculate next position using orbital mechanics (for high precision)
    calculateNextPosition(bodyName, currentTime, deltaTime) {
        // For most cases, Keplerian orbits are sufficient
        return this.calculateKeplerianPosition(bodyName, currentTime + deltaTime);
    }
    
    // Calculate orbital period using Kepler's third law
    calculateOrbitalPeriod(semiMajorAxis) {
        const mu = this.G * this.centralBodyMass;
        const period = 2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxis, 3) / mu);
        return period; // in seconds
    }
    
    // Calculate escape velocity at given distance
    calculateEscapeVelocity(distance) {
        const mu = this.G * this.centralBodyMass;
        return Math.sqrt(2 * mu / distance);
    }
    
    // Calculate Hill sphere radius (sphere of gravitational influence)
    calculateHillSphere(bodyMass, orbitalDistance) {
        const mu_primary = this.G * this.centralBodyMass;
        const mu_secondary = this.G * bodyMass;
        
        return orbitalDistance * Math.pow(mu_secondary / (3 * mu_primary), 1/3);
    }
    
    // Get orbital elements for a body
    getOrbitalElements(bodyName) {
        return this.orbitalElements.get(bodyName);
    }
    
    // Update orbital elements (for perturbations or manual adjustments)
    updateOrbitalElements(bodyName, newElements) {
        const currentElements = this.orbitalElements.get(bodyName);
        if (currentElements) {
            this.orbitalElements.set(bodyName, { ...currentElements, ...newElements });
        }
    }
    
    // Calculate synodic period between two bodies
    calculateSynodicPeriod(body1Name, body2Name) {
        const elements1 = this.orbitalElements.get(body1Name);
        const elements2 = this.orbitalElements.get(body2Name);
        
        if (!elements1 || !elements2) return 0;
        
        const period1 = elements1.orbitalPeriod;
        const period2 = elements2.orbitalPeriod;
        
        // Synodic period formula
        return Math.abs(period1 * period2 / (period1 - period2));
    }
    
    // Calculate phase angle between two bodies as seen from the central body
    calculatePhaseAngle(body1Name, body2Name, time) {
        const pos1 = this.calculateKeplerianPosition(body1Name, time);
        const pos2 = this.calculateKeplerianPosition(body2Name, time);
        
        const angle1 = Math.atan2(pos1.y, pos1.x);
        const angle2 = Math.atan2(pos2.y, pos2.x);
        
        let phaseAngle = angle2 - angle1;
        
        // Normalize to [0, 2π]
        while (phaseAngle < 0) phaseAngle += 2 * Math.PI;
        while (phaseAngle >= 2 * Math.PI) phaseAngle -= 2 * Math.PI;
        
        return phaseAngle;
    }
    
    // Check if two bodies are in conjunction
    isConjunction(body1Name, body2Name, time, toleranceRadians = 0.1) {
        const phaseAngle = this.calculatePhaseAngle(body1Name, body2Name, time);
        return phaseAngle < toleranceRadians || phaseAngle > (2 * Math.PI - toleranceRadians);
    }
    
    // Check if two bodies are in opposition
    isOpposition(body1Name, body2Name, time, toleranceRadians = 0.1) {
        const phaseAngle = this.calculatePhaseAngle(body1Name, body2Name, time);
        return Math.abs(phaseAngle - Math.PI) < toleranceRadians;
    }
    
    // Calculate the next conjunction time between two bodies
    calculateNextConjunction(body1Name, body2Name, currentTime) {
        const synodicPeriod = this.calculateSynodicPeriod(body1Name, body2Name);
        const currentPhase = this.calculatePhaseAngle(body1Name, body2Name, currentTime);
        
        // Time until next conjunction
        const timeToConjunction = (2 * Math.PI - currentPhase) / (2 * Math.PI) * synodicPeriod;
        
        return currentTime + timeToConjunction;
    }
    
    // Predict future positions for trajectory planning
    predictTrajectory(bodyName, startTime, duration, steps = 100) {
        const trajectory = [];
        const timeStep = duration / steps;
        
        for (let i = 0; i <= steps; i++) {
            const time = startTime + i * timeStep;
            const position = this.calculateKeplerianPosition(bodyName, time);
            
            trajectory.push({
                time: time,
                position: position
            });
        }
        
        return trajectory;
    }
    
    // Calculate tidal forces (simplified)
    calculateTidalForce(moonMass, moonDistance, bodyRadius) {
        const mu_moon = this.G * moonMass;
        
        // Tidal acceleration difference between near and far sides
        const tidalAcceleration = 2 * mu_moon * bodyRadius / Math.pow(moonDistance, 3);
        
        return tidalAcceleration;
    }
    
    // Get educational information about current orbital configuration
    getOrbitalInfo(bodyName, time) {
        const elements = this.orbitalElements.get(bodyName);
        const position = this.calculateKeplerianPosition(bodyName, time);
        const velocity = this.calculateOrbitalVelocity(bodyName, position);
        
        if (!elements) return null;
        
        const distance = Math.sqrt(position.x * position.x + position.y * position.y + position.z * position.z);
        const velocityMagnitude = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y + velocity.z * velocity.z);
        
        return {
            position: position,
            velocity: velocity,
            distance: distance,
            velocityMagnitude: velocityMagnitude,
            orbitalPeriod: elements.orbitalPeriod / 86400, // days
            eccentricity: elements.eccentricity,
            inclination: MathUtils.radToDeg(elements.inclination),
            semiMajorAxis: elements.semiMajorAxis / CONSTANTS.DISTANCE_SCALE // original units
        };
    }
}