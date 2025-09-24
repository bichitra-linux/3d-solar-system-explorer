// Mathematical and Physical Constants
const CONSTANTS = {
    // Scaling factors for visualization (Mercury-friendly sizing)
    PLANET_SCALE: 1 / 3000,            // Planet radius scaling (increased for good visibility)
    SUN_SCALE: 1 / 400000,             // Sun radius scaling (very small to ensure Mercury is clearly visible)
    DISTANCE_SCALE: 1 / 10000000,      // Orbital distance scaling (increased 10x for better visibility)
    TIME_SCALE: 1,                     // Real-time simulation (1 real second = 1 simulated second)
    
    // Astronomical units in kilometers
    AU: 149597870.7,                   // 1 AU in kilometers
    
    // Solar system constants
    SUN_RADIUS: 696340,                // Sun radius in km
    
    // Rendering constants
    MAX_CAMERA_DISTANCE: 1000,
    MIN_CAMERA_DISTANCE: 1,
    
    // Performance constants
    LOD_DISTANCES: {
        HIGH: 50,
        MEDIUM: 200,
        LOW: 500
    },
    
    LOD_SEGMENTS: {
        HIGH: 64,
        MEDIUM: 32,
        LOW: 16
    },
    
    // Animation constants
    ORBIT_POINTS: 256,
    
    // Colors
    COLORS: {
        SUN: 0xFDB813,
        ORBIT_LINE: 0x666666,
        SELECTED_ORBIT: 0xFFD700,
        STARFIELD: 0xFFFFFF
    },
    
    // UI Constants
    DEFAULT_TIME_SPEED: 1.0,
    MAX_TIME_SPEED: 10.0,
    
    // Physics constants (for educational display)
    GRAVITATIONAL_CONSTANT: 6.67430e-11,  // m³/kg/s²
    
    // Camera presets
    CAMERA_PRESETS: {
        OVERVIEW: {
            position: { x: 0, y: 300, z: 500 },
            target: { x: 0, y: 0, z: 0 }
        },
        INNER_PLANETS: {
            position: { x: 0, y: 100, z: 200 },
            target: { x: 0, y: 0, z: 0 }
        },
        OUTER_PLANETS: {
            position: { x: 0, y: 500, z: 1000 },
            target: { x: 0, y: 0, z: 0 }
        }
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONSTANTS;
}