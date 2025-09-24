// Planetary Data with realistic astronomical parameters
const PLANETARY_DATA = {
    sun: {
        name: "Sun",
        type: "star",
        radius: 696340, // km
        mass: 1.989e30, // kg
        rotationPeriod: 609.12, // hours (about 25.4 days)
        temperature: 5778, // K
        color: 0xFDB813,
        texture: "../assets/textures/sun.jpg",
        description: "The Sun is the star at the center of our Solar System. It's a nearly perfect sphere of hot plasma, with internal convective motion that generates a magnetic field.",
        hasAtmosphere: true,
        atmosphereColor: 0xFF8C00,
        glowIntensity: 2.0
    },
    
    planets: [
        {
            name: "Mercury",
            radius: 2439.7, // km
            distance: 57.9e6, // km from sun
            orbitalPeriod: 87.97, // days
            rotationPeriod: 1407.6, // hours
            axialTilt: 0.034, // degrees
            eccentricity: 0.2056,
            inclination: 7.005, // degrees
            mass: 3.3011e23, // kg
            color: 0x8C7853,
            texture: "../assets/textures/mercury.jpg",
            description: "Mercury is the smallest planet in our Solar System and the closest to the Sun. It has extreme temperatures and no atmosphere.",
            moons: [],
            hasAtmosphere: false,
            facts: [
                "One day on Mercury lasts 176 Earth days",
                "Mercury has no moons or rings",
                "Temperature ranges from -290°F to 800°F"
            ]
        },
        
        {
            name: "Venus",
            radius: 6051.8, // km
            distance: 108.2e6, // km from sun
            orbitalPeriod: 224.7, // days
            rotationPeriod: -5832.5, // hours (retrograde rotation)
            axialTilt: 177.4, // degrees
            eccentricity: 0.0067,
            inclination: 3.39, // degrees
            mass: 4.8675e24, // kg
            color: 0xFFC649,
            texture: "../assets/textures/venus_surface.jpg",
            atmosphereTexture: "../assets/textures/venus_atmosphere.jpg",
            description: "Venus is the second planet from the Sun and the hottest in our Solar System due to its thick atmosphere.",
            moons: [],
            hasAtmosphere: true,
            atmosphereColor: 0xFFE4B5,
            facts: [
                "Venus rotates backwards compared to most planets",
                "Surface pressure is 90 times that of Earth",
                "Covered in thick clouds of sulfuric acid"
            ]
        },
        
        {
            name: "Earth",
            radius: 6371, // km
            distance: 149.6e6, // km from sun (1 AU)
            orbitalPeriod: 365.25, // days
            rotationPeriod: 24, // hours
            axialTilt: 23.44, // degrees
            eccentricity: 0.0167,
            inclination: 0, // degrees (reference)
            mass: 5.972e24, // kg
            color: 0x6B93D6,
            texture: "../assets/textures/earth_daymap.jpg",
            nightTexture: "../assets/textures/earth_nightmap.jpg",
            cloudsTexture: "../assets/textures/earth_clouds.jpg",
            normalMap: "../assets/textures/earth_normal_map.tif",
            specularMap: "../assets/textures/earth_specular_map.tif",
            description: "Earth is the third planet from the Sun and the only known planet to harbor life.",
            hasAtmosphere: true,
            atmosphereColor: 0x87CEEB,
            moons: [
                {
                    name: "Moon",
                    radius: 1737.4, // km
                    distance: 384400, // km from Earth
                    orbitalPeriod: 27.32, // days
                    rotationPeriod: 655.7, // hours (tidally locked)
                    color: 0xC0C0C0,
                    texture: "../assets/textures/moon.jpg"
                }
            ],
            facts: [
                "Only planet known to support life",
                "71% of surface is covered by water",
                "Has one natural satellite: The Moon"
            ]
        },
        
        {
            name: "Mars",
            radius: 3389.5, // km
            distance: 227.9e6, // km from sun
            orbitalPeriod: 686.98, // days
            rotationPeriod: 24.6, // hours
            axialTilt: 25.19, // degrees
            eccentricity: 0.0934,
            inclination: 1.85, // degrees
            mass: 6.4171e23, // kg
            color: 0xCD5C5C,
            texture: "../assets/textures/mars.jpg",
            description: "Mars is the fourth planet from the Sun, known as the Red Planet due to iron oxide on its surface.",
            moons: [],
            hasAtmosphere: true,
            atmosphereColor: 0xFFB6C1,
            facts: [
                "Home to the largest volcano in the solar system: Olympus Mons",
                "Has polar ice caps made of water and carbon dioxide",
                "A day on Mars is about 24 hours and 37 minutes"
            ]
        },
        
        {
            name: "Jupiter",
            radius: 69911, // km
            distance: 778.5e6, // km from sun
            orbitalPeriod: 4332.59, // days (11.86 years)
            rotationPeriod: 9.9, // hours
            axialTilt: 3.13, // degrees
            eccentricity: 0.0489,
            inclination: 1.304, // degrees
            mass: 1.8982e27, // kg
            color: 0xD8CA9D,
            texture: "../assets/textures/jupiter.jpg",
            description: "Jupiter is the largest planet in our Solar System, a gas giant with a Great Red Spot storm.",
            moons: [],
            hasAtmosphere: true,
            atmosphereColor: 0xDEB887,
            facts: [
                "Has at least 79 known moons",
                "The Great Red Spot is a storm larger than Earth",
                "Could fit all other planets inside it"
            ]
        },
        
        {
            name: "Saturn",
            radius: 58232, // km
            distance: 1432e6, // km from sun
            orbitalPeriod: 10759.22, // days (29.46 years)
            rotationPeriod: 10.7, // hours
            axialTilt: 26.73, // degrees
            eccentricity: 0.0565,
            inclination: 2.485, // degrees
            mass: 5.6834e26, // kg
            color: 0xFAD5A5,
            texture: "../assets/textures/saturn.jpg",
            description: "Saturn is the sixth planet from the Sun, famous for its prominent ring system.",
            hasRings: true,
            ringTexture: "../assets/textures/saturn_ring_alpha.png",
            ringInnerRadius: 74500, // km
            ringOuterRadius: 140220, // km
            moons: [],
            hasAtmosphere: true,
            atmosphereColor: 0xF5DEB3,
            facts: [
                "Has the most spectacular ring system",
                "Less dense than water - it would float!",
                "Has at least 82 known moons"
            ]
        },
        
        {
            name: "Uranus",
            radius: 25362, // km
            distance: 2867e6, // km from sun
            orbitalPeriod: 30688.5, // days (84.01 years)
            rotationPeriod: -17.2, // hours (retrograde)
            axialTilt: 97.77, // degrees (rolls on its side)
            eccentricity: 0.0457,
            inclination: 0.773, // degrees
            mass: 8.6810e25, // kg
            color: 0x4FD0E3,
            texture: "../assets/textures/uranus.jpg",
            description: "Uranus is an ice giant that rotates on its side, with a faint ring system.",
            hasRings: true,
            ringInnerRadius: 38000, // km
            ringOuterRadius: 51800, // km
            moons: [],
            hasAtmosphere: true,
            atmosphereColor: 0x87CEEB,
            facts: [
                "Rotates on its side at a 98-degree angle",
                "Has faint rings discovered in 1977",
                "Coldest planetary atmosphere in the solar system"
            ]
        },
        
        {
            name: "Neptune",
            radius: 24622, // km
            distance: 4515e6, // km from sun
            orbitalPeriod: 60182, // days (164.8 years)
            rotationPeriod: 16.1, // hours
            axialTilt: 28.32, // degrees
            eccentricity: 0.0113,
            inclination: 1.77, // degrees
            mass: 1.02413e26, // kg
            color: 0x4B70DD,
            texture: "../assets/textures/neptune.jpg",
            description: "Neptune is the eighth and outermost planet, known for its deep blue color and strong winds.",
            moons: [],
            hasAtmosphere: true,
            atmosphereColor: 0x6495ED,
            facts: [
                "Has the strongest winds in the solar system (up to 2,100 km/h)",
                "Takes 165 Earth years to orbit the sun",
                "Has 14 known moons, with Triton being the largest"
            ]
        }
    ]
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PLANETARY_DATA;
}